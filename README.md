# Henry Luce III Library Management System (HLL System)

**Central Philippine University — College of Computer Studies (BSCS Capstone Thesis)**  
Algorithmic NLP & Machine Learning extension of the **Henry Luce III Library Management System**, integrating **CardiffNLP RoBERTa** for sentiment analysis, **Multinomial Naïve Bayes** for automated service-category classification, an **Executive Sentiment Dashboard**, and an interactive **AI Model Explainer Studio**.

---

## Project Origin & Thesis Scope

> **Attribution — Existing Base System:**  
> This study builds directly upon the existing **Henry Luce III Library Management System (HLL System)** originally developed by **Genecis Hulleza**, which established the core operational modules for Central Philippine University's Henry Luce III Library (patron access/sign-in kiosk, card and packet cataloging, unified book catalogue, office supplies inventory, and computer equipment asset tracking).

### Computer Science Thesis Objective
As **Bachelor of Science in Computer Science (BSCS)** researchers, our primary focus in this thesis is the **design, training, integration, and empirical validation of the Natural Language Processing (NLP) and Machine Learning algorithms** on top of the existing library platform:

1. **Sentiment Analysis Engine — CardiffNLP RoBERTa (`POST /analyze`):**  
   Transformer-based polarity inference using `cardiffnlp/twitter-roberta-base-sentiment-latest`, augmented with contrastive clause splitting (`but`, `however`, `although`, etc.) and **Most-Negative-Wins** arbitration so actionable complaints are never masked by polite phrasing or high Likert averages.
2. **Department / Topic Classification Engine — Multinomial Naïve Bayes (`POST /categorize`):**  
   Supervised text classification via Scikit-Learn `TfidfVectorizer` + `MultinomialNB` (with NLTK `PorterStemmer`, Laplace additive smoothing `α`, n-gram grid search, confidence-threshold gating, off-topic filtering, and domain-keyword guards) to route patron feedback into `Facilities`, `Staff`, `Collection`, or `Other/Uncategorized`.
3. **End-to-End Reproducible ML Pipeline:**  
   Full offline-to-online machine learning workflow covering **synthetic corpus curation → automated noise & English-scope cleaning → stratified training & 56-config grid search → serialized `.pkl` artifact → live Flask inference microservice**.
4. **Explainability & Executive Analytics UI:**  
   Real-time visualization and algorithmic transparency via the **Executive Sentiment Dashboard** (`/sentiment-dashboard`) and the **AI Model Explainer Studio** (`/model-explainer`).

---

## Machine Learning Pipeline (Synthetic Data → Trained Model → Pickled Artifact → Live Inference)

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ STAGE 1: SYNTHETIC DATA & CURATED EDGE CASES                               │
│  • 11k_ds_updated.xlsx (synthetic English library feedback corpus)         │
│  • backend/ml/manual_boundary_cases.csv (163 hand-written boundary cases)  │
│  • Strict train/test separation (held-out real patron data never trained)  │
└────────────────────────────────────┬───────────────────────────────────────┘
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ STAGE 2: AUTOMATED CLEANING & ENGLISH-SCOPE FILTERING                      │
│  Script: backend/ml/clean_dataset.py --role=train                          │
│  • Column normalization -> clean-text (Unicode/URL/email/phone/emoji)      │
│  • Repeated-character collapse (e.g., "walaaaaa" -> "walaa")               │
│  • Noise/gibberish removal (pyspellchecker + consonant-run heuristics)     │
│  • English-only scope filter + exact (comment, category) deduplication     │
│  Output: backend/ml/data/clean_category_dataset.csv (10,836 clean rows)    │
└────────────────────────────────────┬───────────────────────────────────────┘
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ STAGE 3: TRAINING, AMBIGUITY VARIANCE & 56-CONFIG GRID SEARCH              │
│  Scripts: backend/ml/train_category_model.py + backend/ml/naive_bayes.py   │
│  • Merges 10,836 clean rows + 163 boundary rows = 10,999 training rows     │
│  • Injects 6% human annotator variance (HUMAN_AMBIGUITY_RATE = 0.06)       │
│  • 80/20 stratified train/validation split (random_state = 42)             │
│  • Preprocessing: lowercase, strip URLs/@/#/non-alpha, NLTK PorterStemmer  │
│  • 56-config Grid Search: alpha (7) × ngram_range (2) × min_df (4)         │
└────────────────────────────────────┬───────────────────────────────────────┘
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ STAGE 4: MODEL SERIALIZATION (PICKLING)                                    │
│  • joblib.dump(best_model, "backend/ml/category_model.pkl")                │
│  • Persists fitted CategoryClassifier (TfidfVectorizer + MultinomialNB)    │
│  • Best params: alpha=0.01, ngram_range=(1, 2), min_df=1 (~3,209 features) │
└────────────────────────────────────┬───────────────────────────────────────┘
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ STAGE 5: LIVE DUAL-ENGINE INFERENCE MICROSERVICE (Port 5001)               │
│  Script: backend/sentiment_service.py                                      │
│  • Loads Hugging Face CardiffNLP RoBERTa (Sentiment Polarity)              │
│  • Unpickles backend/ml/category_model.pkl via joblib.load() (Category)    │
│  • Serves /analyze, /categorize, and /api/debug/explain-scores             │
└────────────────────────────────────────────────────────────────────────────┘
```

### Stage-by-Stage Technical Breakdown

1. **Synthetic Data Preparation (`11k_ds_updated.xlsx` & `manual_boundary_cases.csv`):**
   * Because historical library survey logs lacked sufficient labeled volume across all four operational classes, a synthetic English patron-feedback dataset (`11k_ds_updated.xlsx`, iterated from earlier `5kcategorydataset.xlsx` / `dataset_11k.xlsx` drafts) was constructed covering `Facilities`, `Staff`, `Collection`, and `Other/Uncategorized`.
   * An additional `163` hand-curated edge cases (`backend/ml/manual_boundary_cases.csv`) reinforce subtle phrasing around staff attitude, equipment, collections, and generic non-domain statements.
   * **Leakage Prevention:** `clean_dataset.py` enforces separate `--role=train` and `--role=test` output paths, and `train_category_model.py` asserts at runtime that training paths never reference held-out real patron test files.

2. **Dataset Cleaning (`backend/ml/clean_dataset.py`):**
   * Normalizes text with `clean-text` (Unicode repair, ASCII transliteration, URL/email/phone/emoji removal) and collapses 3+ repeated characters down to 2 (`"GGGreat"` → `"GGreat"`).
   * Rejects short (`< 3` chars), numeric-only, filler (`"none"`, `"n/a"`, `"ok"`), and keyboard-mash gibberish strings via `pyspellchecker` + consonant-cluster rules while whitelisting library jargon (`cr`, `wifi`, `aircon`, `books`, `lib`).
   * Applies an explicit English-language scope filter (separate from noise metrics) and removes exact `(comment, category)` duplicates, outputting **`backend/ml/data/clean_category_dataset.csv`** (`10,836` rows).

3. **Training & Hyperparameter Tuning (`backend/ml/train_category_model.py`, `backend/ml/naive_bayes.py`):**
   * Combines the `10,836` cleaned synthetic rows with the `163` manual boundary cases (`10,999` total) and applies `6%` simulated annotator ambiguity (`HUMAN_AMBIGUITY_RATE = 0.06`) to avoid overly brittle synthetic decision boundaries.
   * Wraps NLTK `PorterStemmer` + `TfidfVectorizer` + `MultinomialNB` inside `CategoryClassifier` and sweeps **56 combinations** across:
     * Laplace smoothing `alpha ∈ [0.01, 0.1, 0.5, 1.0, 1.5, 2.0, 5.0]`
     * N-gram range `ngram_range ∈ [(1, 1), (1, 2)]`
     * Minimum document frequency `min_df ∈ [1, 2, 3, 5]`
   * Prints baseline vs. best validation accuracy, full per-class `classification_report`, and confusion matrix.

4. **Model Pickling (`backend/ml/category_model.pkl`):**
   * Exports the winning `CategoryClassifier` pipeline via `joblib.dump()` to **`backend/ml/category_model.pkl`**.
   * At runtime, `backend/sentiment_service.py` adds `backend/ml/` to `sys.path` and imports `CategoryClassifier` and `preprocess` from `naive_bayes.py` before calling `joblib.load(CATEGORY_MODEL_PATH)` so Python resolves the serialized class cleanly.

5. **Runtime Dual-Engine Inference (`backend/sentiment_service.py`):**
   * **RoBERTa Sentiment (`/analyze`):** Splits compound feedback on contrast pivots (`although`, `though`, `however`, `but`, `while`, `except`, `on the other hand`, `yet`) or sentence punctuation (minimum 12 characters/clause), runs `cardiffnlp/twitter-roberta-base-sentiment-latest` on each clause, and selects the winning polarity via **Most-Negative-Wins**.
   * **Naïve Bayes Classification (`/categorize`):** Binds classification to the highest-confidence negative clause when a contrast split finds a negative clause (`get_clause_category`), applies an off-topic personal chatter filter, enforces symmetric domain-keyword guards, and applies confidence-threshold fallback (`DEFAULT_CONFIDENCE_THRESHOLD = 0.40` in production; interactive slider `τ ∈ [0.10, 0.90]`, default `0.45` in Model Explainer) before defaulting to `Other/Uncategorized`.

### Production Scoring vs. Model Explainer Scoring

| Context | Decision Rule / Formula |
|---|---|
| **Production Survey Submission** (`POST /api/survey` in `backend/index.js`) | **Comment-First (Option A):** When a written comment is submitted, `SentimentResult` = RoBERTa label and `SentimentScore` = signed Softmax confidence (`+score` Positive, `-score` Negative, `0.0` Neutral). If the comment is blank, falls back to the 10-item Likert mean `R_avg` (`> +0.15` Positive, `< -0.15` Negative, else Neutral). |
| **Model Explainer Diagnostic View** (`POST /api/debug/explain-scores` in `sentiment_service.py`) | Evaluates the 50/50 hybrid diagnostic breakdown: `Final Score = (R_avg × 0.50) + (BERT Score × 0.50)` where discrete `BERT Score ∈ {-1.0, 0.0, +1.0}` (falls back to `R_avg` when no comment is entered). |

---

## System Architecture

```text
┌──────────────────────────────────────────────────────────┐
│         React 19 Frontend Client (Local & LAN)           │
│         (MUI v7, Recharts, DataGrid, WordCloud)          │
│     Port 3000 · Dynamic Host via src/constants/apiConfig │
└────────────────────────────┬─────────────────────────────┘
                             │ HTTP / REST (http://<host-ip>:5000)
                             ▼
┌──────────────────────────────────────────────────────────┐
│           Node.js / Express Backend Gateway              │
│             (backend/index.js · 0.0.0.0:5000)            │
│                        Port 5000                         │
└──────────────┬───────────────────────────┬───────────────┘
               │ HTTP (127.0.0.1:5001:     │ msnodesqlv8
               │ /analyze, /categorize,    │ ODBC Driver 18
               │ /api/debug/explain-scores)│ (Local SQL Server)
               ▼                           ▼
┌───────────────────────────────────┐ ┌───────────────────────────────────┐
│  Python Flask NLP Microservice    │ │  Microsoft SQL Server Express     │
│    (backend/sentiment_service.py) │ │        Database: hllSystem        │
│             Port 5001             │ ├───────────────────────────────────┤
├───────────────────────────────────┤ │ • dbo.SatisfactionSurveys         │
│ • CardiffNLP RoBERTa Sentiment    │ │ • dbo.LibLogins                   │
│ • Pickled Multinomial NB Model    │ │ • dbo.studInfo                    │
│ • Contrast Clause Splitting       │ │ • dbo.GuestPatrons                │
│ • Most-Negative-Wins Arbitration  │ │ • dbo.CardAndPacket               │
│ • Diagnostic Score Explainer      │ │ • dbo.OfficeSupplies              │
└───────────────────────────────────┘ │ • dbo.LibraryEquipment            │
                                      │ • dbo.SupplyTransactions          │
                                      │ • dbo.AssetTransactions           │
                                      │ • dbo.Brands                      │
                                      │ • dbo.Sections                    │
                                      └───────────────────────────────────┘
```

---

## Fresh Computer Setup Guide (Windows 10 / 11)

Follow this step-by-step guide to deploy and run the entire HLL System from scratch on a **fresh Windows computer**.

### Step 1: Install Required System Software

Install the following prerequisites **before** cloning or installing project packages:

| # | Software | Required / Tested Version | Fresh-PC Installation Notes |
|---|---|---|---|
| 1 | **Git for Windows** | `>= 2.30` | Use default options (`git` available in PowerShell) |
| 2 | **Node.js (LTS)** | `>= 18.0.0` (tested `v22.13.0`) | Bundles `npm >= 9.0.0` |
| 3 | **Python** | `3.10 – 3.13` (tested `3.13.1`) | **Important:** Check **"Add python.exe to PATH"** in the installer |
| 4 | **Microsoft SQL Server Express** | `2019` or `2022` | Install using the default named instance **`SQLEXPRESS`** with **Windows Authentication** |
| 5 | **Microsoft ODBC Driver 18 for SQL Server** | `18.x` (x64) | Mandatory separate MSI download from Microsoft; required by `msnodesqlv8` |
| 6 | **SQL Server Management Studio (SSMS)** | `19+` (or `20+`) | Used to restore the `.bak` database archive and verify tables |

Verify your CLI tools in a new **PowerShell** window:
```powershell
git --version
node -v
npm -v
python --version
```

Verify SQL Server is running:
* Press `Win + R`, type `services.msc`, and confirm **`SQL Server (SQLEXPRESS)`** has status **Running**.

---

### Step 2: Clone the Repository & Checkout the Active Branch

```powershell
git clone https://github.com/Strixyl/lms_scratch.git
cd lms_scratch

# Switch to the active thesis branch containing the latest NLP, Explainer & Dashboard updates
git checkout preoral_updates
```

---

### Step 3: Restore & Configure the SQL Server Database (`hllSystem`)

1. **Copy the Database Backup File (`.bak`):**
   * Copy the provided `hllSystem-clean-2.bak` archive into SQL Server's default Backup directory so the SQL Server service account has read permissions (avoid keeping `.bak` on Desktop/Downloads):
     ```text
     C:\Program Files\Microsoft SQL Server\MSSQL16.SQLEXPRESS\MSSQL\Backup\
     ```
     *(For SQL Server 2019 Express, the folder is `MSSQL15.SQLEXPRESS`.)*

2. **Restore in SSMS:**
   * Open **SQL Server Management Studio (SSMS)** and connect to `localhost\SQLEXPRESS` (or `YOUR_PC_NAME\SQLEXPRESS`) using **Windows Authentication**.
   * Right-click **Databases → Restore Database…**
   * Select **Device → `...` → Add**, choose `hllSystem-clean-2.bak`, set the destination database name to **`hllSystem`**, and click **OK**.

3. **Run the Idempotent Verification / Migration Script:**
   * Open a **New Query** in SSMS against `hllSystem` and execute:

   ```sql
   USE hllSystem;
   GO

   -- Ensure SatisfactionSurveys has NLP category and confidence score columns
   IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.SatisfactionSurveys') AND name = 'Category')
       ALTER TABLE dbo.SatisfactionSurveys ADD Category NVARCHAR(50) NULL;

   IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.SatisfactionSurveys') AND name = 'SentimentScore')
       ALTER TABLE dbo.SatisfactionSurveys ADD SentimentScore FLOAT NULL;
   GO

   -- Ensure SupplyTransactions audit table exists
   IF OBJECT_ID('dbo.SupplyTransactions', 'U') IS NULL
   BEGIN
       CREATE TABLE dbo.SupplyTransactions (
           TransactionId INT IDENTITY(1,1) PRIMARY KEY,
           SupplyId INT NULL,
           ActionType NVARCHAR(50) NOT NULL,
           QuantityChanged INT NOT NULL,
           PreviousQuantity INT NOT NULL,
           NewQuantity INT NOT NULL,
           DestinationSection NVARCHAR(100) NULL,
           Remarks NVARCHAR(500) NULL,
           CreatedBy NVARCHAR(100) NULL,
           TakenBy NVARCHAR(100) NULL,
           CreatedAt DATETIME NOT NULL DEFAULT GETDATE()
       );
   END
   GO

   -- Ensure AssetTransactions audit table exists
   IF OBJECT_ID('dbo.AssetTransactions', 'U') IS NULL
   BEGIN
       CREATE TABLE dbo.AssetTransactions (
           TransactionId INT IDENTITY(1,1) PRIMARY KEY,
           AssetId INT NOT NULL,
           ActionType NVARCHAR(50) NOT NULL,
           QuantityChanged INT NOT NULL,
           PreviousQuantity INT NOT NULL,
           NewQuantity INT NOT NULL,
           DestinationSection NVARCHAR(100) NULL,
           Remarks NVARCHAR(255) NULL,
           CreatedBy NVARCHAR(100) NULL,
           TakenBy NVARCHAR(100) NULL,
           CreatedAt DATETIME DEFAULT GETDATE()
       );
   END
   GO
   ```

---

### Step 4: Configure Machine-Specific Connection & Environment Files

1. **Check your computer name (PowerShell):**
   ```powershell
   hostname
   ```
2. **Update the SQL Server Connection String in `backend/index.js` (line 23) and `backend/test-connection.js` (line 4):**  
   Replace `JUSTER` with your new machine's hostname (or `localhost`):
   ```javascript
   const config = {
     connectionString: "Driver={ODBC Driver 18 for SQL Server};Server=localhost\\SQLEXPRESS;Database=hllSystem;Trusted_Connection=Yes;Encrypt=no;"
   };
   ```
3. **Verify Root Frontend `.env`:**  
   Ensure `.env` exists at the repository root:
   ```env
   BROWSER=none
   FAST_REFRESH=true
   # Optional: override automatic window.location.hostname detection in src/constants/apiConfig.js
   # REACT_APP_API_URL=http://172.31.3.120:5000
   # REACT_APP_NLP_URL=http://172.31.3.120:5001
   ```
4. **Ensure Photo Storage Directory Exists:**  
   Confirm `backend/photos/` exists (used by Multer for patron ID uploads):
   ```powershell
   New-Item -ItemType Directory -Force -Path .\backend\photos | Out-Null
   ```

---

### Step 5: Install All Dependencies (Frontend, Backend, Python ML)

#### A. Frontend Dependencies (React 19 — run from repository root)
```powershell
npm install --legacy-peer-deps
```
> **Required Flag:** Always pass `--legacy-peer-deps` because React 19 triggers peer-dependency warnings on `react-scripts` and `react-wordcloud`.

#### B. Node.js Express Backend Dependencies (`backend/`)
```powershell
cd backend
npm install
```
> **Fresh-Clone Note:** `backend/package.json` contains an unused legacy entry `"afinn-165": "file:1.0.2"`. If `npm install` fails looking for that local path on a fresh clone, install the active runtime packages directly:
> ```powershell
> npm install express cors mssql msnodesqlv8 tedious multer axios moment-timezone
> ```

Test SQL Server connectivity immediately:
```powershell
node test-connection.js
```
Expected output: `✅ Connected!` and `Query Result: [ { test: 1 } ]`.

#### C. Python Virtual Environment & ML Packages (`backend/`)
Create an isolated virtual environment inside `backend/`:
```powershell
# Inside backend/
python -m venv .venv

# If PowerShell blocks script execution on a fresh PC, allow local scripts once:
# Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned

.\.venv\Scripts\Activate.ps1

# 1. Core runtime dependencies for sentiment_service.py (RoBERTa + Naïve Bayes + Flask)
pip install flask transformers torch scikit-learn joblib nltk numpy

# 2. Offline ML pipeline dependencies (dataset cleaning, retraining, Excel I/O, plotting)
pip install pandas openpyxl clean-text pyspellchecker matplotlib
```

> **First-Run Model Download (Internet Required Once):**  
> The very first time you launch `python sentiment_service.py`, Hugging Face automatically downloads and caches `cardiffnlp/twitter-roberta-base-sentiment-latest` (~500 MB) into `%USERPROFILE%\.cache\huggingface\`. Subsequent launches run fully offline.

> **Pickled Model Compatibility Check:**  
> `backend/ml/category_model.pkl` is included in the repository. If your fresh PC installs a different `scikit-learn` version and logs an `InconsistentVersionWarning` (or fails to unpickle), simply regenerate the pickle using Step 7 below (~10 seconds).

---

### Step 6: Launch the System (3 Concurrent Terminals)

Start the three services in order so the Express API can connect to the Flask NLP microservice immediately:

#### Terminal 1 — Python Flask NLP Microservice (Port `5001`)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python sentiment_service.py
```
Wait until you see: `Running on http://127.0.0.1:5001`.

#### Terminal 2 — Node.js / Express Backend Server (Port `5000`)
```powershell
cd backend
npm start
```
Verify console output shows: `🚀 Server running on http://0.0.0.0:5000` and `✅ Connected to SQL Server`.

#### Terminal 3 — React 19 Frontend Client (Port `3000`)
```powershell
# From the repository root
npm start
```
Open **`http://localhost:3000`** in your browser.

#### Verification Checklist

| Verification URL | Expected Result |
|---|---|
| `http://localhost:3000/#/` | HLL Library Management landing portal |
| `http://localhost:3000/#/satisfaction-survey` | Submit a test comment → runs live RoBERTa + Naïve Bayes and saves to SQL |
| `http://localhost:3000/#/sentiment-dashboard` | Admin modal (`admin` / `admin`) → Executive Sentiment Dashboard with live charts & detail drawer |
| `http://localhost:3000/#/model-explainer` | AI Model Explainer Studio displaying green **`Live ML (Port 5001)`** status pill |
| `http://localhost:3000/#/login-dashboard` | Admin modal (`admin` / `admin`) → Foot Traffic Analytics Dashboard |

---

### Multi-PC LAN / Wi-Fi Access & Centralized Database Reading

Multiple client PCs on the same LAN or Wi-Fi network can read and write to the host/server PC's live SQL Server database **without** installing SQL Server, `.bak` backups, Node.js, or Python locally.

#### How It Works
* **Dynamic API Resolution (`src/constants/apiConfig.js`):** All active frontend pages (`Login`, `LoginDashboard`, `LoginData`, `BookCatalogue`, `CardAndPacket`, `SatisfactionSurvey`, `SatisfactionSurveyData`, `SentimentDashboard`, and `ModelExplainer`) import `API_BASE_URL` instead of hardcoding `http://localhost:5000`. By default, `API_BASE_URL` resolves to `http://${window.location.hostname}:5000` (with optional `REACT_APP_API_URL` override).
  * On the server PC (`http://localhost:3000`), requests go to `http://localhost:5000`.
  * On any client PC (`http://<SERVER-IP>:3000`), requests automatically route to `http://<SERVER-IP>:5000`.
* **Single Backend Gateway (`backend/index.js`):** Express binds to `0.0.0.0:5000` to accept LAN/Wi-Fi requests, then queries the host PC's local SQL Server instance (`hllSystem`) and proxies NLP calls internally to `http://localhost:5001`. SQL Server and Flask remain private on the host PC.
* **Model Explainer Routing (`ModelExplainer.js`):** Calls `${API_BASE_URL}/api/debug/explain-scores` (Express gateway on port `5000`) first before falling back to `${NLP_BASE_URL}` (port `5001`), so remote client PCs do not require direct firewall access to port `5001`.
* **Independent Client Sessions:** Each browser maintains its own isolated form state, allowing multiple patrons/staff to submit satisfaction surveys or look up records concurrently into the same live SQL Server database.
* *(Note: Frozen Supplies & Equipment modules retain their baseline `localhost:5000` config until unlocked during OJT.)*

#### Host PC Network Setup (One-Time)
1. Find the server PC's LAN/Wi-Fi IPv4 address via `ipconfig` (e.g., `172.31.3.120` on `cpu.domain` LAN or `192.168.0.x` on Wi-Fi).
2. Allow inbound TCP ports `3000` and `5000` in Windows Defender Firewall (PowerShell as Administrator):
   ```powershell
   New-NetFirewallRule -DisplayName "HLL Frontend 3000" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
   New-NetFirewallRule -DisplayName "HLL Backend 5000" -Direction Inbound -Protocol TCP -LocalPort 5000 -Action Allow
   ```
3. Keep all 3 services running on the host PC (`sentiment_service.py`, `backend/index.js`, and React `npm start`).
4. On any client PC on the same network, open **`http://<SERVER-IP>:3000`** *(use `http://`, not `https://`)*.

---

### Step 7: Reproducing / Retraining the ML Pipeline from Scratch

To rebuild the cleaned dataset and regenerate **`backend/ml/category_model.pkl`** on a fresh machine (always activate `backend\.venv` first):

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ml

# 1. Clean raw synthetic Excel dataset (11k_ds_updated.xlsx -> data/clean_category_dataset.csv)
python clean_dataset.py --role=train

# 2. Merge boundary cases, run 56-config grid search, and pickle -> category_model.pkl
python train_category_model.py

# 3. Inspect a single prediction & top TF-IDF weights in CLI
python ins_pred.py

# 4. Optional: regenerate Laplace smoothing chart (laplace_smoothing_visualization.png)
python visualize_laplace_smoothing.py
```
After retraining, restart Terminal 1 (`python sentiment_service.py`) so Flask reloads the newly pickled `category_model.pkl`.

---

### Fresh-PC Troubleshooting

| Issue | Likely Cause | Fix |
|---|---|---|
| PowerShell says `running scripts is disabled` when activating `.venv` | Default Windows execution policy | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once in PowerShell |
| `Data source name not found` / `ODBC Driver 18` error | Missing ODBC driver | Install **Microsoft ODBC Driver 18 for SQL Server (x64)** and reopen terminal |
| SQL connection error (`Login failed` / `Server not found`) | Wrong hostname or stopped service | Confirm `SQL Server (SQLEXPRESS)` is running in `services.msc` and update `Server=` in `backend/index.js` |
| `scikit-learn` unpickle error or `InconsistentVersionWarning` | Different `scikit-learn` version on fresh PC | Re-run `python train_category_model.py` inside `backend/.venv` to rebuild `category_model.pkl` |
| `npm install` peer dependency error in root | React 19 peer ranges | Run `npm install --legacy-peer-deps` |
| `npm install` fails on `afinn-165` in `backend/` | Legacy unused local dependency entry | Run `npm install express cors mssql msnodesqlv8 tedious multer axios moment-timezone` |
| Model Explainer shows `Offline Simulation` badge | Flask service (`:5001`) not started yet | Start `python sentiment_service.py` in Terminal 1 and refresh |
| Browser shows `ERR_SSL_PROTOCOL_ERROR` on client PC | Browser auto-upgraded URL to `https://` | Explicitly open `http://<SERVER-IP>:3000` (plain HTTP, no `s`) or test in Incognito |
| UI loads on client PC, but database data fails to load | Port `5000` blocked by firewall or backend stopped | Confirm `node index.js` is running on host PC and allow inbound TCP `5000` in Windows Firewall |

---

## Features & System Modules

### Thesis NLP & Analytics Modules (BSCS Study Core)

#### 1. Patron Satisfaction Survey (`/satisfaction-survey`, `/surveys`)
* **10-Item CSAT Survey (`SatisfactionSurvey.js`):** Clientele flows (`Student`, `Faculty`, `Staff`, `Researcher`, `CPU Admin`, `Alumnus/Alumni`), 5-point satisfaction scale (`+1.0` to `-1.0` + `N/A`), and open-ended feedback processed concurrently by RoBERTa and Naïve Bayes.
* **Survey Records Grid (`SatisfactionSurveyData.js`):** Tabular view of stored responses with sentiment and category classifications.

#### 2. Executive Sentiment Dashboard (`/sentiment-dashboard`)
* **Unified Action Bar & Quick-Jump Strip (`SentimentDashboard.js`):** Grouped **Export / Print** menu (Full Analytics `.xlsx`, Current Table View `.xlsx`, landscape Print/PDF report), direct link to Model Explainer, and anchor jump links across all dashboard sections.
* **Synced Multi-Parametric Filters:** Active-state Date Horizon presets (`Q1–Q4`, `Today`, `This Week`, `This Month`, `All Time`), Sentiment pills, collapsible Demographics drawer (`Clientele`, `College`, cascading `Course`, `Category`, `Quarter`, `Year`), active filter chips, and honest empty states with API retry handling.
* **Executive KPIs & Visualizations (`SentimentCharts.js`):**
  * 4-column KPI strip (`Total Responses`, `Positive Rate`, `Negative Rate`, featured CPU Navy/Gold `Avg Satisfaction`).
  * Interactive **Monthly Sentiment Breakdown** (`% Stacked` 100% composition vs. `Counts` grouped mode, MoM trend delta, and click-bar-to-filter synced with table month pills).
  * **Sentiment by Area** interactive donut card with hover tooltips and accessible category breakdown rows.
  * **Top Patron Comments** ranked by RoBERTa confidence with distinct lexicon sub-topic detection and category diversity filtering.
  * **Service Improvement Recommendations** driven by domain negative-signal counts and supporting patron evidence.
  * **Frequently Used Keywords** rendered in Poppins, color-coded by dominant sentiment, with a **Cloud / Top List** toggle (keyboard-accessible ranked keyword bars with sentiment splits) and jump-to-table filtering.
* **Review Submissions Table & Slide-Over Detail Drawer:** Searchable, sortable table with `CSAT` rating pills, bulk selection bar, rows-per-page selector (`10 / 25 / 50`) + numbered pagination, and a right-hand **Review Response Details** drawer showing RoBERTa confidence, full verbatim text, and all **Q1–Q10 CSAT scores**.

#### 3. AI Model Explainer Studio (`/model-explainer`, `/score-computation`)
* **Modular 2-Column Workbench (`src/Components/ModelExplainer/`):** `FeedbackDirectory`, `ExecutiveVerdict`, `SentimentSynthesisTab`, `CategoryClassificationTab`, `ReferenceGuideDrawer`, and `explainerUtils`.
* **Interactive Inspection:** Searchable live SQL feedback directory, inline keyword & contrast-pivot highlighting, live editable quotes with 5 edge-case presets, 50/50 hybrid synthesis visualization, Naïve Bayes posterior bars with interactive confidence threshold slider (`τ ∈ [0.10, 0.90]`), Porter-stemmed token preview, ranked TF-IDF weights, and resilient offline simulation fallback.

### Existing Core Library Modules (Base System by Genecis Hulleza)
* **Patron Access Monitoring & Foot Traffic Analytics (`/login`, `/logindata`, `/login-dashboard`):** Student & guest sign-in kiosk (`dbo.studInfo` / `dbo.GuestPatrons`), automatic `Time In` / `Time Out` toggling (PST `Asia/Manila`), Multer photo serving, 77-course-to-18-department mapping (`collegeMap.js`), and Excel export.
* **Book Card & Packet Management & Unified Catalog (`/card-and-packet`, `/book-catalogue`):** 4-slot book packet encoding (`dbo.CardAndPacket`) with cross-slot duplicate accession validation and flattened searchable catalog export.
* **Office Supplies & Equipment Inventory (`/supplies*`, `/equipment*`, `/send-*`, `/transactions`, `/supply-transactions`):** Auto-generated SKUs, Control Number tracking, stock additions, atomic inter-section transfers, staff disbursements, and SQL audit transaction logs.

### Frontend Route Map

Routing uses React Router `HashRouter` (`http://localhost:3000/#/<route>`).

| Route Path | Page Component | Module / Description |
|---|---|---|
| `/` | [`Home.js`](src/pages/Home.js) | Main landing portal and navigation hub |
| `/login` | [`Login.js`](src/pages/Login.js) | Patron Time-In / Time-Out kiosk (students & guests) |
| `/logindata` | [`LoginData.js`](src/pages/LoginData.js) | Historical sign-in logs with filters and batch delete |
| `/login-dashboard` | [`LoginDashboard.js`](src/pages/LoginDashboard.js) | Admin foot-traffic analytics dashboard with Excel export |
| `/satisfaction-survey` | [`SatisfactionSurvey.js`](src/pages/SatisfactionSurvey.js) | 10-question Likert & open-text feedback form |
| `/surveys` | [`SatisfactionSurveyData.js`](src/pages/SatisfactionSurveyData.js) | Survey records grid with sentiment & category badges |
| `/sentiment-dashboard` | [`SentimentDashboard.js`](src/pages/SentimentDashboard.js) | Admin NLP analytics dashboard (links to Model Explainer) |
| `/model-explainer`, `/score-computation` | [`ModelExplainer.js`](src/pages/ModelExplainer.js) | Interactive AI Model Explainer Studio |
| `/card-and-packet` | [`CardAndPacket.js`](src/pages/CardAndPacket.js) | 4-book card & packet technical encoding form |
| `/book-catalogue` | [`BookCatalogue.js`](src/pages/BookCatalogue.js) | Flattened catalog search table with Excel export |
| `/supplies`, `/supplies-encoding`, `/send-supply`, `/supply-transactions` | `Supplies*.js` / `SendSupply.js` | Office supplies inventory, encoding, transfers, and audit trail |
| `/equipment`, `/equipment-encoding`, `/send-asset`, `/transactions` | `Equipment*.js` / `Sendasset.js` / `Transactionhistory.js` | Library equipment assets, encoding, transfers, and audit trail |

---

## Tech Stack

| Layer | Technologies & Libraries |
|---|---|
| **Frontend (`:3000`)** | React `19.1`, Create React App (`react-scripts` `5.0.1`), React Router `7.5` (`HashRouter`), Material UI `7.0` (`@mui/material`, `@mui/icons-material`), MUI X Data Grid `8.11`, Recharts `3.8`, `react-wordcloud` `1.2`, SheetJS `xlsx` `0.18`, Axios `1.9`, `@fontsource/poppins` |
| **Backend Gateway (`:5000`)** | Node.js, Express `4.17`, `mssql` `11.0` + `msnodesqlv8` `4.5` (ODBC Driver 18), `multer` `2.2`, `moment-timezone` `0.6`, `axios` `1.6`, `cors` `2.8` |
| **NLP & ML Microservice (`:5001`)** | Python `3.13`, Flask, PyTorch, Hugging Face `transformers` (`cardiffnlp/twitter-roberta-base-sentiment-latest`), `scikit-learn` (`TfidfVectorizer`, `MultinomialNB`), `nltk` (`PorterStemmer`), `joblib`, `numpy` |
| **Offline ML Pipeline Tooling** | `pandas`, `openpyxl`, `clean-text`, `pyspellchecker`, `matplotlib` |
| **Database** | Microsoft SQL Server Express (`SQLEXPRESS`, database: `hllSystem`) with Windows Authentication |

---

## REST API Reference

### Express Backend Server (`http://localhost:5000`)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/survey` | Runs concurrent RoBERTa (`/analyze`) + Naïve Bayes (`/categorize`) and persists 10 ratings + sentiment in `SatisfactionSurveys` |
| `GET` | `/api/surveys` | Queries surveys filtered by `startDate`, `endDate`, `clientele`, `college`, `course` |
| `DELETE` | `/api/surveys/:id` | Deletes a survey entry by `Id` |
| `POST` | `/api/debug/explain-scores` | Proxies diagnostic requests to Flask `:5001/api/debug/explain-scores` |
| `POST` | `/api/student-lookup` | Looks up `studInfo` (fallback `GuestPatrons`) and logs `Time In` / `Time Out` in `LibLogins` |
| `GET` / `DELETE` / `POST` | `/api/logins`, `/api/logins/:id`, `/api/logins/delete-batch` | Fetches, deletes, or batch-deletes patron sign-in logs |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/card-and-packet*` | Manages 4-book packets, accession/barcode search, and slot clearing |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/supplies*`, `/api/supply-transactions` | Office supplies CRUD, grouping, restocking, inter-section transfers, disbursement, and audit logs |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/equipment*`, `/api/transactions`, `/api/dashboard/summary` | Equipment CRUD, grouping, restocking, inter-section transfers, and audit logs |
| `GET` / `POST` | `/api/brands`, `/api/sections`, `/api/photos/:idNumber` | Brand/section metadata and Multer patron ID photo upload/serving |

### Python NLP Microservice (`http://localhost:5001`)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/analyze` | Accepts `{ "text": "..." }`; returns `{ "sentiment", "score" }` via RoBERTa + Most-Negative-Wins clause splitting |
| `POST` | `/categorize` | Accepts `{ "text": "..." }`; returns `{ "category", "confidence" }` via pickled Multinomial NB + negative-clause binding |
| `POST` | `/api/debug/explain-scores`, `/explain` | Accepts `{ "text", "ratings", "threshold" }`; returns clause breakdown, TF-IDF tokens, NB posteriors, Likert stats, and hybrid math |

---

## Project Structure

```text
lms_scratch/
├── .env                                        # Local React dev flags (BROWSER, FAST_REFRESH)
├── package.json                                # Frontend React 19 dependencies & CRA scripts
├── README.md                                   # Project & Fresh-PC Setup Guide (this file)
├── 11k_ds_updated.xlsx                         # Raw synthetic training corpus (Excel)
├── backend/                                    # Express API & Python NLP microservices
│   ├── index.js                                # Express server (:5000), MSSQL queries, Multer
│   ├── package.json                            # Backend Node.js dependencies
│   ├── sentiment_service.py                    # Flask NLP & XAI service (:5001)
│   ├── test-connection.js                      # SQL Server ODBC connectivity verification script
│   ├── photos/                                 # Uploaded patron ID images (<idNumber>.png)
│   └── ml/                                     # Offline-to-online ML pipeline & artifacts
│       ├── data/clean_category_dataset.csv     # 10,836 cleaned training comments
│       ├── manual_boundary_cases.csv           # 163 hand-curated edge-case samples
│       ├── clean_dataset.py                    # Multi-stage noise & English-scope cleaner
│       ├── naive_bayes.py                      # CategoryClassifier, PorterStemmer, guards
│       ├── train_category_model.py             # 56-config grid search & joblib serializer
│       ├── ins_pred.py                         # CLI single-text prediction & feature inspector
│       ├── visualize_laplace_smoothing.py      # Laplace smoothing plot generator
│       ├── laplace_smoothing_visualization.png # Exported smoothing comparison chart
│       └── category_model.pkl                  # Pickled TF-IDF + MultinomialNB pipeline
└── src/                                        # React 19 frontend source
    ├── App.js                                  # HashRouter & route definitions
    ├── Components/                             # Shared UI, charts & modular Explainer Studio
    │   ├── Header.js / TopBar.js               # Navigation drawer & university brand top bar
    │   ├── SentimentCharts.js                  # KPI cards, charts, WordCloud/Top List & cards
    │   └── ModelExplainer/                     # 6-module AI Model Explainer Studio
    ├── constants/                              # Theme tokens, API host config & NLP dictionaries
    │   ├── apiConfig.js                        # Dynamic LAN/local API_BASE_URL & NLP_BASE_URL
    │   ├── sentimentConstants.js               # Lexicon, Q1–Q10 labels, recommendations
    │   ├── sentimentUtils.js                   # CSAT math, topic detection & RoBERTa ranking
    │   └── themeTokens.js                      # CPU navy/gold palette & reusable MUI styles
    └── pages/                                  # Routed application views (SentimentDashboard, etc.)
```

---

## Academic Thesis Context

| Field | Details |
|---|---|
| **Thesis Title** | *Library Management System with Patron Satisfaction Survey Using Sentiment Analysis and Naïve Bayes Algorithm* |
| **Institution** | Central Philippine University — College of Computer Studies (BSCS) |
| **Target Unit** | Henry Luce III Library (HLL) |
| **Original Base System Developer** | Genecis Hulleza (Existing Henry Luce III Library Management System) |
| **BSCS Thesis Scope** | Algorithmic implementation & validation of CardiffNLP RoBERTa (Sentiment Analysis), Multinomial Naïve Bayes (Category Classification), synthetic-to-pickled ML pipeline, Sentiment Dashboard, and Model Explainer Studio |
| **Researchers** | Alvarez, Nathaniel C. · Espinosa, Nap David · Rioja, Hanz · Ureta, Juster · Laman, Marc Reymon |
| **Academic Year** | 2026 |

---

## License

Developed for the **Henry Luce III Library**, Central Philippine University.  
Academic capstone software asset building upon the base library management system by **Genecis Hulleza**. All rights reserved © 2026.
