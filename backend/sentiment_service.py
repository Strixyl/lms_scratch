import logging
import os
import re
import sys
import threading
from typing import Any, Dict, List, Optional, Tuple

from flask import Flask, jsonify, request
import joblib
from transformers import pipeline
from werkzeug.exceptions import HTTPException

ML_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ml")
if ML_DIR not in sys.path:
    sys.path.insert(0, ML_DIR)

try:
    from naive_bayes import (
        DOMAIN_KEYWORDS,
        FALLBACK_LABEL,
        preprocess,
    )
except ImportError:
    from backend.ml.naive_bayes import (  # type: ignore[import-not-found]
        DOMAIN_KEYWORDS,
        FALLBACK_LABEL,
        preprocess,
    )

logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO"),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Configuration & Constants
# ---------------------------------------------------------------------------
MODEL_NAME = "cardiffnlp/twitter-roberta-base-sentiment-latest"
CATEGORY_MODEL_PATH = os.path.join(ML_DIR, "category_model.pkl")

EXPLAIN_DEFAULT_THRESHOLD = 0.45
POS_THRESHOLD = 0.15
NEG_THRESHOLD = -0.15
MIN_CLAUSE_LENGTH = 12  # min chars to avoid fragmenting short phrases

LABEL_MAP = {
    "positive": "Positive",
    "neutral": "Neutral",
    "negative": "Negative",
    "label_0": "Negative",
    "label_1": "Neutral",
    "label_2": "Positive",
}

# Split compound sentences on contrast conjunctions (e.g. "staff was nice but ac was broken")
# so negative clauses are evaluated independently under Most-Negative-Wins.
CONTRAST_WORDS = [
    "although",
    "though",
    "however",
    "but",
    "while",
    "except",
    "on the other hand",
    "yet",
]
CONTRAST_PATTERNS = [
    re.compile(r"\b" + re.escape(word) + r"\b", flags=re.IGNORECASE)
    for word in CONTRAST_WORDS
]
SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?])\s+")
WORD_TOKEN_RE = re.compile(r"\b\w+\b")

RATING_MAP: Dict[str, Optional[float]] = {
    "very_satisfied": 1.0,
    "satisfied": 0.5,
    "neutral": 0.0,
    "dissatisfied": -0.5,
    "very_dissatisfied": -1.0,
    "na": None,
}

# Precompute stemmed domain keywords so TF-IDF token attribution matches exact
# stemmed tokens/phrases instead of false-positive substrings (e.g. "ac" in "space").
STEMMED_DOMAIN_KEYWORDS: Dict[str, set] = {
    cat_name: {stemmed for kw in kws if (stemmed := preprocess(kw))}
    for cat_name, kws in DOMAIN_KEYWORDS.items()
}

# ---------------------------------------------------------------------------
# Flask App & Lazy Model Registry
# ---------------------------------------------------------------------------
app = Flask(__name__)

_model_lock = threading.Lock()
_sentiment_pipeline: Any = None
_category_model: Any = None
_vec_step: Any = None
_nb_step: Any = None
_feature_names: Any = []


def get_sentiment_pipeline():
    global _sentiment_pipeline
    if _sentiment_pipeline is None:
        with _model_lock:
            if _sentiment_pipeline is None:
                logger.info("Loading RoBERTa sentiment pipeline: %s", MODEL_NAME)
                _sentiment_pipeline = pipeline(
                    "sentiment-analysis",
                    model=MODEL_NAME,
                )
    return _sentiment_pipeline


def get_category_model():
    global _category_model, _vec_step, _nb_step, _feature_names
    if _category_model is None:
        with _model_lock:
            if _category_model is None:
                logger.info("Loading category classifier model: %s", CATEGORY_MODEL_PATH)
                _category_model = joblib.load(CATEGORY_MODEL_PATH)
                _vec_step = _category_model.pipeline.named_steps.get("tfidf")
                _nb_step = _category_model.pipeline.named_steps.get("nb")
                _feature_names = (
                    _vec_step.get_feature_names_out() if _vec_step is not None else []
                )
    return _category_model, _vec_step, _nb_step, _feature_names


def load_models() -> None:
    """Eagerly load both NLP models at startup so initial requests stay fast."""
    get_sentiment_pipeline()
    get_category_model()


@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200
    return None


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type,Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"
    return response


@app.errorhandler(Exception)
def handle_exception(exc: Exception):
    if isinstance(exc, HTTPException):
        return jsonify({"error": exc.description}), exc.code
    logger.exception("Unhandled error while processing request")
    return jsonify({"error": "Internal server error"}), 500


# ---------------------------------------------------------------------------
# Core NLP Utilities
# ---------------------------------------------------------------------------
def _extract_text(payload: Dict[str, Any]) -> str:
    raw = payload.get("text", "")
    return "" if raw is None else str(raw)


def _parse_threshold(
    raw_value: Any,
    default: float = EXPLAIN_DEFAULT_THRESHOLD,
) -> float:
    if raw_value is None or raw_value == "":
        return default
    try:
        return float(raw_value)
    except (TypeError, ValueError) as exc:
        raise ValueError(f"Invalid threshold value: {raw_value!r}") from exc


def _classify_score(score: float) -> str:
    if score > POS_THRESHOLD:
        return "Positive"
    if score < NEG_THRESHOLD:
        return "Negative"
    return "Neutral"


def split_clauses(text: str) -> List[str]:
    text = text.strip()

    candidates = [match for pattern in CONTRAST_PATTERNS if (match := pattern.search(text))]
    if candidates:
        match = min(candidates, key=lambda m: m.start())
        before = text[:match.start()].strip(" ,.;")
        after = text[match.end():].strip(" ,.;")
        if len(before) >= MIN_CLAUSE_LENGTH and len(after) >= MIN_CLAUSE_LENGTH:
            return [before, after]

    parts = [p.strip() for p in SENTENCE_SPLIT_RE.split(text) if len(p.strip()) >= MIN_CLAUSE_LENGTH]
    if len(parts) >= 2:
        return parts

    return [text]


def bert_sentiment(text: str) -> Tuple[str, float]:
    """Run RoBERTa sentiment analysis on a single clause."""
    nlp = get_sentiment_pipeline()
    result = nlp(text[:512])[0]
    label = LABEL_MAP.get(str(result["label"]).lower(), "Neutral")
    return label, float(result["score"])


def aggregate_most_negative_wins(
    clause_results: List[Tuple[str, float]],
) -> Tuple[str, float]:
    negatives = [(s, c) for s, c in clause_results if s == "Negative"]
    if negatives:
        return max(negatives, key=lambda x: x[1])

    positives = [(s, c) for s, c in clause_results if s == "Positive"]
    if positives:
        return max(positives, key=lambda x: x[1])

    if clause_results:
        return max(clause_results, key=lambda x: x[1])
    return "Neutral", 0.0


def _predict_category_and_conf(
    text: str,
    threshold: Optional[float] = None,
) -> Tuple[str, float]:
    category_model, _, _, _ = get_category_model()
    if threshold is None:
        category = category_model.predict_with_fallback(text)
    else:
        category = category_model.predict_with_fallback(text, threshold=threshold)
    probs = category_model.predict_proba(text)
    return category, float(probs.max())


def get_clause_category(
    text: str,
    threshold: Optional[float] = None,
    precomputed_clauses: Optional[List[Dict[str, Any]]] = None,
) -> Tuple[str, float]:
    text = text.strip()
    if not text:
        return FALLBACK_LABEL, 0.0

    if precomputed_clauses is not None:
        clauses = [item["clause"] for item in precomputed_clauses]
    else:
        clauses = split_clauses(text)

    if len(clauses) <= 1:
        if precomputed_clauses:
            first = precomputed_clauses[0]
            probs = first.get("category_probabilities") or {}
            return first["category"], float(max(probs.values(), default=0.0))
        return _predict_category_and_conf(text, threshold=threshold)

    neg_clause_cats = []
    if precomputed_clauses is not None:
        for item in precomputed_clauses:
            if item["sentiment"] == "Negative":
                probs = item.get("category_probabilities") or {}
                conf = float(max(probs.values(), default=0.0))
                neg_clause_cats.append(
                    (item["clause"], item["category"], conf, float(item["confidence"]))
                )
    else:
        for clause in clauses:
            sent, score = bert_sentiment(clause)
            if sent == "Negative":
                cat, conf = _predict_category_and_conf(clause, threshold=threshold)
                neg_clause_cats.append((clause, cat, conf, score))

    if neg_clause_cats:
        specific_neg = [item for item in neg_clause_cats if item[1] != FALLBACK_LABEL]
        candidates = specific_neg if specific_neg else neg_clause_cats
        best = max(candidates, key=lambda x: x[3])
        return best[1], best[2]

    cat, conf = _predict_category_and_conf(text, threshold=threshold)

    if cat == FALLBACK_LABEL:
        if precomputed_clauses is not None:
            for item in precomputed_clauses:
                if item["category"] != FALLBACK_LABEL:
                    probs = item.get("category_probabilities") or {}
                    return item["category"], float(max(probs.values(), default=0.0))
        else:
            for clause in clauses:
                clause_cat, clause_conf = _predict_category_and_conf(
                    clause, threshold=threshold
                )
                if clause_cat != FALLBACK_LABEL:
                    return clause_cat, clause_conf

    return cat, conf


# ---------------------------------------------------------------------------
# Diagnostic Explainability Pipeline (Academic Validation Sandbox)
# ---------------------------------------------------------------------------
def _analyze_clauses(
    raw_text: str,
    threshold: float,
) -> Tuple[List[Dict[str, Any]], str, float, float]:
    category_model, _, nb_step, _ = get_category_model()
    classes = list(nb_step.classes_) if nb_step is not None else []
    clauses = split_clauses(raw_text) if raw_text else []

    clause_details: List[Dict[str, Any]] = []
    clause_results: List[Tuple[str, float]] = []

    for clause in clauses:
        c_label, c_conf = bert_sentiment(clause)
        c_cat = category_model.predict_with_fallback(clause, threshold=threshold)
        c_probs = category_model.predict_proba(clause)
        c_probs_dict = {
            str(cls): round(float(p), 4) for cls, p in zip(classes, c_probs)
        }
        clause_results.append((c_label, c_conf))
        clause_details.append({
            "clause": clause,
            "sentiment": c_label,
            "confidence": round(float(c_conf), 4),
            "category": c_cat,
            "category_probabilities": c_probs_dict,
        })

    if clause_results:
        agg_sentiment, agg_score = aggregate_most_negative_wins(clause_results)
    else:
        agg_sentiment, agg_score = ("Neutral", 0.0)

    bert_score = (
        1.0 if agg_sentiment == "Positive" else (-1.0 if agg_sentiment == "Negative" else 0.0)
    )
    return clause_details, agg_sentiment, agg_score, bert_score


def _find_domain_keyword_matches(raw_text: str) -> Dict[str, List[str]]:
    lowered = raw_text.lower()
    text_words = set(WORD_TOKEN_RE.findall(lowered))
    domain_matches: Dict[str, List[str]] = {}

    for cat_name, kws in DOMAIN_KEYWORDS.items():
        matched = sorted(
            kw
            for kw in kws
            if (
                kw in text_words
                if " " not in kw
                else bool(re.search(r"\b" + re.escape(kw) + r"\b", lowered))
            )
        )
        if matched:
            domain_matches[cat_name] = matched

    return domain_matches


def _match_feature_domain(feature_name: str) -> Optional[str]:
    feature_tokens = set(feature_name.split())
    for cat_name, stemmed_kws in STEMMED_DOMAIN_KEYWORDS.items():
        if feature_name in stemmed_kws or bool(feature_tokens & stemmed_kws):
            return cat_name
    return None


def _extract_nb_diagnostics(
    raw_text: str,
    clause_details: List[Dict[str, Any]],
    threshold: float,
) -> Dict[str, Any]:
    category_model, vec_step, nb_step, feature_names = get_category_model()
    classes = [str(cls) for cls in nb_step.classes_] if nb_step is not None else []
    domain_matches = _find_domain_keyword_matches(raw_text)
    extracted_tokens: List[Dict[str, Any]] = []

    if raw_text and vec_step is not None and nb_step is not None:
        matrix = vec_step.transform([raw_text])
        for idx in matrix.nonzero()[1]:
            fname = str(feature_names[idx])
            extracted_tokens.append({
                "token": fname,
                "tfidf": round(float(matrix[0, idx]), 4),
                "domain_category": _match_feature_domain(fname),
            })
        extracted_tokens.sort(key=lambda x: x["tfidf"], reverse=True)

        full_probs = category_model.predict_proba(raw_text)
        probs_dict = {
            cls: round(float(p), 4) for cls, p in zip(classes, full_probs)
        }
        raw_winner_idx = int(full_probs.argmax())
        raw_winner_label = classes[raw_winner_idx]
        raw_winner_conf = round(float(full_probs[raw_winner_idx]), 4)
        final_category, final_conf = get_clause_category(
            raw_text,
            threshold=threshold,
            precomputed_clauses=clause_details,
        )
    else:
        probs_dict = {cls: 0.0 for cls in classes}
        raw_winner_label = FALLBACK_LABEL
        raw_winner_conf = 0.0
        final_category = FALLBACK_LABEL
        final_conf = 0.0

    return {
        "alpha": getattr(nb_step, "alpha", 0.01) if nb_step is not None else 0.01,
        "classes": classes,
        "probabilities": probs_dict,
        "raw_winner": raw_winner_label,
        "raw_confidence": raw_winner_conf,
        "confidence_threshold": threshold,
        "threshold_met": raw_winner_conf >= threshold,
        "extracted_features": extracted_tokens,
        "domain_keyword_matches": domain_matches,
        "final_category": final_category,
        "final_confidence": round(float(final_conf), 4),
        "fallback_applied": (
            final_category == FALLBACK_LABEL and raw_winner_label != FALLBACK_LABEL
        ),
    }


def _compute_likert_metrics(ratings: Any) -> Dict[str, Any]:
    valid_ratings: List[float] = []
    detailed_ratings: List[Dict[str, Any]] = []

    if isinstance(ratings, list):
        for idx, rating_key in enumerate(ratings):
            val = RATING_MAP.get(rating_key)
            detailed_ratings.append({
                "question_index": idx + 1,
                "key": rating_key,
                "numeric_score": val,
            })
            if val is not None:
                valid_ratings.append(val)
    elif isinstance(ratings, dict):
        for question, rating_key in ratings.items():
            val = RATING_MAP.get(rating_key)
            detailed_ratings.append({
                "question": question,
                "key": rating_key,
                "numeric_score": val,
            })
            if val is not None:
                valid_ratings.append(val)

    valid_count = len(valid_ratings)
    raw_sum = round(sum(valid_ratings), 4) if valid_count > 0 else 0.0
    r_avg = round(raw_sum / valid_count, 4) if valid_count > 0 else 0.0

    return {
        "valid_count": valid_count,
        "raw_sum": raw_sum,
        "r_avg": r_avg,
        "emoji_sentiment": _classify_score(r_avg),
        "detailed_ratings": detailed_ratings,
    }


def _compute_hybrid_synthesis(
    r_avg: float,
    bert_score: float,
    has_comment: bool,
) -> Dict[str, Any]:
    if has_comment:
        combined_score = round((r_avg * 0.50) + (bert_score * 0.50), 4)
        substitution_text = (
            f"({r_avg:.2f} × 0.50) + ({bert_score:+.2f} × 0.50) = "
            f"{r_avg * 0.50:.2f} + {bert_score * 0.50:+.2f} = {combined_score:.2f}"
        )
    else:
        combined_score = r_avg
        substitution_text = (
            f"R_avg = {r_avg:.2f} (No text comment provided, overall score = R_avg)"
        )

    return {
        "r_avg": r_avg,
        "bert_score": bert_score,
        "has_comment": has_comment,
        "combined_score": combined_score,
        "final_sentiment": _classify_score(combined_score),
        "formula_latex": "\\text{Final Score} = (R_{avg} \\times 0.50) + (\\text{BERT Score} \\times 0.50)",
        "arithmetic_substitution": substitution_text,
        "thresholds": {
            "positive_threshold": POS_THRESHOLD,
            "negative_threshold": NEG_THRESHOLD,
            "neutral_buffer": [NEG_THRESHOLD, POS_THRESHOLD],
        },
    }


def explain_pipeline(
    text: str,
    ratings: Any = None,
    custom_threshold: Any = None,
) -> Dict[str, Any]:
    raw_text = (text or "").strip()
    threshold = _parse_threshold(custom_threshold, default=EXPLAIN_DEFAULT_THRESHOLD)
    cleaned_preprocessed = preprocess(raw_text) if raw_text else ""

    clause_details, agg_sentiment, agg_score, bert_score = _analyze_clauses(
        raw_text, threshold
    )
    nb_diagnostics = _extract_nb_diagnostics(raw_text, clause_details, threshold)
    likert_metrics = _compute_likert_metrics(ratings)
    hybrid_synthesis = _compute_hybrid_synthesis(
        r_avg=likert_metrics["r_avg"],
        bert_score=bert_score,
        has_comment=bool(raw_text),
    )

    return {
        "text": raw_text,
        "preprocessed_text": cleaned_preprocessed,
        "clauses": clause_details,
        "split_triggered": len(clause_details) > 1,
        "roberta": {
            "sentiment": agg_sentiment,
            "confidence": round(float(agg_score), 4),
            "bert_score": bert_score,
            "aggregation_strategy": (
                "Most-Negative-Wins (Clause Splitting)"
                if len(clause_details) > 1
                else "Single Clause Analysis"
            ),
        },
        "naive_bayes": nb_diagnostics,
        "likert_simulation": likert_metrics,
        "hybrid_synthesis": hybrid_synthesis,
    }


# ---------------------------------------------------------------------------
# HTTP Routes
# ---------------------------------------------------------------------------
@app.route("/health", methods=["GET", "OPTIONS"])
def health():
    classes = [str(c) for c in _nb_step.classes_] if _nb_step is not None else []
    return jsonify({
        "status": "ok",
        "roberta_loaded": _sentiment_pipeline is not None,
        "category_model_loaded": _category_model is not None,
        "classes": classes,
    })


@app.route("/analyze", methods=["POST", "OPTIONS"])
def analyze():
    data = request.get_json(silent=True) or {}
    text = _extract_text(data)

    if not text.strip():
        return jsonify({"sentiment": "Neutral", "score": 0})

    clauses = split_clauses(text)
    clause_results = [bert_sentiment(c) for c in clauses]
    sentiment, score = aggregate_most_negative_wins(clause_results)

    return jsonify({"sentiment": sentiment, "score": score})


@app.route("/categorize", methods=["POST", "OPTIONS"])
def categorize():
    data = request.get_json(silent=True) or {}
    text = _extract_text(data)

    if not text.strip():
        return jsonify({"category": FALLBACK_LABEL, "confidence": 0})

    category, confidence = get_clause_category(text)
    return jsonify({"category": category, "confidence": confidence})


@app.route("/api/debug/explain-scores", methods=["POST", "OPTIONS"])
@app.route("/explain", methods=["POST", "OPTIONS"])
def explain_scores_endpoint():
    data = request.get_json(silent=True) or {}
    text = _extract_text(data)
    ratings = data.get("ratings", None)

    try:
        threshold = _parse_threshold(
            data.get("threshold", EXPLAIN_DEFAULT_THRESHOLD),
            default=EXPLAIN_DEFAULT_THRESHOLD,
        )
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    result = explain_pipeline(text=text, ratings=ratings, custom_threshold=threshold)
    return jsonify(result)


if __name__ == "__main__":
    load_models()
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "5001"))
    app.run(host=host, port=port)
