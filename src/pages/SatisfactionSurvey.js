import React, { useState, useRef, useEffect, useMemo, useCallback, memo } from 'react';
import Header from '../Components/Header';
import TopBar from '../Components/TopBar';
import { API_BASE_URL } from '../constants/apiConfig';
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  Paper,
  Chip,
  LinearProgress,
  Collapse,
  CircularProgress,
  Autocomplete,
  Dialog,
  DialogContent,
  DialogActions,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import {
  GridView as GridViewIcon,
  ViewCarousel as WizardIcon,
  NavigateNext as NextIcon,
  NavigateBefore as BackIcon,
  CheckCircle as CheckIcon,
  Send as SendIcon,
  School as SchoolIcon,
  CastForEducation as FacultyIcon,
  Badge as StaffIcon,
  Science as ResearcherIcon,
  AdminPanelSettings as AdminIcon,
  WorkspacePremium as AlumniIcon,
  AccessTime as ClockIcon,
  Check as CheckMarkIcon,
  ErrorOutline as RequiredIcon,
  RestartAlt as ResetIcon,
  ArrowBack as ArrowBackIcon,
  LockOutlined as LockIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { THEME } from '../constants/themeTokens';
import { COLLEGE_COURSES as SHARED_COLLEGE_COURSES } from '../constants/sentimentConstants';

// Exclude non-academic analytics group from survey college options
const SURVEY_COLLEGE_COURSES = Object.fromEntries(
  Object.entries(SHARED_COLLEGE_COURSES).filter(([key]) => key !== 'Faculty / Staff')
);
const SURVEY_COLLEGE_LIST = Object.keys(SURVEY_COLLEGE_COURSES);

const MAX_FEEDBACK_LENGTH = 500;
const KIOSK_RESET_SECONDS = 5;

// Rating options ordered 5 down to 1, followed by N/A, with subtle semantic accents
const RATING_OPTIONS = [
  {
    id: 'very_satisfied',
    label: 'Very Satisfied',
    shortCode: '5',
    keyHint: '5',
    accent: '#107c41',
    bgLight: '#eafaf1',
    bgHover: '#dcfce7',
    textSelected: '#0b5a2f',
  },
  {
    id: 'satisfied',
    label: 'Satisfied',
    shortCode: '4',
    keyHint: '4',
    accent: '#0d9488',
    bgLight: '#f0fdfa',
    bgHover: '#ccfbf1',
    textSelected: '#0f766e',
  },
  {
    id: 'neutral',
    label: 'Neutral',
    shortCode: '3',
    keyHint: '3',
    accent: '#475569',
    bgLight: '#f1f5f9',
    bgHover: '#e2e8f0',
    textSelected: '#1e293b',
  },
  {
    id: 'dissatisfied',
    label: 'Dissatisfied',
    shortCode: '2',
    keyHint: '2',
    accent: '#d97706',
    bgLight: '#fffbeb',
    bgHover: '#fef3c7',
    textSelected: '#b45309',
  },
  {
    id: 'very_dissatisfied',
    label: 'Very Dissatisfied',
    shortCode: '1',
    keyHint: '1',
    accent: '#e11d48',
    bgLight: '#fff1f2',
    bgHover: '#ffe4e6',
    textSelected: '#be123c',
  },
  {
    id: 'na',
    label: 'N/A',
    shortCode: 'N/A',
    keyHint: '0',
    accent: '#64748b',
    bgLight: '#f8fafc',
    bgHover: '#f1f5f9',
    textSelected: '#334155',
  },
];

const KEY_TO_RATING_ID = {
  5: 'very_satisfied',
  4: 'satisfied',
  3: 'neutral',
  2: 'dissatisfied',
  1: 'very_dissatisfied',
  0: 'na',
  n: 'na',
  N: 'na',
};

const PATRON_TYPES = [
  { id: 'student', label: 'Student', icon: SchoolIcon, desc: 'College & Course required' },
  { id: 'faculty', label: 'Faculty', icon: FacultyIcon, desc: 'College required' },
  { id: 'staff', label: 'Staff', icon: StaffIcon, desc: 'University Staff' },
  { id: 'researcher', label: 'Researcher', icon: ResearcherIcon, desc: 'Visiting Scholar' },
  { id: 'admin', label: 'CPU Admin', icon: AdminIcon, desc: 'Administration' },
  { id: 'alumni', label: 'Alumnus/Alumni', icon: AlumniIcon, desc: 'CPU Graduate' },
];

const SURVEY_QUESTIONS = [
  'The efficiency of library service delivery meets your expectations.',
  "The clarity and usefulness of the library's guidelines and manual for users.",
  'The professionalism and helpfulness of librarians and library staff in assisting patrons.',
  'The effectiveness of communication regarding library updates and changes.',
  "The comfort and accessibility of the library's physical environment.",
  'The availability of resources and materials to support your academic needs.',
  'The timeliness and reliability of services provided by the library.',
  'The ease of navigating both physical and digital library resources.',
  'The overall organization and management of library services.',
  'Your general satisfaction with your experience at the library.',
];

// Visually hidden CSS utility (keeps native radio inputs accessible to keyboard & screen readers)
const visuallyHiddenRadioSx = {
  position: 'absolute',
  clipPath: 'inset(50%)',
  overflow: 'hidden',
  width: '1px',
  height: '1px',
  margin: '-1px',
  padding: 0,
  border: 0,
  whiteSpace: 'nowrap',
};

// Isolated live clock card so 1-second ticks do not re-render the entire survey form
const LiveClockCard = memo(() => {
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Box
      sx={{
        p: 1.25,
        borderRadius: '12px',
        bgcolor: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, minWidth: 0 }}>
        <Box
          aria-hidden="true"
          sx={{
            width: 36,
            height: 36,
            borderRadius: '9px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'rgba(246, 157, 27, 0.18)',
            flexShrink: 0,
          }}
        >
          <ClockIcon sx={{ fontSize: 20, color: THEME.brand.accent }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontFamily: THEME.font.family,
              fontSize: '13.5px',
              fontWeight: 700,
              color: '#ffffff',
              lineHeight: 1.25,
              letterSpacing: '0.2px',
            }}
          >
            {currentTime.toLocaleTimeString('en-US', {
              timeZone: 'Asia/Manila',
              hour: 'numeric',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
            })}
          </Typography>
          <Typography
            sx={{
              fontFamily: THEME.font.family,
              fontSize: '11px',
              fontWeight: 500,
              color: 'rgba(255, 255, 255, 0.72)',
              lineHeight: 1.2,
              mt: 0.2,
            }}
          >
            {currentTime.toLocaleDateString('en-US', {
              timeZone: 'Asia/Manila',
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, flexShrink: 0 }}>
        <Box
          aria-hidden="true"
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: '#4ade80',
            boxShadow: '0 0 6px rgba(74, 222, 128, 0.8)',
          }}
        />
        <Typography
          sx={{
            fontFamily: THEME.font.family,
            fontSize: '10px',
            fontWeight: 700,
            color: '#86efac',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
          }}
        >
          PH TIME
        </Typography>
      </Box>
    </Box>
  );
});

// Shared accessible radio-tile group used in both All-Questions Grid and One-by-One Wizard
const RatingOptionGrid = ({
  qIdx,
  labelledById,
  selectedId,
  onSelect,
  onHoverChange,
  variant = 'grid',
  autoAdvanceOnPointer = false,
}) => {
  const pointerTriggeredRef = useRef(false);
  const isWizard = variant === 'wizard';
  const inputName = `survey-q-${qIdx + 1}-${variant}`;

  return (
    <Box
      role="radiogroup"
      aria-labelledby={labelledById}
      aria-required="true"
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(3, minmax(0, 1fr))',
          sm: 'repeat(6, minmax(0, 1fr))',
        },
        gap: isWizard ? { xs: 1, sm: 1.4 } : 0.8,
        width: '100%',
      }}
    >
      {RATING_OPTIONS.map((opt) => {
        const isSelected = selectedId === opt.id;
        const inputId = `${inputName}-${opt.id}`;

        return (
          <Box
            key={opt.id}
            component="label"
            htmlFor={inputId}
            onPointerDown={() => {
              pointerTriggeredRef.current = true;
            }}
            onPointerCancel={() => {
              pointerTriggeredRef.current = false;
            }}
            onMouseEnter={() => onHoverChange?.(opt.id)}
            onMouseLeave={() => onHoverChange?.(null)}
            sx={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              userSelect: 'none',
              minHeight: isWizard ? { xs: '106px', sm: '128px' } : { xs: '82px', sm: '88px' },
              py: isWizard ? { xs: 1.4, sm: 1.9 } : 1,
              px: isWizard ? { xs: 0.6, sm: 0.9 } : 0.4,
              borderRadius: isWizard ? '14px' : '11px',
              bgcolor: isSelected ? opt.bgLight : '#ffffff',
              border: isWizard ? '2px solid' : '1.5px solid',
              borderColor: isSelected ? opt.accent : THEME.surface.borderLight,
              boxShadow: isSelected ? `0 4px 12px ${opt.accent}24` : 'none',
              boxSizing: 'border-box',
              transition: 'background-color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease',
              '&:hover': {
                bgcolor: isSelected ? opt.bgHover : '#f8fafc',
                borderColor: isSelected ? opt.accent : THEME.brand.primary,
              },
              '&:has(input:focus-visible)': {
                outline: `3px solid ${THEME.brand.accent}`,
                outlineOffset: '2px',
              },
            }}
          >
            <Box
              component="input"
              id={inputId}
              type="radio"
              name={inputName}
              value={opt.id}
              checked={isSelected}
              onKeyDown={() => {
                pointerTriggeredRef.current = false;
              }}
              onChange={() => {
                const viaPointer = pointerTriggeredRef.current;
                pointerTriggeredRef.current = false;
                onSelect(qIdx, opt.id, autoAdvanceOnPointer && viaPointer);
              }}
              onClick={() => {
                // Allow clicking an already-selected option in wizard mode to advance smoothly
                if (isSelected && autoAdvanceOnPointer && pointerTriggeredRef.current) {
                  pointerTriggeredRef.current = false;
                  onSelect(qIdx, opt.id, true);
                }
              }}
              sx={visuallyHiddenRadioSx}
            />

            {/* Label text */}
            <Box
              sx={{
                minHeight: isWizard ? '32px' : '26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
              }}
            >
              <Typography
                component="span"
                sx={{
                  fontFamily: THEME.font.family,
                  fontSize: isWizard ? { xs: '11px', sm: '12.5px' } : { xs: '10px', sm: '10.5px' },
                  fontWeight: isSelected ? 700 : 500,
                  color: isSelected ? opt.textSelected : '#475569',
                  lineHeight: 1.2,
                  textAlign: 'center',
                }}
              >
                {opt.label}
              </Typography>
            </Box>

            {/* Visual radio indicator (purely decorative; native <input> provides semantics) */}
            <Box
              aria-hidden="true"
              sx={{
                width: isWizard ? 22 : 18,
                height: isWizard ? 22 : 18,
                borderRadius: '50%',
                border: '2px solid',
                borderColor: isSelected ? opt.accent : '#94a3b8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                my: 0.6,
                bgcolor: '#ffffff',
                transition: 'border-color 0.15s ease',
              }}
            >
              <Box
                sx={{
                  width: isWizard ? 10 : 8,
                  height: isWizard ? 10 : 8,
                  borderRadius: '50%',
                  bgcolor: isSelected ? opt.accent : 'transparent',
                  transition: 'background-color 0.15s ease',
                }}
              />
            </Box>

            {/* Numeric / N/A scale code */}
            <Typography
              component="span"
              sx={{
                fontFamily: THEME.font.family,
                fontSize: isWizard ? { xs: '14.5px', sm: '16.5px' } : '13px',
                fontWeight: isSelected ? 800 : 600,
                color: isSelected ? opt.textSelected : THEME.text.primary,
                lineHeight: 1,
              }}
            >
              {opt.shortCode}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};

// All-Questions Grid card (no fixed height clipping)
const GridQuestionCard = memo(({ qIdx, question, selectedId, hasError, onSelect, cardRef }) => {
  const [hoveredId, setHoveredId] = useState(null);
  const activeOpt = RATING_OPTIONS.find((o) => o.id === (hoveredId || selectedId));
  const questionLabelId = `grid-question-label-${qIdx}`;

  return (
    <Paper
      ref={cardRef}
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.3 },
        borderRadius: '16px',
        bgcolor: '#ffffff',
        border: '1.5px solid',
        borderColor: hasError
          ? THEME.status.error
          : selectedId
            ? THEME.brand.blueBorder
            : THEME.surface.borderLight,
        boxShadow: hasError
          ? '0 0 0 3px rgba(225, 29, 72, 0.1)'
          : THEME.shadow.card,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 1.8,
        height: '100%',
        boxSizing: 'border-box',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 1.2,
        }}
      >
        <Typography
          id={questionLabelId}
          component="h3"
          sx={{
            m: 0,
            fontFamily: THEME.font.family,
            fontWeight: 600,
            color: THEME.text.primary,
            fontSize: { xs: '13.5px', sm: '14.5px' },
            lineHeight: 1.45,
            flex: 1,
            minWidth: 0,
          }}
        >
          {qIdx + 1}. {question}
        </Typography>

        <Chip
          label={
            activeOpt
              ? `${activeOpt.shortCode} – ${activeOpt.label}`
              : hasError
                ? 'Required'
                : 'Not rated'
          }
          size="small"
          sx={{
            fontFamily: THEME.font.family,
            fontWeight: 600,
            fontSize: '11px',
            bgcolor: activeOpt
              ? activeOpt.bgLight
              : hasError
                ? THEME.status.errorLight
                : '#f1f5f9',
            color: activeOpt
              ? activeOpt.textSelected
              : hasError
                ? THEME.status.errorText
                : THEME.text.secondary,
            border: '1px solid',
            borderColor: activeOpt
              ? `${activeOpt.accent}55`
              : hasError
                ? THEME.status.errorBorder
                : '#cbd5e1',
            height: '24px',
            px: 0.4,
            flexShrink: 0,
          }}
        />
      </Box>

      <RatingOptionGrid
        qIdx={qIdx}
        labelledById={questionLabelId}
        selectedId={selectedId}
        onSelect={onSelect}
        onHoverChange={setHoveredId}
        variant="grid"
      />
    </Paper>
  );
});

// Single-question Focus card
const WizardQuestionCard = ({ qIdx, question, selectedId, onSelect }) => {
  const [hoveredId, setHoveredId] = useState(null);
  const activeOpt = RATING_OPTIONS.find((o) => o.id === (hoveredId || selectedId));
  const questionLabelId = `wizard-question-label-${qIdx}`;

  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 2.4,
        py: 0.5,
        boxSizing: 'border-box',
      }}
    >
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 1.5,
          minHeight: { xs: 'auto', sm: '62px' },
        }}
      >
        <Typography
          id={questionLabelId}
          component="h3"
          sx={{
            m: 0,
            fontFamily: THEME.font.family,
            fontWeight: 700,
            color: THEME.text.primary,
            fontSize: { xs: '17px', sm: '20px' },
            lineHeight: 1.45,
            flex: 1,
          }}
        >
          {qIdx + 1}. {question}
        </Typography>

        <Chip
          label={activeOpt ? `${activeOpt.shortCode} – ${activeOpt.label}` : 'Select rating (5–1)'}
          size="medium"
          sx={{
            fontFamily: THEME.font.family,
            fontWeight: 700,
            fontSize: '12.5px',
            bgcolor: activeOpt ? activeOpt.bgLight : '#f1f5f9',
            color: activeOpt ? activeOpt.textSelected : THEME.text.secondary,
            border: '1.5px solid',
            borderColor: activeOpt ? `${activeOpt.accent}66` : '#cbd5e1',
            height: '32px',
            px: 0.8,
            flexShrink: 0,
          }}
        />
      </Box>

      <RatingOptionGrid
        qIdx={qIdx}
        labelledById={questionLabelId}
        selectedId={selectedId}
        onSelect={onSelect}
        onHoverChange={setHoveredId}
        variant="wizard"
        autoAdvanceOnPointer
      />
    </Box>
  );
};

// Shared styling for dark sidebar Autocomplete inputs (overrides global serif InputLabel)
const sidebarAutocompleteFieldSx = (hasError) => ({
  '& .MuiInputLabel-root': {
    fontFamily: THEME.font.family,
    color: hasError ? '#fda4af' : 'rgba(255, 255, 255, 0.8)',
    fontSize: '13px',
    fontWeight: 500,
    '&.Mui-focused': {
      color: hasError ? '#fda4af' : THEME.brand.accent,
      fontWeight: 600,
    },
    '&.Mui-disabled': {
      color: 'rgba(255, 255, 255, 0.38)',
    },
  },
  '& .MuiOutlinedInput-root': {
    fontFamily: THEME.font.family,
    fontSize: '13px',
    color: '#ffffff',
    bgcolor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: '10px',
    '& input': {
      fontFamily: THEME.font.family,
      fontSize: '13px',
      color: '#ffffff',
    },
    '& fieldset': {
      borderColor: hasError ? '#fb7185' : 'rgba(255, 255, 255, 0.28)',
    },
    '&:hover fieldset': {
      borderColor: hasError ? '#fda4af' : 'rgba(255, 255, 255, 0.55)',
    },
    '&.Mui-focused fieldset': {
      borderColor: hasError ? '#fda4af' : THEME.brand.accent,
      borderWidth: '1.5px',
    },
    '&.Mui-disabled': {
      bgcolor: 'rgba(255, 255, 255, 0.03)',
      '& input': {
        WebkitTextFillColor: 'rgba(255, 255, 255, 0.4)',
      },
    },
  },
  '& .MuiSvgIcon-root': {
    color: hasError ? '#fda4af' : THEME.brand.accent,
  },
  '& .MuiFormHelperText-root': {
    fontFamily: THEME.font.family,
    color: '#fda4af',
    mx: 0.5,
    fontSize: '11.5px',
  },
});

const SatisfactionSurvey = () => {
  const [selectedCollege, setSelectedCollege] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [clientele, setClientele] = useState('');
  const [message, setMessage] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [showValidation, setShowValidation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [viewMode, setViewMode] = useState('wizard');
  const [wizardIndex, setWizardIndex] = useState(0);
  const [responses, setResponses] = useState(() => Array(SURVEY_QUESTIONS.length).fill(null));
  const [statusNote, setStatusNote] = useState('');

  // Kiosk confirmation dialog state
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [resetCountdown, setResetCountdown] = useState(KIOSK_RESET_SECONDS);

  const autoAdvanceTimerRef = useRef(null);
  const contentScrollRef = useRef(null);
  const sidebarScrollRef = useRef(null);
  const affiliationBoxRef = useRef(null);
  const questionCardRefs = useRef([]);
  const errorAlertRef = useRef(null);

  // Derive courses cleanly from selectedCollege so stale lists are impossible
  const availableCourses = useMemo(
    () => (selectedCollege ? SURVEY_COLLEGE_COURSES[selectedCollege] || [] : []),
    [selectedCollege]
  );

  const completedCount = useMemo(
    () => responses.filter((r) => r !== null).length,
    [responses]
  );
  const progressPercent = (completedCount / SURVEY_QUESTIONS.length) * 100;

  const isStudent = clientele === 'student';
  const isFaculty = clientele === 'faculty';
  const isCollegeRequired = isStudent || isFaculty;
  const isCourseRequired = isStudent;

  const isPatronProfileValid = Boolean(
    clientele &&
    (!isCollegeRequired || selectedCollege) &&
    (!isCourseRequired || selectedCourse)
  );

  const collegeError = showValidation && isCollegeRequired && !selectedCollege;
  const courseError = showValidation && isCourseRequired && !selectedCourse;
  const clienteleError = showValidation && !clientele;
  const profileHasError = clienteleError || collegeError || courseError;

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  // Clean up pending auto-advance timer on unmount
  useEffect(() => clearAutoAdvance, [clearAutoAdvance]);

  // Countdown auto-close for kiosk confirmation dialog
  useEffect(() => {
    if (!confirmationOpen) return undefined;
    if (resetCountdown <= 0) {
      setConfirmationOpen(false);
      return undefined;
    }
    const id = setTimeout(() => {
      setResetCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(id);
  }, [confirmationOpen, resetCountdown]);

  const changeWizardIndex = useCallback((target) => {
    clearAutoAdvance();
    setStatusNote('');
    setWizardIndex(target);
  }, [clearAutoAdvance]);

  const handleViewModeChange = (_, nextMode) => {
    if (!nextMode || nextMode === viewMode) return;
    clearAutoAdvance();
    setStatusNote('');
    setViewMode(nextMode);
  };

  const handleGridRatingSelect = useCallback((index, optionId) => {
    setResponses((prev) => {
      const updated = [...prev];
      updated[index] = optionId;
      return updated;
    });
    setSubmitError('');
  }, []);

  const handleWizardRatingSelect = useCallback((idx, optionId, shouldAutoAdvance = false) => {
    clearAutoAdvance();
    setSubmitError('');

    const nextResponses = responses.map((r, i) => (i === idx ? optionId : r));
    setResponses(nextResponses);

    if (!shouldAutoAdvance) {
      setStatusNote('');
      return;
    }

    // Determine sensible next question target (never lie "Moving to Next" on Q10)
    const allAnswered = nextResponses.every((r) => r !== null);

    if (idx < SURVEY_QUESTIONS.length - 1) {
      setStatusNote('Saved! Moving to next question…');
      autoAdvanceTimerRef.current = setTimeout(() => {
        setStatusNote('');
        setWizardIndex((prev) => (prev < SURVEY_QUESTIONS.length - 1 ? prev + 1 : prev));
      }, 400);
    } else if (!allAnswered) {
      const firstUnanswered = nextResponses.findIndex((r) => r === null);
      if (firstUnanswered !== -1) {
        setStatusNote(`Saved! Jumping to unanswered Q${firstUnanswered + 1}…`);
        autoAdvanceTimerRef.current = setTimeout(() => {
          setStatusNote('');
          setWizardIndex(firstUnanswered);
        }, 500);
      }
    } else {
      setStatusNote(
        isPatronProfileValid
          ? 'All 10 questions answered! Ready to submit.'
          : 'All 10 answered! Select your Clientele Profile on the left.'
      );
      autoAdvanceTimerRef.current = setTimeout(() => {
        setStatusNote('');
      }, isPatronProfileValid ? 2200 : 4000);
    }
  }, [clearAutoAdvance, responses, isPatronProfileValid]);

  // Keyboard shortcuts for fast kiosk/desktop completion in One-by-One mode
  useEffect(() => {
    if (viewMode !== 'wizard' || confirmationOpen || !isPatronProfileValid) return undefined;

    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'textarea' || tag === 'select' || target?.isContentEditable) return;
      if (tag === 'input' && target?.type !== 'radio') return;

      const mappedRating = KEY_TO_RATING_ID[e.key];
      if (mappedRating) {
        e.preventDefault();
        handleWizardRatingSelect(wizardIndex, mappedRating, true);
        return;
      }

      // Only intercept Left/Right arrows when not navigating inside a native radio group
      if (tag === 'input' && target?.type === 'radio') return;

      if (e.key === 'ArrowRight' && wizardIndex < SURVEY_QUESTIONS.length - 1) {
        e.preventDefault();
        changeWizardIndex(wizardIndex + 1);
      } else if (e.key === 'ArrowLeft' && wizardIndex > 0) {
        e.preventDefault();
        changeWizardIndex(wizardIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, confirmationOpen, isPatronProfileValid, wizardIndex, handleWizardRatingSelect, changeWizardIndex]);

  const focusClienteleSidebar = useCallback((scrollToAffiliation = false, highlightError = false) => {
    if (highlightError) {
      setShowValidation(true);
    }
    if (scrollToAffiliation && affiliationBoxRef.current) {
      affiliationBoxRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    sidebarScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    sidebarScrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handlePatronSelect = (patronId) => {
    setClientele(patronId);
    if (patronId !== 'student' && patronId !== 'faculty') {
      setSelectedCollege('');
      setSelectedCourse('');
    } else if (patronId === 'faculty') {
      setSelectedCourse('');
    }
    if (submitError) setSubmitError('');
    if (patronId === 'student' || patronId === 'faculty') {
      setTimeout(() => {
        affiliationBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 280);
    }
  };

  const handleCollegeChange = (_, newCollege) => {
    setSelectedCollege(newCollege || '');
    setSelectedCourse('');
    if (submitError) setSubmitError('');
  };

  const handleCourseChange = (_, newCourse) => {
    setSelectedCourse(newCourse || '');
    if (submitError) setSubmitError('');
  };

  const scrollContainersToTop = () => {
    contentScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    sidebarScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetSurveyForm = () => {
    clearAutoAdvance();
    setClientele('');
    setSelectedCollege('');
    setSelectedCourse('');
    setResponses(Array(SURVEY_QUESTIONS.length).fill(null));
    setMessage('');
    setWizardIndex(0);
    setStatusNote('');
    setSubmitError('');
    setShowValidation(false);
    scrollContainersToTop();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    setShowValidation(true);

    if (!clientele) {
      setSubmitError('Please select your Clientele role on the left before submitting.');
      focusClienteleSidebar(false);
      requestAnimationFrame(() => errorAlertRef.current?.focus());
      return;
    }
    if (isStudent && (!selectedCollege || !selectedCourse)) {
      const missing = !selectedCollege && !selectedCourse
        ? 'College and Course'
        : !selectedCollege
          ? 'College'
          : 'Course';
      setSubmitError(`Please select your ${missing} under Academic Affiliation.`);
      focusClienteleSidebar(true);
      requestAnimationFrame(() => errorAlertRef.current?.focus());
      return;
    }
    if (isFaculty && !selectedCollege) {
      setSubmitError('Please select your College under Academic Affiliation.');
      focusClienteleSidebar(true);
      requestAnimationFrame(() => errorAlertRef.current?.focus());
      return;
    }

    const unansweredIndices = responses
      .map((r, i) => (r === null ? i : -1))
      .filter((i) => i !== -1);

    if (unansweredIndices.length > 0) {
      const missingLabels = unansweredIndices.map((i) => `Q${i + 1}`).join(', ');
      setSubmitError(
        `Please rate all 10 questions before submitting. Missing: ${missingLabels}.`
      );
      const firstMissing = unansweredIndices[0];
      if (viewMode === 'wizard') {
        changeWizardIndex(firstMissing);
      } else {
        questionCardRefs.current[firstMissing]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post(
        `${API_BASE_URL}/api/survey`,
        {
          clientele,
          college: selectedCollege,
          course: selectedCourse,
          responses,
          message: message.trim(),
        },
        { timeout: 15000 }
      );

      resetSurveyForm();
      setResetCountdown(KIOSK_RESET_SECONDS);
      setConfirmationOpen(true);
    } catch (error) {
      const isTimeout = error?.code === 'ECONNABORTED';
      setSubmitError(
        isTimeout
          ? 'The server took too long to respond. Please try submitting again.'
          : 'Unable to submit your survey right now. Please check your connection and try again.'
      );
      requestAnimationFrame(() => errorAlertRef.current?.focus());
      console.error('Survey submission failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasUnsavedInput = Boolean(
    clientele || selectedCollege || selectedCourse || message.trim() || completedCount > 0
  );

  return (
    <Header>
      {(toggleDrawer) => (
        <Box
          sx={{
            width: '100%',
            minHeight: '100vh',
            height: { xs: 'auto', md: '100vh' },
            display: 'flex',
            flexDirection: 'column',
            bgcolor: THEME.surface.background,
          }}
        >
          <Box sx={{ flex: '0 0 auto' }}>
            <TopBar onMenuClick={toggleDrawer} subtitle="HENRY LUCE III LIBRARY SATISFACTION SURVEY" />
          </Box>

          <Box
            component="form"
            onSubmit={handleSubmit}
            noValidate
            sx={{
              flex: '1 1 auto',
              overflow: { xs: 'visible', md: 'hidden' },
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              bgcolor: THEME.surface.background,
              fontFamily: THEME.font.family,
            }}
          >
            {/* Left Sidebar: Clientele Profile Dock (Commanding Darker Blue Spotlight) */}
            <Box
              component="aside"
              aria-label="Clientele profile"
              ref={sidebarScrollRef}
              sx={{
                width: { xs: '100%', md: '420px', lg: '475px', xl: '510px' },
                minWidth: { md: '400px', lg: '450px' },
                flexShrink: 0,
                background: 'linear-gradient(180deg, #091a30 0%, #040d1a 100%)',
                color: '#ffffff',
                height: { xs: 'auto', md: '100%' },
                overflowY: { xs: 'visible', md: 'auto' },
                display: 'flex',
                flexDirection: 'column',
                borderRight: {
                  md: profileHasError
                    ? '3px solid #fb7185'
                    : isPatronProfileValid
                      ? '2px solid #22c55e'
                      : `3px solid ${THEME.brand.accent}`,
                },
                boxShadow: isPatronProfileValid
                  ? { md: '4px 0 22px rgba(4, 13, 26, 0.35)' }
                  : profileHasError
                    ? { md: '6px 0 32px rgba(225, 29, 72, 0.32)' }
                    : { md: '6px 0 34px rgba(246, 157, 27, 0.24)' },
                zIndex: 5,
                boxSizing: 'border-box',
                transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
              }}
            >
              {/* Full-Bleed High-Impact Top Ribbon */}
              <Box
                sx={{
                  width: '100%',
                  px: { xs: 2.2, sm: 3 },
                  py: 1.15,
                  bgcolor: isPatronProfileValid
                    ? THEME.status.success
                    : profileHasError
                      ? THEME.status.error
                      : THEME.brand.accent,
                  color: isPatronProfileValid || profileHasError ? '#ffffff' : '#05101f',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.9,
                  boxSizing: 'border-box',
                  boxShadow: isPatronProfileValid
                    ? 'none'
                    : '0 4px 14px rgba(0, 0, 0, 0.28)',
                }}
              >
                {isPatronProfileValid ? (
                  <CheckMarkIcon sx={{ fontSize: 18, flexShrink: 0 }} />
                ) : (
                  <RequiredIcon sx={{ fontSize: 19, flexShrink: 0 }} />
                )}
                <Typography
                  sx={{
                    fontFamily: THEME.font.family,
                    fontWeight: 900,
                    fontSize: '12.5px',
                    letterSpacing: '0.9px',
                    textTransform: 'uppercase',
                    lineHeight: 1.2,
                    textAlign: 'center',
                  }}
                >
                  {isPatronProfileValid
                    ? 'Step 1 Complete · Ready to Answer'
                    : profileHasError
                      ? 'Action Required · Complete Step 1 First'
                      : 'Step 1 · Required Before Answering'}
                </Typography>
              </Box>

              {/* Sidebar Padded Body */}
              <Box
                sx={{
                  p: { xs: 2.2, sm: 2.8, lg: 3.1 },
                  pb: { xs: 3, md: 3.5 },
                  display: 'flex',
                  flexDirection: 'column',
                  flex: '1 1 auto',
                }}
              >
                {/* Section Header */}
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.2, mb: 1.1 }}>
                    <Typography
                      id="patron-role-heading"
                      component="h1"
                      sx={{
                        fontFamily: THEME.font.family,
                        fontWeight: 800,
                        color: '#ffffff',
                        fontSize: { xs: '21px', sm: '23px' },
                        letterSpacing: '-0.3px',
                        lineHeight: 1.15,
                      }}
                    >
                      Clientele Profile
                    </Typography>

                    <Chip
                      icon={
                        isPatronProfileValid ? (
                          <CheckMarkIcon sx={{ fontSize: '16px !important', color: '#86efac !important' }} />
                        ) : (
                          <RequiredIcon
                            sx={{
                              fontSize: '16px !important',
                              color: `${profileHasError ? '#ffffff' : '#05101f'} !important`,
                            }}
                          />
                        )
                      }
                      label={isPatronProfileValid ? 'READY' : 'REQUIRED'}
                      size="small"
                      sx={{
                        fontFamily: THEME.font.family,
                        fontWeight: 900,
                        fontSize: '12px',
                        letterSpacing: '0.6px',
                        height: '30px',
                        px: 0.6,
                        flexShrink: 0,
                        bgcolor: isPatronProfileValid
                          ? 'rgba(16, 124, 65, 0.38)'
                          : profileHasError
                            ? THEME.status.error
                            : THEME.brand.accent,
                        color: isPatronProfileValid
                          ? '#86efac'
                          : profileHasError
                            ? '#ffffff'
                            : '#05101f',
                        border: '1.5px solid',
                        borderColor: isPatronProfileValid
                          ? 'rgba(134, 239, 172, 0.55)'
                          : profileHasError
                            ? '#fda4af'
                            : '#fde68a',
                        '@keyframes requiredPulse': {
                          '0%, 100%': {
                            boxShadow: profileHasError
                              ? '0 0 0 0 rgba(225, 29, 72, 0.65)'
                              : '0 0 0 0 rgba(246, 157, 27, 0.65)',
                          },
                          '50%': {
                            boxShadow: profileHasError
                              ? '0 0 0 8px rgba(225, 29, 72, 0)'
                              : '0 0 0 8px rgba(246, 157, 27, 0)',
                          },
                        },
                        animation: isPatronProfileValid ? 'none' : 'requiredPulse 1.8s ease-in-out infinite',
                        '@media (prefers-reduced-motion: reduce)': {
                          animation: 'none',
                        },
                      }}
                    />
                  </Box>

                  {/* High-Visibility Required Prompt */}
                  <Box
                    sx={{
                      px: 1.5,
                      py: 1.15,
                      borderRadius: '11px',
                      bgcolor: isPatronProfileValid
                        ? 'rgba(16, 124, 65, 0.2)'
                        : profileHasError
                          ? 'rgba(225, 29, 72, 0.28)'
                          : 'rgba(246, 157, 27, 0.18)',
                      border: '1.5px solid',
                      borderColor: isPatronProfileValid
                        ? 'rgba(134, 239, 172, 0.45)'
                        : profileHasError
                          ? '#fb7185'
                          : 'rgba(246, 157, 27, 0.7)',
                      borderLeftWidth: '4px',
                      borderLeftColor: isPatronProfileValid
                        ? '#4ade80'
                        : profileHasError
                          ? '#fb7185'
                          : THEME.brand.accent,
                    }}
                  >
                    <Typography
                      sx={{
                        color: isPatronProfileValid
                          ? '#bbf7d0'
                          : profileHasError
                            ? '#ffe4e6'
                            : '#fffbeb',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        lineHeight: 1.4,
                        fontFamily: THEME.font.family,
                      }}
                    >
                      {isPatronProfileValid ? (
                        'Profile complete! You can now answer the survey on the right.'
                      ) : (
                        <>
                          <Box
                            component="span"
                            sx={{
                              fontWeight: 900,
                              color: profileHasError ? '#fda4af' : '#fbbf24',
                              letterSpacing: '0.4px',
                              mr: 0.6,
                            }}
                          >
                            START HERE:
                          </Box>
                          {!clientele
                            ? 'Select your patron role below to unlock the survey questions.'
                            : isStudent
                              ? 'Select your College and Course below to unlock the survey.'
                              : 'Select your College below to unlock the survey.'}
                        </>
                      )}
                    </Typography>
                  </Box>
                </Box>

                {/* Eyebrow label above patron buttons */}
                <Typography
                  sx={{
                    fontFamily: THEME.font.family,
                    fontSize: '11.5px',
                    fontWeight: 700,
                    letterSpacing: '0.6px',
                    textTransform: 'uppercase',
                    color: clienteleError
                      ? '#fda4af'
                      : !clientele
                        ? THEME.brand.accent
                        : 'rgba(255, 255, 255, 0.65)',
                    mb: 1,
                  }}
                >
                  Choose Your Role *
                </Typography>

                {/* Patron Category Radio Group */}
                <Box
                  role="radiogroup"
                  aria-labelledby="patron-role-heading"
                  aria-required="true"
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: '1fr' },
                    gap: 1.15,
                    mb: 2,
                  }}
                >
                  {PATRON_TYPES.map((type, index) => {
                    const isSelected = clientele === type.id;
                    const IconComp = type.icon;

                    return (
                      <Box
                        key={type.id}
                        component="button"
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handlePatronSelect(type.id)}
                        sx={{
                          width: '100%',
                          textAlign: 'left',
                          p: { xs: 1.25, sm: 1.45 },
                          borderRadius: '13px',
                          cursor: 'pointer',
                          bgcolor: isSelected
                            ? 'rgba(246, 157, 27, 0.22)'
                            : '#112744',
                          border: isSelected ? '2px solid' : '1.5px solid',
                          borderColor: isSelected
                            ? THEME.brand.accent
                            : clienteleError
                              ? '#fb7185'
                              : 'rgba(255, 255, 255, 0.22)',
                          boxShadow: isSelected
                            ? '0 0 20px rgba(246, 157, 27, 0.36)'
                            : '0 2px 6px rgba(0, 0, 0, 0.2)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1.25,
                          transition: 'background-color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease, transform 0.14s ease',
                          '&:hover': {
                            bgcolor: isSelected
                              ? 'rgba(246, 157, 27, 0.28)'
                              : '#18355a',
                            borderColor: THEME.brand.accent,
                            transform: 'translateX(2px)',
                          },
                          '&:focus-visible': {
                            outline: `2.5px solid ${THEME.brand.accent}`,
                            outlineOffset: '2px',
                          },
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.3, minWidth: 0, flex: 1 }}>
                          <Box
                            aria-hidden="true"
                            sx={{
                              width: 42,
                              height: 42,
                              borderRadius: '10px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: isSelected
                                ? THEME.brand.accent
                                : 'rgba(246, 157, 27, 0.14)',
                              border: '1px solid',
                              borderColor: isSelected
                                ? THEME.brand.accent
                                : 'rgba(246, 157, 27, 0.3)',
                              flexShrink: 0,
                            }}
                          >
                            <IconComp
                              sx={{
                                fontSize: 22,
                                color: isSelected ? '#05101f' : '#fbbf24',
                              }}
                            />
                          </Box>

                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography
                              component="span"
                              sx={{
                                display: 'block',
                                fontFamily: THEME.font.family,
                                fontWeight: 700,
                                fontSize: { xs: '14px', sm: '15px' },
                                color: '#ffffff',
                                lineHeight: 1.25,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {type.label}
                            </Typography>
                            <Typography
                              component="span"
                              sx={{
                                display: 'block',
                                fontFamily: THEME.font.family,
                                fontSize: '11.5px',
                                color: isSelected ? '#fde68a' : 'rgba(255, 255, 255, 0.74)',
                                lineHeight: 1.2,
                                mt: 0.25,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {type.desc}
                            </Typography>
                          </Box>
                        </Box>

                        <Box
                          aria-hidden="true"
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '8px',
                            display: { xs: 'none', sm: 'flex' },
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: isSelected ? THEME.brand.accent : 'rgba(255, 255, 255, 0.1)',
                            color: isSelected ? '#05101f' : '#e2e8f0',
                            border: isSelected ? 'none' : '1px solid rgba(255, 255, 255, 0.2)',
                            fontSize: '12px',
                            fontFamily: THEME.font.family,
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          {isSelected ? <CheckMarkIcon sx={{ fontSize: 17 }} /> : index + 1}
                        </Box>
                      </Box>
                    );
                  })}
                </Box>

                {/* Academic Affiliation (Searchable College & Course Autocomplete) */}
                <Collapse in={isCollegeRequired} timeout={260} sx={{ width: '100%' }}>
                  <Box
                    ref={affiliationBoxRef}
                    sx={{
                      p: 2,
                      borderRadius: '13px',
                      bgcolor: '#112744',
                      border: '1.5px solid',
                      borderColor:
                        collegeError || courseError
                          ? '#fb7185'
                          : THEME.brand.accent,
                      boxShadow: collegeError || courseError
                        ? '0 0 14px rgba(225, 29, 72, 0.28)'
                        : '0 0 14px rgba(246, 157, 27, 0.18)',
                      mb: 2,
                    }}
                  >
                    <Typography
                      component="h2"
                      sx={{
                        fontFamily: THEME.font.family,
                        color: collegeError || courseError ? '#fda4af' : '#fde68a',
                        fontWeight: 800,
                        mb: 1.5,
                        fontSize: '12px',
                        letterSpacing: '0.5px',
                        textTransform: 'uppercase',
                      }}
                    >
                      Academic Affiliation {isStudent ? '(Required: College & Course)' : '(Required: College)'}
                    </Typography>

                    <Autocomplete
                      options={SURVEY_COLLEGE_LIST}
                      value={selectedCollege || null}
                      onChange={handleCollegeChange}
                      size="small"
                      autoHighlight
                      slotProps={{
                        paper: {
                          sx: {
                            fontFamily: THEME.font.family,
                            fontSize: '13px',
                            borderRadius: '10px',
                            mt: 0.5,
                          },
                        },
                        listbox: {
                          sx: {
                            '& .MuiAutocomplete-option': {
                              fontFamily: THEME.font.family,
                              fontSize: '13px',
                            },
                          },
                        },
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="College / Unit *"
                          placeholder="Search or select college"
                          error={collegeError}
                          helperText={collegeError ? 'Please select your college.' : ''}
                          sx={{ ...sidebarAutocompleteFieldSx(collegeError), mb: isStudent ? 1.5 : 0 }}
                        />
                      )}
                    />

                    {isStudent && (
                      <Autocomplete
                        options={availableCourses}
                        value={selectedCourse || null}
                        onChange={handleCourseChange}
                        disabled={availableCourses.length === 0}
                        size="small"
                        autoHighlight
                        noOptionsText={selectedCollege ? 'No matching course found' : 'Select a college first'}
                        slotProps={{
                          paper: {
                            sx: {
                              fontFamily: THEME.font.family,
                              fontSize: '13px',
                              borderRadius: '10px',
                              mt: 0.5,
                            },
                          },
                          listbox: {
                            sx: {
                              '& .MuiAutocomplete-option': {
                                fontFamily: THEME.font.family,
                                fontSize: '12.5px',
                              },
                            },
                          },
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Course / Program *"
                            placeholder={
                              selectedCollege ? 'Type to search course…' : 'Select a college first'
                            }
                            error={courseError}
                            helperText={courseError ? 'Please select your course.' : ''}
                            sx={sidebarAutocompleteFieldSx(courseError)}
                          />
                        )}
                      />
                    )}
                  </Box>
                </Collapse>

                {/* Live Clock tucked cleanly at the bottom so Patron Roles are top-of-mind */}
                <Box sx={{ mt: 'auto', pt: 1.5 }}>
                  <LiveClockCard />
                </Box>
              </Box>
            </Box>

            {/* Right Workspace: Questions, Feedback & Submit */}
            <Box
              component="main"
              ref={contentScrollRef}
              sx={{
                flex: '1 1 auto',
                minWidth: 0,
                width: '100%',
                bgcolor: THEME.surface.background,
                p: { xs: 2, sm: 3, md: 3.5 },
                height: { xs: 'auto', md: '100%' },
                overflowY: { xs: 'visible', md: 'auto' },
                display: 'flex',
                flexDirection: 'column',
                boxSizing: 'border-box',
              }}
            >
              <Box
                sx={{
                  maxWidth: viewMode === 'wizard' ? '960px' : '1380px',
                  width: '100%',
                  mx: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2.2,
                }}
              >
                {/* Spotlight Banner directing patrons to the Left Sidebar until Step 1 is complete */}
                {!isPatronProfileValid && (
                  <Box
                    onClick={() => focusClienteleSidebar(Boolean(clientele && isCollegeRequired), true)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        focusClienteleSidebar(Boolean(clientele && isCollegeRequired), true);
                      }
                    }}
                    sx={{
                      px: { xs: 2, sm: 2.6 },
                      py: 1.6,
                      borderRadius: '14px',
                      bgcolor: '#0b1d33',
                      border: `2px solid ${THEME.brand.accent}`,
                      color: '#ffffff',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1.5,
                      cursor: 'pointer',
                      boxShadow: '0 8px 22px rgba(11, 29, 51, 0.18)',
                      transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                      '&:hover': {
                        transform: 'translateY(-1px)',
                        boxShadow: '0 10px 26px rgba(11, 29, 51, 0.25)',
                      },
                      '&:focus-visible': {
                        outline: `3px solid ${THEME.brand.accent}`,
                        outlineOffset: '2px',
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.3 }}>
                      <Box
                        aria-hidden="true"
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '10px',
                          bgcolor: THEME.brand.accent,
                          color: '#05101f',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <ArrowBackIcon sx={{ fontSize: 22 }} />
                      </Box>
                      <Box>
                        <Typography
                          sx={{
                            fontFamily: THEME.font.family,
                            fontSize: { xs: '14px', sm: '15px' },
                            fontWeight: 800,
                            color: '#ffffff',
                            lineHeight: 1.25,
                          }}
                        >
                          {!clientele
                            ? 'Start on the Left: Select your Clientele Profile first'
                            : isStudent
                              ? 'Almost ready: Select your College and Course on the left'
                              : 'Almost ready: Select your College on the left'}
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: THEME.font.family,
                            fontSize: '12px',
                            fontWeight: 500,
                            color: '#fde68a',
                            mt: 0.2,
                          }}
                        >
                          The 10 survey questions below unlock automatically once Step 1 is complete.
                        </Typography>
                      </Box>
                    </Box>

                    <Chip
                      icon={<LockIcon sx={{ fontSize: '15px !important', color: '#05101f !important' }} />}
                      label="STEP 1 REQUIRED"
                      size="small"
                      sx={{
                        fontFamily: THEME.font.family,
                        fontWeight: 800,
                        fontSize: '11.5px',
                        letterSpacing: '0.5px',
                        height: '28px',
                        bgcolor: THEME.brand.accent,
                        color: '#05101f',
                      }}
                    />
                  </Box>
                )}

                {/* Survey Questions, Comments & Submit — gently dimmed until Step 1 is complete */}
                <Box
                  onClick={
                    !isPatronProfileValid
                      ? () => focusClienteleSidebar(Boolean(clientele && isCollegeRequired), true)
                      : undefined
                  }
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2.2,
                    opacity: isPatronProfileValid ? 1 : 0.44,
                    filter: isPatronProfileValid ? 'none' : 'grayscale(25%)',
                    cursor: isPatronProfileValid ? 'default' : 'pointer',
                    transition: 'opacity 0.25s ease, filter 0.25s ease',
                    '& > *': {
                      pointerEvents: isPatronProfileValid ? 'auto' : 'none',
                    },
                  }}
                >
                {/* Unified Progress Banner & View Style Toggle */}
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2, sm: 2.5 },
                    borderRadius: '16px',
                    border: `1.5px solid ${THEME.surface.borderLight}`,
                    bgcolor: THEME.surface.card,
                    boxShadow: THEME.shadow.card,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 1.5,
                      mb: 1.5,
                    }}
                  >
                    <Box>
                      <Typography
                        component="h2"
                        sx={{
                          color: THEME.text.primary,
                          fontFamily: THEME.font.family,
                          fontWeight: 700,
                          fontSize: { xs: '16.5px', sm: '18.5px' },
                          lineHeight: 1.25,
                        }}
                      >
                        Library Experience Rating
                      </Typography>
                      <Typography
                        sx={{
                          color: THEME.text.secondary,
                          fontFamily: THEME.font.family,
                          fontSize: '12.5px',
                          fontWeight: 500,
                          mt: 0.25,
                        }}
                      >
                        Rate each statement from 5 (Very Satisfied) to 1 (Very Dissatisfied), or N/A.
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.2 }}>
                      <Chip
                        icon={
                          <CheckIcon
                            sx={{
                              fontSize: '16px !important',
                              color:
                                completedCount === SURVEY_QUESTIONS.length
                                  ? `${THEME.status.success} !important`
                                  : `${THEME.brand.primary} !important`,
                            }}
                          />
                        }
                        label={`${completedCount}/10 Answered (${Math.round(progressPercent)}%)`}
                        size="small"
                        sx={{
                          fontFamily: THEME.font.family,
                          fontWeight: 700,
                          fontSize: '12px',
                          height: '32px',
                          px: 0.6,
                          bgcolor:
                            completedCount === SURVEY_QUESTIONS.length
                              ? THEME.status.successLight
                              : THEME.brand.blueLight,
                          color:
                            completedCount === SURVEY_QUESTIONS.length
                              ? THEME.status.success
                              : THEME.brand.primary,
                          border: '1px solid',
                          borderColor:
                            completedCount === SURVEY_QUESTIONS.length
                              ? THEME.status.successBorder
                              : THEME.brand.blueBorder,
                        }}
                      />

                      <ToggleButtonGroup
                        value={viewMode}
                        exclusive
                        onChange={handleViewModeChange}
                        aria-label="Survey view layout"
                        size="small"
                        sx={{
                          bgcolor: '#f1f5f9',
                          p: 0.35,
                          borderRadius: '10px',
                          '& .MuiToggleButtonGroup-grouped': {
                            border: 0,
                            borderRadius: '8px !important',
                            textTransform: 'none',
                            fontFamily: THEME.font.family,
                            fontWeight: 600,
                            fontSize: '12.5px',
                            px: 1.4,
                            py: 0.55,
                            color: THEME.text.secondary,
                            gap: 0.6,
                            '&.Mui-selected': {
                              bgcolor: THEME.brand.primary,
                              color: '#ffffff',
                              '&:hover': {
                                bgcolor: THEME.brand.primaryHover,
                              },
                            },
                          },
                        }}
                      >
                        <ToggleButton value="wizard" type="button">
                          <WizardIcon sx={{ fontSize: 17 }} aria-hidden="true" />
                          One-by-One
                        </ToggleButton>
                        <ToggleButton value="grid" type="button">
                          <GridViewIcon sx={{ fontSize: 17 }} aria-hidden="true" />
                          All Questions
                        </ToggleButton>
                      </ToggleButtonGroup>
                    </Box>
                  </Box>

                  <LinearProgress
                    variant="determinate"
                    value={progressPercent}
                    aria-label="Survey completion progress"
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: '#e2e8f0',
                      '& .MuiLinearProgress-bar': {
                        borderRadius: 4,
                        bgcolor:
                          progressPercent === 100 ? THEME.status.success : THEME.brand.primary,
                        transition: 'transform 0.3s ease',
                      },
                    }}
                  />
                </Paper>

                {/* All-Questions Grid View */}
                {viewMode === 'grid' && (
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' },
                      gap: 2,
                      width: '100%',
                    }}
                  >
                    {SURVEY_QUESTIONS.map((qText, idx) => (
                      <GridQuestionCard
                        key={idx}
                        qIdx={idx}
                        question={qText}
                        selectedId={responses[idx]}
                        hasError={showValidation && responses[idx] === null}
                        onSelect={handleGridRatingSelect}
                        cardRef={(el) => {
                          questionCardRefs.current[idx] = el;
                        }}
                      />
                    ))}
                  </Box>
                )}

                {/* One-by-One Wizard View */}
                {viewMode === 'wizard' && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 2.2, sm: 3.2 },
                      borderRadius: '16px',
                      bgcolor: THEME.surface.card,
                      border: `1.5px solid ${THEME.surface.borderLight}`,
                      boxShadow: THEME.shadow.card,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 2.2,
                      boxSizing: 'border-box',
                    }}
                  >
                    {/* Wizard Card Header */}
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1.2,
                        pb: 1.4,
                        borderBottom: `1px solid ${THEME.surface.borderLight}`,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                        <Chip
                          label={`Question ${wizardIndex + 1} of ${SURVEY_QUESTIONS.length}`}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            fontFamily: THEME.font.family,
                            bgcolor: THEME.brand.primary,
                            color: '#ffffff',
                            fontSize: '12.5px',
                            height: '28px',
                            px: 0.4,
                          }}
                        />
                        <Typography
                          sx={{
                            display: { xs: 'none', md: 'inline' },
                            fontFamily: THEME.font.family,
                            color: THEME.text.muted,
                            fontSize: '12px',
                            fontWeight: 500,
                          }}
                        >
                          Tip: Press keys 5–1 (or 0 for N/A) to rate, ← → to navigate
                        </Typography>
                      </Box>

                      <Box role="status" aria-live="polite" sx={{ minHeight: '28px', display: 'flex', alignItems: 'center' }}>
                        {statusNote && (
                          <Chip
                            icon={
                              <CheckIcon
                                sx={{
                                  fontSize: '16px !important',
                                  color:
                                    completedCount === SURVEY_QUESTIONS.length && !isPatronProfileValid
                                      ? `${THEME.status.warningBold} !important`
                                      : '#ffffff !important',
                                }}
                              />
                            }
                            label={statusNote}
                            size="small"
                            sx={{
                              fontFamily: THEME.font.family,
                              fontWeight: 700,
                              fontSize: '12px',
                              bgcolor:
                                completedCount === SURVEY_QUESTIONS.length && !isPatronProfileValid
                                  ? THEME.status.warningLight
                                  : THEME.status.success,
                              color:
                                completedCount === SURVEY_QUESTIONS.length && !isPatronProfileValid
                                  ? THEME.status.warningBold
                                  : '#ffffff',
                              border:
                                completedCount === SURVEY_QUESTIONS.length && !isPatronProfileValid
                                  ? `1px solid ${THEME.brand.accent}`
                                  : 'none',
                              height: '28px',
                            }}
                          />
                        )}
                      </Box>
                    </Box>

                    {/* Active Question */}
                    <WizardQuestionCard
                      key={wizardIndex}
                      qIdx={wizardIndex}
                      question={SURVEY_QUESTIONS[wizardIndex]}
                      selectedId={responses[wizardIndex]}
                      onSelect={handleWizardRatingSelect}
                    />

                    {/* Wizard Navigation & Accessible Numbered Step Pills */}
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 1.5,
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        pt: 1.2,
                        borderTop: `1px solid ${THEME.surface.borderLight}`,
                      }}
                    >
                      <Button
                        type="button"
                        size="medium"
                        disabled={wizardIndex === 0}
                        onClick={() => changeWizardIndex(wizardIndex - 1)}
                        startIcon={<BackIcon />}
                        sx={{
                          textTransform: 'none',
                          fontFamily: THEME.font.family,
                          fontWeight: 700,
                          fontSize: '13.5px',
                          px: 1.8,
                          color: THEME.text.primary,
                          borderRadius: '10px',
                          '&:hover': { bgcolor: '#f1f5f9' },
                          '&.Mui-disabled': { color: '#cbd5e1' },
                        }}
                      >
                        Previous
                      </Button>

                      <Box
                        component="nav"
                        aria-label="Survey questions"
                        sx={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'center',
                          gap: 0.75,
                        }}
                      >
                        {SURVEY_QUESTIONS.map((_, idx) => {
                          const isCurrent = idx === wizardIndex;
                          const isAnswered = responses[idx] !== null;
                          const isMissing = showValidation && !isAnswered;

                          return (
                            <Box
                              key={idx}
                              component="button"
                              type="button"
                              onClick={() => changeWizardIndex(idx)}
                              aria-current={isCurrent ? 'step' : undefined}
                              aria-label={`Question ${idx + 1}${isAnswered ? ', answered' : ', not answered'}`}
                              sx={{
                                minWidth: 32,
                                minHeight: 32,
                                px: 0.6,
                                borderRadius: '8px',
                                fontFamily: THEME.font.family,
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: '1.5px solid',
                                bgcolor: isCurrent
                                  ? THEME.brand.primary
                                  : isAnswered
                                    ? THEME.status.successLight
                                    : isMissing
                                      ? THEME.status.errorLight
                                      : '#f8fafc',
                                color: isCurrent
                                  ? '#ffffff'
                                  : isAnswered
                                    ? THEME.status.success
                                    : isMissing
                                      ? THEME.status.errorText
                                      : THEME.text.secondary,
                                borderColor: isCurrent
                                  ? THEME.brand.accent
                                  : isAnswered
                                    ? THEME.status.successBorder
                                    : isMissing
                                      ? THEME.status.error
                                      : '#cbd5e1',
                                boxShadow: isCurrent ? '0 2px 8px rgba(22, 50, 79, 0.25)' : 'none',
                                transition: 'background-color 0.15s ease, border-color 0.15s ease',
                                '&:hover': {
                                  bgcolor: isCurrent
                                    ? THEME.brand.primaryHover
                                    : isAnswered
                                      ? '#dcfce7'
                                      : '#e2e8f0',
                                },
                                '&:focus-visible': {
                                  outline: `2.5px solid ${THEME.brand.accent}`,
                                  outlineOffset: '2px',
                                },
                              }}
                            >
                              {idx + 1}
                            </Box>
                          );
                        })}
                      </Box>

                      <Button
                        type="button"
                        size="medium"
                        disabled={wizardIndex === SURVEY_QUESTIONS.length - 1}
                        onClick={() => changeWizardIndex(wizardIndex + 1)}
                        endIcon={<NextIcon />}
                        sx={{
                          textTransform: 'none',
                          fontFamily: THEME.font.family,
                          fontWeight: 700,
                          fontSize: '13.5px',
                          px: 1.8,
                          color: THEME.brand.primary,
                          borderRadius: '10px',
                          '&:hover': { bgcolor: THEME.brand.blueLight },
                          '&.Mui-disabled': { color: '#cbd5e1' },
                        }}
                      >
                        Next
                      </Button>
                    </Box>
                  </Paper>
                )}

                {/* Optional Feedback Comment Card */}
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.2, sm: 2.8 },
                    borderRadius: '16px',
                    border: `1.5px solid ${THEME.surface.borderLight}`,
                    bgcolor: THEME.surface.card,
                    boxShadow: THEME.shadow.card,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      flexWrap: 'wrap',
                      gap: 1,
                      mb: 0.5,
                    }}
                  >
                    <Typography
                      component="label"
                      htmlFor="survey-feedback-message"
                      sx={{
                        fontFamily: THEME.font.family,
                        fontWeight: 700,
                        fontSize: '15px',
                        color: THEME.text.primary,
                        cursor: 'pointer',
                      }}
                    >
                      Additional Comments or Suggestions
                    </Typography>
                    <Typography
                      component="span"
                      sx={{
                        fontFamily: THEME.font.family,
                        fontSize: '11.5px',
                        fontWeight: 600,
                        color:
                          message.length >= MAX_FEEDBACK_LENGTH
                            ? THEME.status.warningText
                            : THEME.text.muted,
                      }}
                    >
                      {message.length} / {MAX_FEEDBACK_LENGTH}
                    </Typography>
                  </Box>

                  <Typography
                    id="survey-feedback-hint"
                    sx={{
                      fontFamily: THEME.font.family,
                      fontSize: '12.5px',
                      color: THEME.text.secondary,
                      mb: 1.4,
                      lineHeight: 1.45,
                    }}
                  >
                    Feel free to mention specific areas such as facilities (Wi-Fi, seating, aircon, restrooms), librarian & staff assistance, or books & digital resources.
                  </Typography>

                  <TextField
                    id="survey-feedback-message"
                    fullWidth
                    multiline
                    minRows={3}
                    maxRows={6}
                    placeholder="Share what worked well or what we can improve..."
                    variant="outlined"
                    value={message}
                    onChange={(e) => setMessage(e.target.value.slice(0, MAX_FEEDBACK_LENGTH))}
                    slotProps={{
                      htmlInput: {
                        maxLength: MAX_FEEDBACK_LENGTH,
                        'aria-describedby': 'survey-feedback-hint',
                        style: {
                          fontFamily: THEME.font.family,
                          fontSize: '14px',
                          lineHeight: 1.55,
                        },
                      },
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '12px',
                        fontFamily: THEME.font.family,
                        '& fieldset': { borderColor: THEME.surface.borderLight },
                        '&:hover fieldset': { borderColor: THEME.brand.primary },
                        '&.Mui-focused fieldset': {
                          borderColor: THEME.brand.primary,
                          borderWidth: '1.5px',
                        },
                      },
                    }}
                  />
                </Paper>

                {/* Submit Card */}
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: '16px',
                    border: `1.5px solid ${THEME.surface.borderLight}`,
                    bgcolor: THEME.surface.card,
                    boxShadow: THEME.shadow.card,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1.6,
                    mb: 3,
                  }}
                >
                  {submitError && (
                    <Alert
                      ref={errorAlertRef}
                      tabIndex={-1}
                      severity="error"
                      onClose={() => setSubmitError('')}
                      sx={{
                        width: '100%',
                        borderRadius: '12px',
                        fontFamily: THEME.font.family,
                        fontSize: '13.5px',
                        fontWeight: 600,
                        '&:focus': {
                          outline: `2px solid ${THEME.status.error}`,
                          outlineOffset: '2px',
                        },
                      }}
                    >
                      {submitError}
                    </Alert>
                  )}

                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 1.5,
                    }}
                  >
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={isSubmitting}
                      startIcon={
                        isSubmitting ? (
                          <CircularProgress size={18} color="inherit" />
                        ) : (
                          <SendIcon sx={{ fontSize: '20px !important' }} />
                        )
                      }
                      sx={{
                        py: 1.45,
                        px: 5.5,
                        borderRadius: '32px',
                        backgroundColor: THEME.brand.primary,
                        color: '#ffffff',
                        fontWeight: 700,
                        fontSize: '15px',
                        fontFamily: THEME.font.family,
                        letterSpacing: '0.5px',
                        textTransform: 'none',
                        boxShadow: '0 6px 18px rgba(22, 50, 79, 0.25)',
                        transition: 'background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
                        '&:hover': {
                          backgroundColor: THEME.brand.primaryHover,
                          transform: 'translateY(-1px)',
                          boxShadow: '0 8px 22px rgba(22, 50, 79, 0.34)',
                        },
                        '&.Mui-disabled': {
                          backgroundColor: '#94a3b8',
                          color: '#ffffff',
                        },
                      }}
                    >
                      {isSubmitting ? 'Submitting Survey…' : 'Submit Survey'}
                    </Button>

                    {hasUnsavedInput && !isSubmitting && (
                      <Button
                        type="button"
                        variant="outlined"
                        size="large"
                        onClick={resetSurveyForm}
                        startIcon={<ResetIcon />}
                        sx={{
                          py: 1.35,
                          px: 2.5,
                          borderRadius: '32px',
                          borderColor: THEME.surface.border,
                          color: THEME.text.secondary,
                          fontFamily: THEME.font.family,
                          fontWeight: 600,
                          fontSize: '13.5px',
                          textTransform: 'none',
                          '&:hover': {
                            borderColor: THEME.brand.primary,
                            color: THEME.brand.primary,
                            bgcolor: '#f8fafc',
                          },
                        }}
                      >
                        Clear Form
                      </Button>
                    )}
                  </Box>

                  {!isPatronProfileValid ? (
                    <Box
                      component="button"
                      type="button"
                      onClick={() => focusClienteleSidebar(Boolean(clientele && isCollegeRequired))}
                      sx={{
                        px: 1.8,
                        py: 0.85,
                        borderRadius: '10px',
                        bgcolor: THEME.status.warningLight,
                        border: `1.5px solid ${THEME.brand.goldBorder}`,
                        color: THEME.status.warningBold,
                        fontFamily: THEME.font.family,
                        fontSize: '12.5px',
                        fontWeight: 600,
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'background-color 0.15s ease, border-color 0.15s ease',
                        '&:hover': {
                          bgcolor: '#fef3c7',
                          borderColor: THEME.brand.accent,
                        },
                        '&:focus-visible': {
                          outline: `2px solid ${THEME.brand.accent}`,
                          outlineOffset: '2px',
                        },
                      }}
                    >
                      {!clientele
                        ? 'Please select your Clientele Profile on the left before submitting.'
                        : isStudent
                          ? 'Please select your College and Course under Clientele Profile on the left.'
                          : 'Please select your College under Clientele Profile on the left.'}
                    </Box>
                  ) : (
                    <Typography
                      variant="caption"
                      sx={{
                        color:
                          completedCount === SURVEY_QUESTIONS.length
                            ? THEME.status.success
                            : THEME.text.secondary,
                        fontFamily: THEME.font.family,
                        fontSize: '12px',
                        fontWeight: completedCount === SURVEY_QUESTIONS.length ? 600 : 500,
                        textAlign: 'center',
                      }}
                    >
                      {completedCount === SURVEY_QUESTIONS.length
                        ? 'Clientele profile and all 10 ratings complete — ready to submit!'
                        : `Clientele profile ready. Rate all 10 questions (${completedCount}/10 completed) before submitting.`}
                    </Typography>
                  )}
                </Paper>
                </Box>
              </Box>
            </Box>
          </Box>

          {/* Post-Submission Kiosk Confirmation Dialog */}
          <Dialog
            open={confirmationOpen}
            onClose={() => setConfirmationOpen(false)}
            aria-labelledby="survey-confirmation-title"
            slotProps={{
              paper: {
                sx: {
                  borderRadius: '18px',
                  p: 1,
                  maxWidth: '420px',
                  width: '100%',
                  textAlign: 'center',
                },
              },
            }}
          >
            <DialogContent sx={{ pt: 3.5, pb: 2 }}>
              <Box
                aria-hidden="true"
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  bgcolor: THEME.status.successLight,
                  border: `2px solid ${THEME.status.successBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <CheckIcon sx={{ fontSize: 38, color: THEME.status.success }} />
              </Box>
              <Typography
                id="survey-confirmation-title"
                component="h2"
                sx={{
                  fontFamily: THEME.font.family,
                  fontWeight: 800,
                  fontSize: '20px',
                  color: THEME.text.primary,
                  mb: 0.8,
                }}
              >
                Thank you for your feedback!
              </Typography>
              <Typography
                sx={{
                  fontFamily: THEME.font.family,
                  fontSize: '13.5px',
                  color: THEME.text.secondary,
                  lineHeight: 1.55,
                  mb: 1.5,
                }}
              >
                Your satisfaction survey has been recorded to help improve Henry Luce III Library services.
              </Typography>
              <Typography
                sx={{
                  fontFamily: THEME.font.family,
                  fontSize: '12px',
                  color: THEME.text.muted,
                  fontWeight: 500,
                }}
              >
                Ready for the next patron in {resetCountdown}s…
              </Typography>
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'center', pb: 2.5 }}>
              <Button
                type="button"
                variant="contained"
                onClick={() => setConfirmationOpen(false)}
                sx={{
                  borderRadius: '28px',
                  px: 3.5,
                  py: 1,
                  bgcolor: THEME.brand.primary,
                  fontFamily: THEME.font.family,
                  fontWeight: 700,
                  textTransform: 'none',
                  '&:hover': { bgcolor: THEME.brand.primaryHover },
                }}
              >
                Start New Survey
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      )}
    </Header>
  );
};

export default SatisfactionSurvey;
