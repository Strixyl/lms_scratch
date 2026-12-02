// reusable chart cards, tooltips, and sentiment chips

import React, { useMemo, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Avatar, Paper,
  Tooltip, Chip, Button, ButtonBase, Select, MenuItem,
  FormControl, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import {
  ArrowDropUp as ArrowDropUpIcon,
  ArrowDropDown as ArrowDropDownIcon,
  FiberManualRecord as FiberManualRecordIcon,
  Star as StarIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  LocalOffer as LocalOfferIcon,
  FormatQuote as FormatQuoteIcon,
  Bolt as BoltIcon,
  Verified as VerifiedIcon,
  Assessment as AssessmentIcon,
  Apartment as ApartmentIcon,
  People as PeopleIcon,
  MenuBook as MenuBookIcon,
  InfoOutlined as InfoOutlinedIcon,
  SentimentNeutral as SentimentNeutralIcon,
  CloudQueue as CloudIcon,
  FormatListBulleted as ListIcon,
  ArrowDownward as ArrowDownwardIcon,
  ArrowForward as ArrowForwardIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';
import ReactWordcloud from 'react-wordcloud';
import {
  THEME,
  sectionHeaderSx,
  cardShellSx,
  sectionTitleSx,
  sectionSubtitleSx,
} from '../constants/themeTokens';

const T = THEME;

// sentiment status chip
export const SentimentChip = ({ label }) => {
  const norm = label || 'Neutral';
  const isPos = norm === 'Positive';
  const isNeg = norm === 'Negative';

  const config = isPos
    ? {
        bg: '#eafaf1',
        border: '#b7ebc9',
        text: '#107c41',
        icon: <ArrowDropUpIcon sx={{ fontSize: 20, my: -0.4, ml: -0.3, mr: 0.1, color: '#107c41' }} />
      }
    : isNeg
      ? {
          bg: '#fff1f2',
          border: '#fecdd3',
          text: '#be123c',
          icon: <ArrowDropDownIcon sx={{ fontSize: 20, my: -0.4, ml: -0.3, mr: 0.1, color: '#e11d48' }} />
        }
      : {
          bg: '#f1f5f9',
          border: '#cbd5e1',
          text: '#475569',
          icon: <FiberManualRecordIcon sx={{ fontSize: 8, mr: 0.4, color: '#94a3b8' }} />
        };

  return (
    <Box sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 0.3,
      bgcolor: config.bg,
      border: `1.5px solid ${config.border}`,
      borderRadius: '9999px',
      px: 1.4,
      py: 0.35,
      lineHeight: 1,
    }}>
      {config.icon}
      <Typography sx={{
        fontSize: 12.5,
        fontWeight: 700,
        color: config.text,
        fontFamily: T.font.family,
        lineHeight: 1.2,
      }}>
        {norm}
      </Typography>
    </Box>
  );
};


export const CategoryChip = ({ label, size = 'medium' }) => {
  const norm = label || 'Other/Uncategorized';

  const catStyles = {
    Staff: { bg: '#fff7ed', border: '#fed7aa', text: '#c2410c', dot: '#ea580c' },
    Facilities: { bg: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8', dot: '#2563eb' },
    Collection: { bg: '#faf5ff', border: '#e9d5ff', text: '#7e22ce', dot: '#9333ea' },
    Environment: { bg: '#ecfdf5', border: '#a7f3d0', text: '#047857', dot: '#059669' },
    Services: { bg: '#f0fdfa', border: '#99f6e4', text: '#0f766e', dot: '#0d9488' },
    Technology: { bg: '#fdf2f8', border: '#fbcfe8', text: '#be185d', dot: '#db2777' },
    General: { bg: '#f8fafc', border: '#cbd5e1', text: '#475569', dot: '#64748b' },
    'Other/Uncategorized': { bg: '#f8fafc', border: '#cbd5e1', text: '#475569', dot: '#64748b' },
    Other: { bg: '#f8fafc', border: '#cbd5e1', text: '#475569', dot: '#64748b' },
  };

  const config = catStyles[norm] || {
    bg: '#f8fafc',
    border: '#cbd5e1',
    text: '#475569',
    dot: '#64748b',
  };

  const isSmall = size === 'small';

  return (
    <Box sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: isSmall ? 0.6 : 0.7,
      bgcolor: config.bg,
      border: `1.5px solid ${config.border}`,
      borderRadius: '9999px',
      px: isSmall ? 1.1 : 1.3,
      py: isSmall ? 0.25 : 0.35,
      lineHeight: 1,
    }}>
      <Box sx={{
        width: isSmall ? 5 : 6,
        height: isSmall ? 5 : 6,
        borderRadius: '50%',
        bgcolor: config.dot,
        flexShrink: 0,
      }} />
      <Typography sx={{
        fontSize: isSmall ? 11 : 12,
        fontWeight: 700,
        color: config.text,
        fontFamily: T.font.family,
        lineHeight: 1.2,
      }}>
        {norm}
      </Typography>
    </Box>
  );
};

// summary kpi metric card
export const SummaryCard = ({
  title,
  value,
  subtitle,
  icon,
  color = '#16324f',
  tooltipContent = null,
  isFeatured = false,
  footnote = null,
}) => {
  if (isFeatured) {
    const cardContent = (
      <Card elevation={0} sx={{
        borderRadius: 3.5,
        bgcolor: '#16324f',
        background: 'linear-gradient(145deg, #16324f 0%, #0e2237 100%)',
        flex: 1,
        minWidth: 180,
        p: 2.2,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        cursor: tooltipContent ? 'pointer' : 'default',
        boxShadow: '0 4px 16px -2px rgba(22, 50, 79, 0.35)',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: '0 8px 24px -4px rgba(22, 50, 79, 0.45)',
        }
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{
            fontFamily: T.font.family,
            fontSize: 11,
            fontWeight: 800,
            color: '#cbdbe9',
            letterSpacing: '0.8px',
            textTransform: 'uppercase',
          }}>
            {title || 'TOTAL SURVEYS'}
          </Typography>
          <Box sx={{
            bgcolor: 'rgba(255, 255, 255, 0.12)',
            color: '#ffd580',
            width: 32,
            height: 32,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            '& svg': { fontSize: 18 }
          }}>
            {icon}
          </Box>
        </Box>

        <Box sx={{ mt: 1.5 }}>
          <Typography sx={{
            fontFamily: T.font.family,
            fontWeight: 800,
            fontSize: 32,
            color: '#ffffff',
            lineHeight: 1.1,
          }}>
            {value}
          </Typography>
          <Typography sx={{
            fontFamily: T.font.family,
            fontSize: 12,
            color: '#cbdbe9',
            fontWeight: 500,
            mt: 0.3,
          }}>
            {subtitle || 'total responses'}
          </Typography>
          {footnote && (
            <Typography sx={{
              fontFamily: T.font.family,
              fontSize: 11,
              color: '#ffd580',
              fontWeight: 600,
              mt: 0.8,
            }}>
              {footnote}
            </Typography>
          )}
        </Box>
      </Card>
    );

    if (tooltipContent) {
      return (
        <Tooltip title={tooltipContent} arrow placement="top">
          <Box sx={{ flex: 1, minWidth: 180, display: 'flex' }}>
            {cardContent}
          </Box>
        </Tooltip>
      );
    }
    return cardContent;
  }

  // default card styling
  const cardContent = (
    <Card elevation={0} sx={{
      borderRadius: 3.5,
      bgcolor: '#ffffff',
      background: `linear-gradient(150deg, #ffffff 0%, ${color}0d 100%)`,
      border: `1.5px solid ${color}30`,
      borderTop: `3.5px solid ${color}`,
      flex: 1, minWidth: 180,
      p: 2.2,
      cursor: tooltipContent ? 'pointer' : 'default',
      boxShadow: `0 2px 10px -2px ${color}18`,
      transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
      '&:hover': {
        transform: 'translateY(-3px)',
        boxShadow: `0 8px 20px -4px ${color}30`,
        borderColor: color
      }
    }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.2 }}>
        <Avatar sx={{
          bgcolor: `${color}15`,
          color: color,
          width: 42, height: 42,
          fontSize: 20,
          border: `1px solid ${color}30`,
          boxShadow: `0 2px 8px ${color}15`,
          '& svg': { fontSize: 20 }
        }}>
          {icon}
        </Avatar>
      </Box>
      <Typography sx={{ fontFamily: T.font.family, fontWeight: 800, fontSize: 28, color: '#16324f', lineHeight: 1.1 }}>
        {value}
      </Typography>
      <Typography sx={{ fontFamily: T.font.family, fontWeight: 700, fontSize: 13, color: '#334155', mt: 0.8 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography sx={{ fontFamily: T.font.family, fontSize: 11.5, color: '#64748b', mt: 0.3, fontWeight: 500 }}>
          {subtitle}
        </Typography>
      )}
    </Card>
  );

  if (tooltipContent) {
    return (
      <Tooltip title={tooltipContent} arrow placement="top">
        <Box sx={{ flex: 1, minWidth: 180, display: 'flex' }}>
          {cardContent}
        </Box>
      </Tooltip>
    );
  }

  return cardContent;
};

// string helpers for quotes and college abbreviations
const cleanQuote = (msg) => {
  if (!msg) return '';
  let str = typeof msg === 'string' ? msg.trim() : (msg.Message || '').trim();
  if (str.startsWith('"') && str.endsWith('"')) {
    str = str.slice(1, -1).trim();
  }
  return str;
};

const formatCollege = (college) => {
  if (!college) return '';
  const upper = college.toUpperCase().trim();
  const map = {
    'BUSINESS & ACCOUNTANCY': 'CBA',
    'BUSINESS AND ACCOUNTANCY': 'CBA',
    'COMPUTER STUDIES': 'CCS',
    'ENGINEERING': 'COE',
    'ARTS & SCIENCES': 'CAS',
    'ARTS AND SCIENCES': 'CAS',
    'EDUCATION': 'COED',
    'HOSPITALITY MANAGEMENT': 'CHM',
    'GRADUATE STUDIES': 'SGS',
    'THEOLOGY': 'COT',
    'LAW': 'COL',
    'MEDICINE': 'COM',
    'NURSING': 'CON',
    'PHARMACY': 'COP',
    'AGRICULTURE': 'CAG',
  };
  return map[upper] || (upper.length > 9 ? `${upper.slice(0, 8)}.` : upper);
};

// top comments card
export const TopCommentsCard = ({ title, rows = [], type = 'positive', onInspectComment }) => {
  const isPositive = type === 'positive';
  const isNeutral = type === 'neutral';
  const borderColor = isPositive ? '#107c41' : isNeutral ? '#475569' : '#e11d48';
  const accentBorder = isPositive ? '#107c41' : isNeutral ? '#64748b' : '#f43f5e';
  const headerBg = isPositive
    ? 'rgba(16, 124, 65, 0.04)'
    : isNeutral
    ? 'rgba(71, 85, 105, 0.04)'
    : 'rgba(225, 29, 72, 0.04)';
  const headerBorder = isPositive ? '#d1fae5' : isNeutral ? '#e2e8f0' : '#ffe4e6';
  const iconBg = isPositive ? '#dcfce7' : isNeutral ? '#f1f5f9' : '#fee2e2';
  const iconColor = isPositive ? '#15803d' : isNeutral ? '#475569' : '#be123c';
  const iconBorder = isPositive ? '#bbf7d0' : isNeutral ? '#cbd5e1' : '#fecaca';
  const badgeBg = isPositive ? '#ecfdf5' : isNeutral ? '#f8fafc' : '#fef2f2';
  const badgeBorder = isPositive ? '#a7f3d0' : isNeutral ? '#cbd5e1' : '#fecaca';
  const badgeColor = isPositive ? '#047857' : isNeutral ? '#334155' : '#991b1b';

  return (
    <Card
      elevation={0}
      sx={{
        bgcolor: '#ffffff',
        borderRadius: 3,
        border: '1px solid #e2e8f0',
        borderTop: `3px solid ${borderColor}`,
        p: { xs: 1.8, sm: 2.2 },
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 1px 6px rgba(22, 50, 79, 0.03)',
        overflow: 'hidden',
      }}
    >
      {/* header container */}
      <Box sx={{
        bgcolor: headerBg,
        borderRadius: 2.5,
        p: { xs: 1.2, sm: 1.4 },
        mb: 2,
        border: `1px solid ${headerBorder}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 1,
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <Box sx={{
            bgcolor: iconBg,
            color: iconColor,
            border: `1px solid ${iconBorder}`,
            p: 0.6,
            borderRadius: '8px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            '& svg': { fontSize: 16 }
          }}>
            {isPositive ? <ThumbUpIcon aria-hidden="true" /> : isNeutral ? <SentimentNeutralIcon aria-hidden="true" /> : <ThumbDownIcon aria-hidden="true" />}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
            <Typography sx={{
              fontFamily: T.font.family,
              fontWeight: 800,
              fontSize: { xs: 14, sm: 15 },
              color: '#16324f',
              letterSpacing: '-0.2px',
            }}>
              {title}
            </Typography>
            <Tooltip
              title={
                isNeutral
                  ? "Top neutral comments highlight ambivalent patron experiences, operational suggestions, and procedural queries ranked by RoBERTa model confidence."
                  : "Top comments are ranked directly by RoBERTa model confidence probability, with category diversity filtering to ensure balanced representation across library operational areas."
              }
              arrow
            >
              <Box sx={{
                display: 'inline-flex',
                alignItems: 'center',
                color: '#64748b',
                cursor: 'help',
                '&:hover': { color: '#16324f' }
              }}>
                <InfoOutlinedIcon sx={{ fontSize: 15 }} />
              </Box>
            </Tooltip>
          </Box>
        </Box>
        <Typography sx={{
          fontFamily: T.font.family,
          fontSize: 11.5,
          fontWeight: 700,
          color: badgeColor,
          bgcolor: badgeBg,
          border: `1px solid ${badgeBorder}`,
          px: 1.2,
          py: 0.25,
          borderRadius: '9999px',
          flexShrink: 0,
        }}>
          {rows.length} {rows.length === 1 ? 'Comment' : 'Comments'}
        </Typography>
      </Box>

      {/* comments list */}
      {rows.length === 0 ? (
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          py: 4.5,
          px: 2,
          bgcolor: '#f8fafc',
          borderRadius: 2.5,
          border: `1.5px dashed ${T.surface.borderLight}`,
          flex: 1,
        }}>
          <Typography sx={{
            fontFamily: T.font.family,
            fontWeight: 600,
            color: '#64748b',
            fontSize: 13,
            textAlign: 'center',
          }}>
            No {isPositive ? 'positive' : isNeutral ? 'neutral' : 'negative'} written comments match the current filters.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
          {rows.map((row, i) => {
            const rawCollege = row.College || '';
            const collegeAbbr = formatCollege(rawCollege);
            const category = row.Category || 'General';
            const rawQuote = cleanQuote(row.Message);

            // only show topic pill when a specific lexicon sub-topic was detected and differs from category
            const rawTopic = row.primaryTopic || null;
            const showTopicBadge = Boolean(
              rawTopic &&
              rawTopic.trim().toLowerCase() !== category.trim().toLowerCase() &&
              rawTopic.trim().toLowerCase() !== 'general' &&
              rawTopic.trim().toLowerCase() !== 'general feedback'
            );
            const detectedTopic = showTopicBadge
              ? rawTopic.charAt(0).toUpperCase() + rawTopic.slice(1)
              : null;

            const rawConf = typeof row.confidence === 'number'
              ? row.confidence
              : (typeof row.SentimentScore === 'number' ? Math.abs(row.SentimentScore) : 1.0);
            const confidenceVal = Math.min(Math.max(rawConf, 0), 1);
            const confidencePct = typeof row.confidencePct === 'string'
              ? row.confidencePct
              : (confidenceVal * 100).toFixed(1);

            const isClickable = typeof onInspectComment === 'function';

            return (
              <Box
                key={row.Id || `${type}-${i}`}
                onClick={isClickable ? () => onInspectComment(row) : undefined}
                role={isClickable ? 'button' : undefined}
                tabIndex={isClickable ? 0 : undefined}
                onKeyDown={isClickable ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onInspectComment(row);
                  }
                } : undefined}
                sx={{
                  bgcolor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderLeft: `3px solid ${accentBorder}`,
                  borderRadius: '10px',
                  p: { xs: 1.3, sm: 1.5 },
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.75,
                  cursor: isClickable ? 'pointer' : 'default',
                  boxShadow: '0 1px 2px rgba(22, 50, 79, 0.02)',
                  transition: 'all 0.15s ease',
                  '&:hover': {
                    bgcolor: '#fbfcfe',
                    boxShadow: '0 4px 12px rgba(22, 50, 79, 0.06)',
                    borderColor: '#cbd5e1',
                    borderLeftColor: borderColor,
                  },
                  '&:focus-visible': {
                    outline: '2px solid #16324f',
                    outlineOffset: '2px',
                  }
                }}
              >
                {/* metadata row */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap' }}>
                  {/* rank badge */}
                  <Tooltip title={`RoBERTa Model Ranked #${i + 1} by Confidence`} arrow>
                    <Box sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minWidth: 26,
                      height: 22,
                      px: 0.7,
                      borderRadius: '6px',
                      bgcolor: badgeBg,
                      color: badgeColor,
                      border: `1px solid ${badgeBorder}`,
                      fontFamily: T.font.family,
                      fontSize: 11,
                      fontWeight: 800,
                      lineHeight: 1,
                      letterSpacing: '-0.2px',
                      flexShrink: 0,
                      cursor: 'help',
                    }}>
                      #{i + 1}
                    </Box>
                  </Tooltip>

                  {/* college badge */}
                  {rawCollege && (
                    <Tooltip title={rawCollege} arrow>
                      <Box sx={{
                        px: 0.9,
                        py: 0.25,
                        borderRadius: '5px',
                        bgcolor: '#edf4fa',
                        color: '#16324f',
                        border: '1px solid #cbdbe9',
                        fontFamily: T.font.family,
                        fontSize: 11,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        lineHeight: 1.2,
                        cursor: 'help',
                      }}>
                        {collegeAbbr}
                      </Box>
                    </Tooltip>
                  )}

                  {/* distinct topic indicator badge (never duplicates category) */}
                  {detectedTopic && (
                    <Tooltip
                      title={
                        <Box sx={{ p: 0.4, fontSize: 11, lineHeight: 1.4 }}>
                          <Box sx={{ fontWeight: 800, mb: 0.4 }}>Detected Lexicon Topic</Box>
                          <Box>• Domain: <b>{category}</b></Box>
                          <Box>• Specific Topic: <b>{detectedTopic}</b></Box>
                        </Box>
                      }
                      arrow
                    >
                      <Box sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.45,
                        px: 0.85,
                        py: 0.25,
                        borderRadius: '5px',
                        bgcolor: '#f1f5f9',
                        color: '#334155',
                        border: '1px solid #e2e8f0',
                        fontFamily: T.font.family,
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: 'help',
                        maxWidth: { xs: 150, sm: 210 },
                        lineHeight: 1.2,
                      }}>
                        <LocalOfferIcon sx={{ fontSize: 11, color: '#64748b', flexShrink: 0 }} aria-hidden="true" />
                        <Typography component="span" sx={{
                          fontFamily: T.font.family,
                          fontSize: 11,
                          fontWeight: 600,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          lineHeight: 1.2,
                        }}>
                          {detectedTopic}
                        </Typography>
                      </Box>
                    </Tooltip>
                  )}

                  {/* classification score badge */}
                  <Tooltip
                    title={
                      <Box sx={{ p: 0.5, fontSize: 11, lineHeight: 1.45 }}>
                        <Box sx={{ fontWeight: 800, mb: 0.4 }}>RoBERTa Model Ranking: #{i + 1}</Box>
                        <Box>• Confidence Score: <b>{confidencePct}%</b></Box>
                        <Box>• Predicted Sentiment: <b>{isPositive ? 'Positive' : isNeutral ? 'Neutral' : 'Negative'}</b></Box>
                      </Box>
                    }
                    arrow
                  >
                    <Box sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.35,
                      px: 0.8,
                      py: 0.25,
                      borderRadius: '5px',
                      bgcolor: isPositive ? '#ecfdf5' : isNeutral ? '#f1f5f9' : '#fff1f2',
                      color: isPositive ? '#065f46' : isNeutral ? '#334155' : '#9f1239',
                      border: `1px solid ${isPositive ? '#a7f3d0' : isNeutral ? '#cbd5e1' : '#fecdd3'}`,
                      fontFamily: T.font.family,
                      fontSize: 11,
                      fontWeight: 700,
                      lineHeight: 1.2,
                      cursor: 'help',
                      flexShrink: 0,
                    }}>
                      <VerifiedIcon sx={{ fontSize: 12, color: isPositive ? '#059669' : isNeutral ? '#64748b' : '#e11d48' }} aria-hidden="true" />
                      <span>{confidencePct}%</span>
                    </Box>
                  </Tooltip>

                  {/* category chip */}
                  <Box sx={{ ml: 'auto', flexShrink: 0 }}>
                    <CategoryChip label={category} size="small" />
                  </Box>
                </Box>

                {/* verbatim comment */}
                <Typography sx={{
                  fontFamily: T.font.family,
                  fontSize: 13,
                  color: '#1e293b',
                  fontWeight: 500,
                  fontStyle: 'italic',
                  lineHeight: 1.55,
                  wordBreak: 'break-word',
                  pl: 0.2,
                }}>
                  "{rawQuote}"
                </Typography>
              </Box>
            );
          })}
        </Box>
      )}
    </Card>
  );
};


// recommendation card for flagged category
export const RecommendationCard = ({ stat, onFilterCategory, isFiltered = false, onClearFilter }) => {
  if (!stat) return null;
  const isHigh = (stat.severity || '').toUpperCase() === 'HIGH';
  const category = stat.category || 'Other/Uncategorized';

  // category theme colors
  const categoryThemeMap = {
    Facilities: {
      primary: '#1d4ed8', // facilities blue
      dark: '#1e40af',
      light: '#eff6ff',
      border: '#bfdbfe',
      gradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
      badgeBg: '#dbeafe',
      icon: ApartmentIcon,
    },
    Staff: {
      primary: '#c2410c', // staff orange
      dark: '#9a3412',
      light: '#fff7ed',
      border: '#fed7aa',
      gradient: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
      badgeBg: '#ffedd5',
      icon: PeopleIcon,
    },
    Collection: {
      primary: '#7e22ce', // collection purple
      dark: '#6b21a8',
      light: '#faf5ff',
      border: '#e9d5ff',
      gradient: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
      badgeBg: '#f3e8ff',
      icon: MenuBookIcon,
    },
  };

  const theme = categoryThemeMap[category] || {
    primary: '#64748b',
    dark: '#475569',
    light: '#f8fafc',
    border: '#cbd5e1',
    gradient: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
    badgeBg: '#f1f5f9',
    icon: BoltIcon,
  };

  const CategoryIconComponent = theme.icon;
  const keywords = stat.keywords || [];
  const evidences = stat.evidences || stat.topEvidences || [];
  const totalSignals = stat.matchCount || evidences.length;

  return (
    <Card
      elevation={0}
      sx={{
        bgcolor: isFiltered ? '#fbfcfe' : '#ffffff',
        borderRadius: 3,
        border: isFiltered ? `2px solid ${theme.primary}` : '1px solid #e2e8f0',
        borderTop: `3.5px solid ${isHigh ? '#be123c' : theme.primary}`,
        p: { xs: 2, sm: 2.3 },
        display: 'flex',
        flexDirection: 'column',
        boxShadow: isFiltered ? `0 4px 18px rgba(0, 0, 0, 0.08)` : '0 1px 6px rgba(22, 50, 79, 0.03)',
        overflow: 'hidden',
        transition: 'all 0.2s ease',
        '&:hover': {
          boxShadow: '0 6px 20px rgba(22, 50, 79, 0.07)',
          borderColor: isFiltered ? theme.primary : '#cbd5e1',
          borderTopColor: isHigh ? '#be123c' : theme.primary,
        }
      }}
    >
      {/* header row */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.4, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
          {/* severity badge */}
          <Box sx={{
            bgcolor: isHigh ? '#be123c' : '#d97706',
            color: '#ffffff',
            px: 1,
            py: 0.25,
            borderRadius: '5px',
            fontFamily: T.font.family,
            fontSize: 10,
            fontWeight: 900,
            letterSpacing: '0.4px',
            textTransform: 'uppercase',
            lineHeight: 1.2,
          }}>
            {isHigh ? 'HIGH PRIORITY' : 'MODERATE'}
          </Box>

          {/* category pill */}
          <Box sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.4,
            px: 0.9,
            py: 0.25,
            borderRadius: '9999px',
            bgcolor: theme.badgeBg,
            color: theme.dark,
            border: `1px solid ${theme.border}`,
            fontFamily: T.font.family,
            fontSize: 10.5,
            fontWeight: 700,
          }}>
            <CategoryIconComponent sx={{ fontSize: 13 }} />
            <span>{category}</span>
          </Box>
        </Box>

        {/* signal volume indicator */}
        <Tooltip title={`Identified from ${totalSignals} negative feedback entries`} arrow>
          <Box sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.4,
            px: 0.9,
            py: 0.25,
            borderRadius: '9999px',
            bgcolor: '#f1f5f9',
            color: '#475569',
            border: '1px solid #cbd5e1',
            fontFamily: T.font.family,
            fontSize: 10.5,
            fontWeight: 700,
            cursor: 'help',
          }}>
            <span>{totalSignals} Negative {totalSignals === 1 ? 'Signal' : 'Signals'}</span>
          </Box>
        </Tooltip>
      </Box>

      {/* topic title */}
      <Typography sx={{
        fontFamily: T.font.family,
        fontWeight: 800,
        fontSize: { xs: 15, sm: 16 },
        color: '#16324f',
        letterSpacing: '-0.3px',
        lineHeight: 1.3,
        mb: 1.6,
      }}>
        {stat.title}
      </Typography>

      {/* action banner */}
      <Box sx={{
        background: theme.gradient,
        borderRadius: 2.5,
        p: { xs: 1.5, sm: 1.8 },
        mb: 2,
        border: `1.5px solid ${theme.border}`,
        borderLeft: `5px solid ${theme.primary}`,
        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.6 }}>
          <BoltIcon sx={{ fontSize: 14, color: theme.dark }} />
          <Typography sx={{
            fontFamily: T.font.family,
            fontSize: 10.5,
            fontWeight: 900,
            color: theme.dark,
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
          }}>
            RECOMMENDED INTERVENTION
          </Typography>
        </Box>
        <Typography sx={{
          fontFamily: T.font.family,
          fontSize: 13,
          fontWeight: 700,
          color: '#16324f',
          lineHeight: 1.5,
        }}>
          {stat.action}
        </Typography>
      </Box>

      {/* pain-point keywords */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.8 }}>
          <LocalOfferIcon sx={{ fontSize: 12.5, color: '#64748b' }} />
          <Typography sx={{
            fontFamily: T.font.family,
            fontSize: 10.5,
            fontWeight: 800,
            color: '#64748b',
            letterSpacing: '0.4px',
            textTransform: 'uppercase',
          }}>
            PAIN-POINT KEYWORDS
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, flexWrap: 'wrap' }}>
          {keywords.map((kw, i) => (
            <Box
              key={i}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                bgcolor: '#ffffff',
                border: `1px solid ${theme.border}`,
                borderRadius: '9999px',
                px: 1.1,
                py: 0.25,
                boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
              }}
            >
              <Typography sx={{
                fontFamily: T.font.family,
                fontSize: 11.5,
                fontWeight: 700,
                color: '#1e293b',
                lineHeight: 1.2,
              }}>
                {kw.word}
              </Typography>
              <Box sx={{
                bgcolor: theme.primary,
                color: '#ffffff',
                borderRadius: '9999px',
                px: 0.55,
                py: 0.1,
                fontSize: 9.5,
                fontWeight: 800,
                lineHeight: 1,
              }}>
                {kw.count}x
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* patron evidence */}
      <Box sx={{ mt: 'auto', pt: 1.5, borderTop: '1px solid #f1f5f9' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <FormatQuoteIcon sx={{ fontSize: 15, color: theme.dark }} />
            <Typography sx={{
              fontFamily: T.font.family,
              fontSize: 10.5,
              fontWeight: 800,
              color: '#64748b',
              letterSpacing: '0.4px',
              textTransform: 'uppercase',
            }}>
              PATRON EVIDENCE ({evidences.length})
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
          {evidences.slice(0, 3).map((ev, idx) => {
            const rawQuote = typeof ev === 'string' ? ev : (ev.Message || '');
            const cleaned = cleanQuote(rawQuote);
            const college = ev.College ? formatCollege(ev.College) : '';

            return (
              <Box
                key={ev.Id || `ev-${idx}`}
                sx={{
                  p: 1.1,
                  borderRadius: 2,
                  bgcolor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderLeft: `3px solid ${theme.primary}`,
                  transition: 'all 0.15s ease',
                  '&:hover': {
                    bgcolor: '#ffffff',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7, mb: 0.4 }}>
                  <Box sx={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    bgcolor: '#edf4fa',
                    color: '#16324f',
                    fontFamily: T.font.family,
                    fontSize: 10,
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    {idx + 1}
                  </Box>
                  {college && (
                    <Box sx={{
                      px: 0.65,
                      py: 0.15,
                      borderRadius: '4px',
                      bgcolor: '#f1f5f9',
                      color: '#475569',
                      border: '1px solid #cbd5e1',
                      fontFamily: T.font.family,
                      fontSize: 10.5,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      lineHeight: 1.1,
                    }}>
                      {college}
                    </Box>
                  )}
                </Box>

                <Typography sx={{
                  fontFamily: T.font.family,
                  fontSize: 12.5,
                  fontWeight: 500,
                  color: '#334155',
                  fontStyle: 'italic',
                  lineHeight: 1.45,
                  wordBreak: 'break-word',
                }}>
                  "{cleaned}"
                </Typography>
              </Box>
            );
          })}
        </Box>

        {/* filter toggle */}
        {onFilterCategory && (
          <Box sx={{ mt: 1.4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.8 }}>
            {isFiltered ? (
              <>
                <Box sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  bgcolor: theme.badgeBg,
                  px: 1.1,
                  py: 0.3,
                  borderRadius: '9999px',
                  border: `1px solid ${theme.border}`,
                }}>
                  <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: theme.primary }} />
                  <Typography sx={{ fontFamily: T.font.family, fontSize: 11, fontWeight: 700, color: theme.dark }}>
                    Filtering Table
                  </Typography>
                </Box>
                <Button
                  size="small"
                  onClick={() => onClearFilter ? onClearFilter() : onFilterCategory(category)}
                  startIcon={<CloseIcon sx={{ fontSize: 13 }} />}
                  sx={{
                    fontFamily: T.font.family,
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: '#be123c',
                    textTransform: 'none',
                    px: 1,
                    py: 0.25,
                    minWidth: 'auto',
                    borderRadius: '8px',
                    '&:hover': { bgcolor: '#fff1f2' },
                  }}
                >
                  Remove Filter
                </Button>
              </>
            ) : (
              <Box sx={{ ml: 'auto' }}>
                <Button
                  size="small"
                  onClick={() => onFilterCategory(category)}
                  endIcon={<ArrowForwardIcon sx={{ fontSize: 13 }} />}
                  sx={{
                    fontFamily: T.font.family,
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: theme.dark,
                    textTransform: 'none',
                    px: 1.2,
                    py: 0.35,
                    minWidth: 'auto',
                    borderRadius: '8px',
                    '&:hover': { bgcolor: theme.light },
                  }}
                >
                  Filter {category} in Table
                </Button>
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Card>
  );
};

// tooltip for stacked bar chart
export const CustomSentimentStackedTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const total = payload.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);
    return (
      <Paper elevation={4} sx={{ p: 2, bgcolor: T.surface.card, border: `1.5px solid ${T.surface.border}`, borderRadius: 3, maxWidth: 320, boxShadow: T.shadow.elevated }}>
        <Typography variant="subtitle2" sx={{ fontFamily: T.font.family, fontWeight: 800, color: T.text.heading, mb: 1, borderBottom: `1px solid ${T.surface.borderLight}`, pb: 0.8, fontSize: 13.5 }}>
          {label} — {total} Total Response{total !== 1 ? 's' : ''}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
          {payload.map((item, idx) => {
            const val = Number(item.value) || 0;
            const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0.0';
            const colorObj = T.sentiment[item.name] || { bg: item.color || '#64748b', text: T.text.heading, light: T.surface.cardAlt, dot: item.color || '#64748b' };
            return (
              <Box key={idx} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 0.8, px: 1.2, borderRadius: 2, bgcolor: colorObj.light || T.surface.cardAlt, border: `1px solid ${colorObj.dot}40` }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: colorObj.bg, flexShrink: 0 }} />
                  <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 700, color: colorObj.text || T.text.heading }}>
                    {item.name}
                  </Typography>
                </Box>
                <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 800, color: colorObj.text || T.text.heading }}>
                  {val} ({pct}%)
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Paper>
    );
  }
  return null;
};

// tooltip for category donut
export const CustomDonutGaugeTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    const isNoData = item.name === 'No Data';
    if (isNoData) return null;
    return (
      <Paper elevation={4} sx={{ p: 1.5, bgcolor: T.surface.card, border: `1.5px solid ${T.surface.borderLight}`, borderRadius: T.radius.input, boxShadow: T.shadow.elevated, minWidth: 120 }}>
        <Typography sx={{ fontFamily: T.font.family, fontSize: 11.5, color: T.text.muted, fontWeight: 600 }}>
          {item.name} Sentiment
        </Typography>
        <Typography sx={{ fontFamily: T.font.family, fontSize: 18, fontWeight: 800, color: T.text.heading, my: 0.2 }}>
          {item.value}%
        </Typography>
        {item.payload.count !== undefined && (
          <Typography sx={{ fontFamily: T.font.family, fontSize: 11, color: T.text.faint, fontWeight: 500 }}>
            {item.payload.count} response{item.payload.count !== 1 ? 's' : ''}
          </Typography>
        )}
      </Paper>
    );
  }
  return null;
};

// custom pie label
const RADIAN = Math.PI / 180;
export const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill={T.text.heading} textAnchor="middle" dominantBaseline="central"
      style={{ fontSize: 13, fontWeight: 700, fontFamily: T.font.family }}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// tooltip for sentiment balance chart
export const CustomDivergingTrendTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const dataObj = payload[0]?.payload || {};
    const pos = Number(dataObj.Positive) || 0;
    const rawNeg = Number(dataObj.rawNegative) !== undefined && dataObj.rawNegative !== null
      ? Number(dataObj.rawNegative)
      : Math.abs(Number(dataObj.Negative) || 0);
    const neu = Number(dataObj.Neutral) || 0;
    const total = Number(dataObj.Total) || (pos + rawNeg + neu);
    const avgScore = dataObj.avgSatisfaction !== null && dataObj.avgSatisfaction !== undefined
      ? Number(dataObj.avgSatisfaction)
      : null;
    const posPct = total > 0 ? ((pos / total) * 100).toFixed(1) : '0.0';
    const negPct = total > 0 ? ((rawNeg / total) * 100).toFixed(1) : '0.0';
    const neuPct = total > 0 ? ((neu / total) * 100).toFixed(1) : '0.0';

    return (
      <Paper elevation={4} sx={{ p: 2, bgcolor: T.surface.card, border: `1.5px solid ${T.surface.borderLight}`, borderRadius: 3, maxWidth: 320, boxShadow: T.shadow.elevated }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${T.surface.borderLight}`, pb: 1, mb: 1.2, gap: 2 }}>
          <Typography sx={{ fontFamily: T.font.family, fontWeight: 800, color: T.text.heading, fontSize: 14 }}>
            {label} Summary
          </Typography>
          <Typography sx={{ fontFamily: T.font.family, fontSize: 11.5, fontWeight: 700, color: '#64748b' }}>
            {total} {total === 1 ? 'Response' : 'Responses'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
          {/* positive count */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 0.8, px: 1.2, borderRadius: 2, bgcolor: T.sentiment.Positive.light, border: `1px solid ${T.sentiment.Positive.border}` }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              <ArrowDropUpIcon sx={{ fontSize: 18, color: T.sentiment.Positive.text, ml: -0.3, mr: -0.2 }} aria-hidden="true" />
              <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 700, color: T.sentiment.Positive.text }}>
                Positive
              </Typography>
            </Box>
            <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 800, color: T.sentiment.Positive.text }}>
              {pos} ({posPct}%)
            </Typography>
          </Box>

          {/* neutral count */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 0.8, px: 1.2, borderRadius: 2, bgcolor: T.sentiment.Neutral.light, border: `1px solid ${T.sentiment.Neutral.border}` }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              <FiberManualRecordIcon sx={{ fontSize: 7, color: T.sentiment.Neutral.text }} aria-hidden="true" />
              <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 700, color: T.sentiment.Neutral.text }}>
                Neutral
              </Typography>
            </Box>
            <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 800, color: T.sentiment.Neutral.text }}>
              {neu} ({neuPct}%)
            </Typography>
          </Box>

          {/* negative count */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 0.8, px: 1.2, borderRadius: 2, bgcolor: T.sentiment.Negative.light, border: `1px solid ${T.sentiment.Negative.border}` }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              <ArrowDropDownIcon sx={{ fontSize: 18, color: T.sentiment.Negative.text, ml: -0.3, mr: -0.2 }} aria-hidden="true" />
              <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 700, color: T.sentiment.Negative.text }}>
                Negative
              </Typography>
            </Box>
            <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 800, color: T.sentiment.Negative.text }}>
              {rawNeg} ({negPct}%)
            </Typography>
          </Box>

          {/* average satisfaction */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mt: 0.5, pt: 0.8, borderTop: `1px dashed ${T.surface.borderLight}` }}>
            <Typography sx={{ fontFamily: T.font.family, fontSize: 11.5, color: '#475569', fontWeight: 600 }}>
              Avg Satisfaction:
            </Typography>
            <Typography sx={{ fontFamily: T.font.family, fontSize: 13, color: '#16324f', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 0.4 }}>
              {avgScore !== null && avgScore > 0 ? (
                <>
                  <StarIcon sx={{ fontSize: 15, color: '#f59e0b' }} aria-hidden="true" />
                  {avgScore.toFixed(2)} / 5.0
                </>
              ) : 'N/A'}
            </Typography>
          </Box>
          <Typography sx={{ fontFamily: T.font.family, fontSize: 11, color: '#64748b', textAlign: 'center', pt: 0.3 }}>
            Click bar to filter by {label}
          </Typography>
        </Box>
      </Paper>
    );
  }
  return null;
};

// min word size
const WORD_CLOUD_MIN_SIZE = [300, 300];

// word cloud section component
export const WordCloudSection = React.memo(({
  words = [],
  selectedWordFilter = '',
  onSelectWord,
  onClearWordFilter,
  onJumpToTable,
  id,
}) => {
  const [viewMode, setViewMode] = useState('cloud'); // 'cloud' | 'list'

  const wordCloudOptions = useMemo(() => ({
    deterministic: true,
    randomSeed: 'hll-library-wordcloud-poster-v2',
    rotations: 1,
    rotationAngles: [0, 0], // horizontal orientation only
    fontFamily: 'Poppins, sans-serif',
    fontSizes: [15, 60],
    fontStyle: 'normal',
    fontWeight: '800',
    padding: 4,
    enableTooltip: true,
    transitionDuration: 500,
    scale: 'sqrt',
    spiral: 'archimedean',
  }), []);

  const wordCloudCallbacks = useMemo(() => ({
    getWordColor: (word) => {
      if (selectedWordFilter && word.text.toLowerCase() === selectedWordFilter.toLowerCase()) {
        return '#d97706'; // active selection highlight (warm gold/amber)
      }
      if (word.dominantSentiment === 'Positive') return '#059669';
      if (word.dominantSentiment === 'Negative') return '#e11d48';
      if (word.dominantSentiment === 'Neutral') return '#475569';
      return '#16324f';
    },
    getWordTooltip: (word) => {
      const sc = word.sentimentCounts;
      if (sc) {
        return `"${word.text}" — ${word.value} ${word.value === 1 ? 'mention' : 'mentions'} (${sc.Positive || 0} pos · ${sc.Neutral || 0} neu · ${sc.Negative || 0} neg)`;
      }
      return `"${word.text}" — ${word.value} ${word.value === 1 ? 'mention' : 'mentions'}`;
    },
    onWordClick: (word) => {
      if (onSelectWord) {
        onSelectWord(word.text);
      }
    },
  }), [selectedWordFilter, onSelectWord]);

  const maxWordCount = words.length > 0 ? Math.max(...words.map(w => w.value || 1), 1) : 1;

  return (
    <Card id={id} elevation={0} sx={{
      ...cardShellSx,
      mb: 3.5,
      border: '1px solid #e2e8f0',
      boxShadow: '0 2px 10px rgba(22, 50, 79, 0.04)',
      transition: 'box-shadow 0.25s ease',
    }}>
      <Box sx={{ ...sectionHeaderSx, flexWrap: 'wrap', gap: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <Box sx={{
            bgcolor: '#edf4fa',
            color: '#16324f',
            p: 0.55,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            '& svg': { fontSize: 18 }
          }}>
            <AssessmentIcon aria-hidden="true" />
          </Box>
          <Box>
            <Typography sx={sectionTitleSx}>Frequently Used Keywords</Typography>
            <Typography sx={sectionSubtitleSx}>
              Color-coded by dominant sentiment — click any keyword to filter the reviews table
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
          <Chip
            label={`${words.length} ${words.length === 1 ? 'Keyword' : 'Keywords'}`}
            size="small"
            sx={{ fontWeight: 700, fontFamily: T.font.family, bgcolor: '#f1f5f9', color: '#475569', borderRadius: '9999px' }}
          />
          {selectedWordFilter && (
            <>
              <Chip
                label={`Keyword: "${selectedWordFilter}"`}
                size="small"
                onDelete={onClearWordFilter}
                sx={{
                  fontWeight: 700,
                  fontFamily: T.font.family,
                  borderRadius: '9999px',
                  bgcolor: '#fff7ed',
                  color: '#c2410c',
                  border: '1px solid #fed7aa',
                }}
              />
              {onJumpToTable && (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={onJumpToTable}
                  endIcon={<ArrowDownwardIcon sx={{ fontSize: 14 }} />}
                  sx={{
                    borderRadius: '9999px',
                    textTransform: 'none',
                    fontFamily: T.font.family,
                    fontSize: 11.5,
                    fontWeight: 700,
                    height: 28,
                    px: 1.4,
                    borderColor: '#cbdbe9',
                    color: '#16324f',
                    bgcolor: '#edf4fa',
                    '&:hover': { bgcolor: '#dbe7f3', borderColor: '#16324f' },
                  }}
                >
                  View in Table
                </Button>
              )}
            </>
          )}

          {/* Cloud vs Accessible List Toggle */}
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, val) => { if (val) setViewMode(val); }}
            size="small"
            aria-label="Keyword visualization mode"
            sx={{
              height: 32,
              borderRadius: '9999px',
              bgcolor: '#edf2f7',
              p: 0.3,
              '& .MuiToggleButton-root': {
                fontFamily: T.font.family,
                fontSize: 11.5,
                fontWeight: 600,
                textTransform: 'none',
                px: 1.2,
                color: '#475569',
                border: 'none',
                borderRadius: '9999px',
                gap: 0.5,
                '&.Mui-selected': {
                  bgcolor: '#ffffff',
                  color: '#16324f',
                  fontWeight: 800,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  '&:hover': { bgcolor: '#ffffff' },
                },
              },
            }}
          >
            <ToggleButton value="cloud" aria-label="Word Cloud View">
              <CloudIcon sx={{ fontSize: 15 }} aria-hidden="true" />
              Cloud
            </ToggleButton>
            <ToggleButton value="list" aria-label="Ranked Keyword List View">
              <ListIcon sx={{ fontSize: 15 }} aria-hidden="true" />
              Top List
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>

      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        {/* sentiment legend */}
        {words.length > 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              {[
                { label: 'Positive-leaning', color: '#059669' },
                { label: 'Neutral / Balanced', color: '#475569' },
                { label: 'Negative-leaning', color: '#e11d48' },
                { label: 'Selected Keyword', color: '#d97706' },
              ].map((item) => (
                <Box key={item.label} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>
                  <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: item.color }} />
                  <Typography sx={{ fontFamily: T.font.family, fontSize: 11.5, fontWeight: 600, color: '#475569' }}>
                    {item.label}
                  </Typography>
                </Box>
              ))}
            </Box>
            <Typography sx={{ fontFamily: T.font.family, fontSize: 11.5, fontWeight: 500, color: '#64748b' }}>
              Click a word to toggle filter
            </Typography>
          </Box>
        )}

        {words.length === 0 ? (
          <Box sx={{
            py: 6,
            px: 2,
            textAlign: 'center',
            bgcolor: '#f8fafc',
            borderRadius: 3,
            border: '1.5px dashed #e2e8f0',
          }}>
            <Typography sx={{ fontFamily: T.font.family, color: '#475569', fontWeight: 700, fontSize: 14 }}>
              No comment keywords match the current filters
            </Typography>
            <Typography sx={{ fontFamily: T.font.family, color: '#64748b', fontSize: 12.5, mt: 0.4 }}>
              Adjust your date range, sentiment, or academic unit filters to explore keyword frequencies.
            </Typography>
          </Box>
        ) : viewMode === 'cloud' ? (
          <Box sx={{
            height: { xs: 300, sm: 370 },
            borderRadius: 3,
            p: 2,
            bgcolor: '#fafbfd',
            border: '1px solid #e2e8f0',
            position: 'relative',
            overflow: 'hidden',
            '& svg': {
              width: '100% !important',
              height: '100% !important',
            },
            '& svg text': {
              cursor: 'pointer',
              fontFamily: 'Poppins, sans-serif !important',
              fontWeight: '800 !important',
              userSelect: 'none',
              transition: 'fill 0.2s ease, opacity 0.2s ease !important',
            },
            '& svg text:hover': {
              opacity: '0.82 !important',
            }
          }}>
            <ReactWordcloud
              words={words}
              options={wordCloudOptions}
              minSize={WORD_CLOUD_MIN_SIZE}
              callbacks={wordCloudCallbacks}
            />
          </Box>
        ) : (
          /* accessible ranked keyword list view */
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
            gap: 1.2,
            maxHeight: 370,
            overflowY: 'auto',
            pr: 0.5,
          }}>
            {words.slice(0, 30).map((word, idx) => {
              const isSelected = Boolean(
                selectedWordFilter && word.text.toLowerCase() === selectedWordFilter.toLowerCase()
              );
              const sc = word.sentimentCounts || { Positive: 0, Neutral: 0, Negative: 0 };
              const tot = (sc.Positive || 0) + (sc.Neutral || 0) + (sc.Negative || 0) || word.value || 1;
              const posW = Math.round(((sc.Positive || 0) / tot) * 100);
              const neuW = Math.round(((sc.Neutral || 0) / tot) * 100);
              const negW = Math.max(0, 100 - posW - neuW);
              const barScale = Math.max(12, Math.round(((word.value || 1) / maxWordCount) * 100));

              return (
                <ButtonBase
                  key={word.stem || word.text}
                  onClick={() => onSelectWord && onSelectWord(word.text)}
                  aria-pressed={isSelected}
                  sx={{
                    width: '100%',
                    textAlign: 'left',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    gap: 0.7,
                    p: 1.3,
                    borderRadius: '10px',
                    bgcolor: isSelected ? '#fff8eb' : '#f8fafc',
                    border: isSelected ? '1.5px solid #f69d1b' : '1px solid #e2e8f0',
                    transition: 'all 0.15s ease',
                    '&:hover': {
                      bgcolor: isSelected ? '#fff3d6' : '#edf4fa',
                      borderColor: isSelected ? '#d97706' : '#cbdbe9',
                    },
                    '&:focus-visible': {
                      outline: '2px solid #16324f',
                      outlineOffset: '2px',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, minWidth: 0 }}>
                      <Typography sx={{ fontFamily: T.font.family, fontSize: 11, fontWeight: 700, color: '#64748b', minWidth: 20 }}>
                        #{idx + 1}
                      </Typography>
                      <Typography sx={{
                        fontFamily: T.font.family,
                        fontSize: 13.5,
                        fontWeight: 800,
                        color: isSelected ? '#b45309' : '#16324f',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {word.text}
                      </Typography>
                    </Box>
                    <Typography sx={{
                      fontFamily: T.font.family,
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: '#475569',
                      bgcolor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      px: 0.9,
                      py: 0.15,
                      borderRadius: '9999px',
                      flexShrink: 0,
                    }}>
                      {word.value}
                    </Typography>
                  </Box>
                  {/* proportional sentiment split bar */}
                  <Box sx={{ width: '100%', height: 6, bgcolor: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden' }}>
                    <Box sx={{ width: `${barScale}%`, height: '100%', display: 'flex', borderRadius: '9999px', overflow: 'hidden' }}>
                      {posW > 0 && <Box sx={{ width: `${posW}%`, bgcolor: '#10b981' }} />}
                      {neuW > 0 && <Box sx={{ width: `${neuW}%`, bgcolor: '#94a3b8' }} />}
                      {negW > 0 && <Box sx={{ width: `${negW}%`, bgcolor: '#f43f5e' }} />}
                    </Box>
                  </Box>
                </ButtonBase>
              );
            })}
          </Box>
        )}
      </CardContent>
    </Card>
  );
});

// kpi metric card
export const ModernKpiCard = ({
  title,
  value,
  badgeText,
  badgeType = 'positive', // badge type options
  subtitle,
  highlighted = false,
  borderColorTheme = 'gold', // border accent theme
  icon = null,
}) => {
  const badgeConfig = {
    positive: { bg: '#eafaf1', text: '#107c41', border: '#b7ebc9' },
    negative: { bg: '#fff1f2', text: '#be123c', border: '#fecdd3' },
    neutral:  { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1' },
    purple:   { bg: '#fff8eb', text: '#b45309', border: '#fed7aa' },
    blue:     { bg: '#edf4fa', text: '#16324f', border: '#cbdbe9' },
  }[badgeType] || { bg: '#f8fafc', text: '#475569', border: '#e2e8f0' };

  if (highlighted) {
    return (
      <Card
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #16324f 0%, #0e2237 100%)',
          color: '#ffffff',
          borderRadius: '14px',
          border: '1.5px solid #f69d1b',
          p: { xs: 2, sm: 2.2 },
          boxShadow: '0 4px 16px rgba(22, 50, 79, 0.24)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flex: 1,
          minWidth: 0,
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 22px rgba(22, 50, 79, 0.34)',
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.2 }}>
          <Typography sx={{ fontFamily: T.font.family, fontSize: 12.5, fontWeight: 700, color: 'rgba(255, 255, 255, 0.9)' }}>
            {title}
          </Typography>
          {badgeText && (
            <Box sx={{
              bgcolor: 'rgba(246, 157, 27, 0.24)',
              color: '#ffd580',
              border: '1px solid rgba(254, 215, 170, 0.5)',
              borderRadius: '9999px',
              px: 1.1,
              py: 0.2,
              fontSize: 11,
              fontWeight: 800,
              fontFamily: T.font.family,
              lineHeight: 1.2,
              flexShrink: 0,
            }}>
              {badgeText}
            </Box>
          )}
        </Box>

        <Typography sx={{ fontFamily: T.font.family, fontSize: { xs: 24, sm: 26, md: 28 }, fontWeight: 800, color: '#ffffff', lineHeight: 1.1, mb: 0.6 }}>
          {value}
        </Typography>

        {subtitle && (
          <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 500, color: 'rgba(255, 255, 255, 0.85)' }}>
            {subtitle}
          </Typography>
        )}
      </Card>
    );
  }

  const themeMap = {
    blue:    { borderTop: '#16324f', iconBg: '#edf4fa', iconColor: '#16324f', hover: 'rgba(22, 50, 79, 0.08)' },
    gold:    { borderTop: '#f69d1b', iconBg: '#fff8eb', iconColor: '#b45309', hover: 'rgba(246, 157, 27, 0.1)' },
    rose:    { borderTop: '#e11d48', iconBg: '#fff1f2', iconColor: '#be123c', hover: 'rgba(225, 29, 72, 0.08)' },
    slate:   { borderTop: '#475569', iconBg: '#f1f5f9', iconColor: '#475569', hover: 'rgba(71, 85, 105, 0.08)' },
    emerald: { borderTop: '#107c41', iconBg: '#eafaf1', iconColor: '#107c41', hover: 'rgba(16, 124, 65, 0.08)' },
  };
  const theme = themeMap[borderColorTheme] || themeMap.gold;

  return (
    <Card
      elevation={0}
      sx={{
        bgcolor: '#ffffff',
        borderRadius: '14px',
        border: '1px solid #e2e8f0',
        borderTop: `3px solid ${theme.borderTop}`,
        p: { xs: 2, sm: 2.2 },
        boxShadow: '0 1px 6px rgba(22, 50, 79, 0.03)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flex: 1,
        minWidth: 0,
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 8px 18px ${theme.hover}`,
          borderColor: '#cbd5e1',
          borderTopColor: theme.borderTop,
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1.2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, minWidth: 0 }}>
          {icon && (
            <Box sx={{
              width: 26,
              height: 26,
              borderRadius: '7px',
              bgcolor: theme.iconBg,
              color: theme.iconColor,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              '& svg': { fontSize: 15 },
            }}>
              {icon}
            </Box>
          )}
          <Typography sx={{ fontFamily: T.font.family, fontSize: 12.5, fontWeight: 700, color: '#475569', lineHeight: 1.2 }}>
            {title}
          </Typography>
        </Box>
        {badgeText && (
          <Box sx={{
            bgcolor: badgeConfig.bg,
            color: badgeConfig.text,
            border: `1px solid ${badgeConfig.border}`,
            borderRadius: '9999px',
            px: 1,
            py: 0.2,
            fontSize: 11,
            fontWeight: 700,
            fontFamily: T.font.family,
            lineHeight: 1.2,
            flexShrink: 0,
          }}>
            {badgeText}
          </Box>
        )}
      </Box>

      <Typography sx={{ fontFamily: T.font.family, fontSize: { xs: 24, sm: 26, md: 28 }, fontWeight: 800, color: '#16324f', lineHeight: 1.1, mb: 0.6 }}>
        {value}
      </Typography>

      {subtitle && (
        <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 500, color: '#64748b' }}>
          {subtitle}
        </Typography>
      )}
    </Card>
  );
};

// tooltip for monthly area chart
export const CustomRevenueTooltip = ({ active, payload, label, metricMode = 'percent' }) => {
  if (active && payload && payload.length) {
    const dataObj = payload[0]?.payload || {};
    const pos = Number(dataObj.Positive) || 0;
    const total = Number(dataObj.Total) || 0;
    const posPct = Number(dataObj.posPct) || 0;
    const year = dataObj.year || '2026';

    return (
      <Paper
        elevation={3}
        sx={{
          p: 1.5,
          bgcolor: '#ffffff',
          border: '1.5px solid #e2e8f0',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
          minWidth: 150,
        }}
      >
        <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 700, color: '#16324f', mb: 0.5 }}>
          {label} {year}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#107c41' }} />
          <Typography sx={{ fontFamily: T.font.family, fontSize: 13, fontWeight: 800, color: '#16324f' }}>
            {metricMode === 'percent'
              ? `Positive: ${posPct}%`
              : `Positive: ${pos} surveys`}
          </Typography>
        </Box>
        <Typography sx={{ fontFamily: T.font.family, fontSize: 11, color: '#94a3b8', mt: 0.4 }}>
          {total} total responses ({pos} pos, {dataObj.rawNegative || dataObj.Negative || 0} neg)
        </Typography>
      </Paper>
    );
  }
  return null;
};

// monthly sentiment trend chart
export const RevenueStyleSentimentChart = ({
  data = [],
  title = "Monthly Sentiment Overview",
  primaryValue = "84.2%",
  deltaText = "+5.2% vs last month",
  deltaType = "positive",
  timeframe = "1Y",
  onTimeframeChange,
  metricMode = "percent",
  onMetricModeChange,
  availableYears = [],
  selectedYear = "2026",
  onYearChange,
}) => {
  const isPositiveDelta = deltaType === 'positive';

  return (
    <Card
      elevation={0}
      sx={{
        bgcolor: '#ffffff',
        borderRadius: '16px',
        border: '1.5px solid #fed7aa',
        borderTop: '3.5px solid #f69d1b',
        p: { xs: 2, sm: 2.5 },
        boxShadow: '0 2px 10px rgba(246, 157, 27, 0.03)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          boxShadow: '0 6px 20px rgba(246, 157, 27, 0.08)',
          borderColor: '#f69d1b',
        }
      }}
    >
      {/* header container */}
      <Box sx={{
        display: 'flex',
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'space-between',
        flexDirection: { xs: 'column', sm: 'row' },
        gap: 1.5,
        mb: 2,
      }}>
        <Box>
          <Typography sx={{ fontFamily: T.font.family, fontSize: 14, fontWeight: 700, color: '#64748b' }}>
            {title}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.2, mt: 0.4, flexWrap: 'wrap' }}>
            <Typography sx={{ fontFamily: T.font.family, fontSize: { xs: 26, sm: 32 }, fontWeight: 800, color: '#16324f', lineHeight: 1.1 }}>
              {primaryValue}
            </Typography>
            {deltaText && (
              <Box sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.3,
                color: isPositiveDelta ? '#107c41' : '#e11d48',
                fontFamily: T.font.family,
                fontSize: 12.5,
                fontWeight: 700,
              }}>
                {isPositiveDelta ? '↗' : '↘'} {deltaText}
              </Box>
            )}
          </Box>
        </Box>

        {/* timeframe controls */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', alignSelf: { xs: 'stretch', sm: 'auto' }, justifyContent: { xs: 'space-between', sm: 'flex-end' } }}>
          {/* quick timeframe presets */}
          <ToggleButtonGroup
            value={timeframe}
            exclusive
            onChange={(e, newTf) => { if (newTf && onTimeframeChange) onTimeframeChange(newTf); }}
            size="small"
            sx={{
              height: 32,
              borderRadius: '9999px',
              bgcolor: '#edf2f7',
              p: 0.3,
              '& .MuiToggleButton-root': {
                fontFamily: T.font.family,
                fontSize: 11.5,
                fontWeight: 600,
                textTransform: 'none',
                px: 1.2,
                color: '#64748b',
                border: 'none',
                borderRadius: '9999px',
                '&.Mui-selected': {
                  bgcolor: '#ffffff',
                  color: '#16324f',
                  fontWeight: 800,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  '&:hover': { bgcolor: '#ffffff' }
                }
              }
            }}
          >
            <ToggleButton value="1M">1M</ToggleButton>
            <ToggleButton value="3M">3M</ToggleButton>
            <ToggleButton value="6M">6M</ToggleButton>
            <ToggleButton value="1Y">1Y</ToggleButton>
            <ToggleButton value="ALL">ALL</ToggleButton>
          </ToggleButtonGroup>

          {/* year selector */}
          {availableYears.length > 0 && onYearChange && (
            <FormControl size="small" sx={{ minWidth: 90 }}>
              <Select
                value={selectedYear}
                onChange={(e) => onYearChange(e.target.value)}
                sx={{
                  height: 32,
                  borderRadius: '9999px',
                  fontFamily: T.font.family,
                  fontWeight: 700,
                  fontSize: 11.5,
                  bgcolor: '#f8fafc',
                  color: '#334155',
                  '& fieldset': { borderColor: '#e2e8f0' }
                }}
              >
                <MenuItem value="All" sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 600 }}>All Years</MenuItem>
                {availableYears.map(yr => (
                  <MenuItem key={yr} value={yr} sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 600 }}>{yr}</MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </Box>
      </Box>

      {/* area chart */}
      <Box sx={{ width: '100%', height: 290, mt: 1 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 15, right: 15, left: -15, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueTealGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#107c41" stopOpacity={0.32} />
                <stop offset="95%" stopColor="#107c41" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="month"
              tick={{ fontFamily: T.font.family, fontSize: 11.5, fill: '#94a3b8', fontWeight: 600 }}
              axisLine={{ stroke: '#f1f5f9' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontFamily: T.font.family, fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              domain={metricMode === 'percent' ? [0, 100] : [0, 'auto']}
              tickFormatter={(v) => metricMode === 'percent' ? `${v}%` : v >= 1000 ? `${(v/1000).toFixed(1)}k` : v}
            />
            <RechartsTooltip content={<CustomRevenueTooltip metricMode={metricMode} />} />
            <Area
              type="monotone"
              dataKey={metricMode === 'percent' ? 'posPct' : 'Positive'}
              stroke="#107c41"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#revenueTealGradient)"
              activeDot={{ r: 5, fill: '#16324f', stroke: '#ffffff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Box>
    </Card>
  );
};

// interactive slice tooltip for category sentiment donut
const CategoryDonutSliceTooltip = ({ active, payload, total = 0 }) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    if (!item || item.name === 'No Data') return null;
    const val = Number(item.value) || 0;
    const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0.0';
    return (
      <Paper elevation={4} sx={{
        p: 1.2,
        px: 1.6,
        bgcolor: '#ffffff',
        border: '1px solid #cbd5e1',
        borderRadius: 2.5,
        boxShadow: '0 8px 20px rgba(22, 50, 79, 0.14)',
        minWidth: 130,
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.3 }}>
          <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: item.payload?.color || '#16324f' }} />
          <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 700, color: '#16324f' }}>
            {item.name}
          </Typography>
        </Box>
        <Typography sx={{ fontFamily: T.font.family, fontSize: 16, fontWeight: 800, color: '#16324f', lineHeight: 1.2 }}>
          {val.toLocaleString()} <Typography component="span" sx={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>({pct}%)</Typography>
        </Typography>
      </Paper>
    );
  }
  return null;
};

// category breakdown section
export const SourceSentimentBreakdownCard = ({
  totalSurveys = 0,
  positiveCount = 0,
  neutralCount = 0,
  negativeCount = 0,
  categoryBreakdown = [],
  selectedCategory = 'All Categories',
  onCategoryChange,
  categoryOptions = ['All Categories', 'Facilities', 'Staff', 'Collection'],
  onViewReportsClick,
}) => {
  const total = totalSurveys || (positiveCount + neutralCount + negativeCount);

  const posPct = total > 0 ? Math.round((positiveCount / total) * 100) : 0;
  const neuPct = total > 0 ? Math.round((neutralCount / total) * 100) : 0;
  const negPct = total > 0 ? Math.max(0, 100 - posPct - neuPct) : 0;

  // sentiment donut chart
  const donutData = total > 0 ? [
    { name: 'Positive', value: positiveCount, color: '#10b981' },
    { name: 'Neutral', value: neutralCount, color: '#94a3b8' },
    { name: 'Negative', value: negativeCount, color: '#f43f5e' },
  ].filter(d => d.value > 0) : [
    { name: 'No Data', value: 1, color: '#e2e8f0' }
  ];

  const formattedTotal = total >= 1000 ? `${(total / 1000).toFixed(1)}K` : total;

  return (
    <Card
      elevation={0}
      sx={{
        bgcolor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        p: { xs: 2, sm: 2.5 },
        boxShadow: '0 2px 10px rgba(22, 50, 79, 0.04)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        justifyContent: 'space-between',
        transition: 'box-shadow 0.2s ease-in-out',
        '&:hover': {
          boxShadow: '0 6px 20px rgba(22, 50, 79, 0.07)',
        }
      }}
    >
      {/* header and filter */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, flexWrap: 'wrap', gap: 1 }}>
        <Box>
          <Typography sx={{ fontFamily: T.font.family, fontSize: 15.5, fontWeight: 800, color: '#16324f', letterSpacing: '-0.2px' }}>
            Sentiment by Area
          </Typography>
          <Typography sx={{ fontFamily: T.font.family, fontSize: 11.5, fontWeight: 600, color: '#64748b' }}>
            {selectedCategory === 'All Categories' ? 'All Service Categories' : `${selectedCategory} Focus`}
          </Typography>
        </Box>

        {onCategoryChange && (
          <FormControl size="small" sx={{ minWidth: 132 }}>
            <Select
              aria-label="Filter sentiment breakdown by category"
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              sx={{
                height: 32,
                borderRadius: '8px',
                fontFamily: T.font.family,
                fontWeight: 700,
                fontSize: 12,
                bgcolor: '#f8fafc',
                color: '#16324f',
                '& fieldset': { borderColor: '#cbdbe9' }
              }}
            >
              {categoryOptions.map(opt => (
                <MenuItem key={opt} value={opt} sx={{ fontFamily: T.font.family, fontSize: 12.5, fontWeight: 600 }}>
                  {opt}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </Box>

      {/* donut chart */}
      <Box sx={{ width: '100%', position: 'relative', height: 190, my: 0.5, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={donutData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={54}
              outerRadius={78}
              paddingAngle={donutData.length > 1 ? 3 : 0}
              cornerRadius={donutData.length > 1 ? 4 : 0}
              startAngle={90}
              endAngle={-270}
              stroke="#ffffff"
              strokeWidth={2}
            >
              {donutData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} style={{ cursor: total > 0 ? 'pointer' : 'default' }} />
              ))}
            </Pie>
            <RechartsTooltip content={<CategoryDonutSliceTooltip total={total} />} />
          </PieChart>
        </ResponsiveContainer>

        {/* centered total */}
        <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
          <Typography sx={{ fontFamily: T.font.family, fontWeight: 900, fontSize: 22, color: '#16324f', lineHeight: 1.1 }}>
            {formattedTotal}
          </Typography>
          <Typography sx={{ fontFamily: T.font.family, fontWeight: 600, fontSize: 11.5, color: '#64748b' }}>
            {selectedCategory === 'All Categories' ? 'Responses' : selectedCategory}
          </Typography>
        </Box>
      </Box>

      {/* legend indicators */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.8, mb: 1.5, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: '#ecfdf5', border: '1px solid #a7f3d0', px: 0.9, py: 0.25, borderRadius: '9999px' }}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#10b981' }} />
          <Typography sx={{ fontFamily: T.font.family, fontSize: 11, fontWeight: 700, color: '#047857' }}>
            Pos {posPct}%
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: '#f8fafc', border: '1px solid #cbd5e1', px: 0.9, py: 0.25, borderRadius: '9999px' }}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#94a3b8' }} />
          <Typography sx={{ fontFamily: T.font.family, fontSize: 11, fontWeight: 700, color: '#475569' }}>
            Neu {neuPct}%
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: '#fff1f2', border: '1px solid #fecdd3', px: 0.9, py: 0.25, borderRadius: '9999px' }}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#f43f5e' }} />
          <Typography sx={{ fontFamily: T.font.family, fontSize: 11, fontWeight: 700, color: '#be123c' }}>
            Neg {negPct}%
          </Typography>
        </Box>
      </Box>

      {/* breakdown details */}
      <Box sx={{ width: '100%', mb: 1.8, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {selectedCategory === 'All Categories' ? (
          <>
            {/* table header */}
            <Box sx={{ display: 'grid', gridTemplateColumns: '1.4fr 0.9fr 1fr', pb: 0.8, px: 0.8, borderBottom: '1px solid #e2e8f0' }}>
              <Typography sx={{ fontFamily: T.font.family, fontSize: 11.5, fontWeight: 700, color: '#64748b' }}>
                Category
              </Typography>
              <Typography sx={{ fontFamily: T.font.family, fontSize: 11.5, fontWeight: 700, color: '#64748b', textAlign: 'center' }}>
                Avg CSAT
              </Typography>
              <Typography sx={{ fontFamily: T.font.family, fontSize: 11.5, fontWeight: 700, color: '#64748b', textAlign: 'right' }}>
                Volume
              </Typography>
            </Box>

            {/* accessible category rows */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, pt: 1 }}>
              {categoryBreakdown.map((item) => {
                const catConfig = {
                  Facilities: { icon: <ApartmentIcon sx={{ fontSize: 16 }} aria-hidden="true" />, color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe' },
                  Staff: { icon: <PeopleIcon sx={{ fontSize: 16 }} aria-hidden="true" />, color: '#c2410c', bg: '#fff7ed', border: '#fed7aa' },
                  Collection: { icon: <MenuBookIcon sx={{ fontSize: 16 }} aria-hidden="true" />, color: '#7e22ce', bg: '#faf5ff', border: '#e9d5ff' },
                }[item.name] || { icon: <AssessmentIcon sx={{ fontSize: 16 }} aria-hidden="true" />, color: '#475569', bg: '#f8fafc', border: '#cbd5e1' };

                return (
                  <ButtonBase
                    key={item.name}
                    onClick={() => onCategoryChange && onCategoryChange(item.name)}
                    sx={{
                      width: '100%',
                      display: 'grid',
                      gridTemplateColumns: '1.4fr 0.9fr 1fr',
                      alignItems: 'center',
                      py: 1,
                      px: 1,
                      borderRadius: '10px',
                      bgcolor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        bgcolor: '#edf4fa',
                        boxShadow: '0 2px 8px rgba(22, 50, 79, 0.05)',
                        borderColor: catConfig.color,
                      },
                      '&:focus-visible': {
                        outline: '2px solid #16324f',
                        outlineOffset: '2px',
                      }
                    }}
                  >
                    {/* category cell */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9, minWidth: 0 }}>
                      <Box sx={{
                        width: 28,
                        height: 28,
                        borderRadius: '8px',
                        bgcolor: catConfig.bg,
                        color: catConfig.color,
                        border: `1px solid ${catConfig.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        {catConfig.icon}
                      </Box>
                      <Typography sx={{ fontFamily: T.font.family, fontSize: 13.5, fontWeight: 800, color: '#16324f', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.name}
                      </Typography>
                    </Box>

                    {/* rating metric */}
                    <Typography sx={{
                      fontFamily: T.font.family,
                      fontSize: 13,
                      fontWeight: 700,
                      color: '#334155',
                      textAlign: 'center',
                    }}>
                      {item.metric || '0.0 ★'}
                    </Typography>

                    {/* submissions count */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                      <Box sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        bgcolor: '#ffffff',
                        color: '#334155',
                        border: '1px solid #cbd5e1',
                        borderRadius: '9999px',
                        px: 1,
                        py: 0.2,
                        fontSize: 11.5,
                        fontWeight: 700,
                        fontFamily: T.font.family,
                      }}>
                        {item.total}
                      </Box>
                    </Box>
                  </ButtonBase>
                );
              })}
            </Box>
          </>
        ) : (
          <>
            {/* category breakdown header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 0.8, px: 0.5, borderBottom: '1px solid #e2e8f0' }}>
              <Typography sx={{ fontFamily: T.font.family, fontSize: 12, fontWeight: 700, color: '#475569' }}>
                {selectedCategory} Split
              </Typography>
              <Button
                size="small"
                onClick={() => onCategoryChange && onCategoryChange('All Categories')}
                sx={{
                  fontFamily: T.font.family,
                  fontSize: 11.5,
                  fontWeight: 700,
                  textTransform: 'none',
                  p: 0,
                  minWidth: 'auto',
                  color: '#16324f',
                  '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' }
                }}
              >
                All Areas ↺
              </Button>
            </Box>

            {/* category share rows */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, pt: 1 }}>
              {/* positive share row */}
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: '1.4fr 1fr 1fr',
                alignItems: 'center',
                py: 0.9,
                px: 1.1,
                borderRadius: '10px',
                bgcolor: '#ecfdf5',
                border: '1px solid #a7f3d0',
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: '#10b981' }} />
                  <Typography sx={{ fontFamily: T.font.family, fontSize: 13, fontWeight: 800, color: '#047857' }}>
                    Positive
                  </Typography>
                </Box>
                <Typography sx={{ fontFamily: T.font.family, fontSize: 13, fontWeight: 700, color: '#047857', textAlign: 'center' }}>
                  {positiveCount}
                </Typography>
                <Typography sx={{ fontFamily: T.font.family, fontSize: 13, fontWeight: 800, color: '#047857', textAlign: 'right' }}>
                  {posPct}%
                </Typography>
              </Box>

              {/* neutral share row */}
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: '1.4fr 1fr 1fr',
                alignItems: 'center',
                py: 0.9,
                px: 1.1,
                borderRadius: '10px',
                bgcolor: '#f8fafc',
                border: '1px solid #cbd5e1',
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: '#94a3b8' }} />
                  <Typography sx={{ fontFamily: T.font.family, fontSize: 13, fontWeight: 800, color: '#475569' }}>
                    Neutral
                  </Typography>
                </Box>
                <Typography sx={{ fontFamily: T.font.family, fontSize: 13, fontWeight: 700, color: '#475569', textAlign: 'center' }}>
                  {neutralCount}
                </Typography>
                <Typography sx={{ fontFamily: T.font.family, fontSize: 13, fontWeight: 800, color: '#475569', textAlign: 'right' }}>
                  {neuPct}%
                </Typography>
              </Box>

              {/* negative share row */}
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: '1.4fr 1fr 1fr',
                alignItems: 'center',
                py: 0.9,
                px: 1.1,
                borderRadius: '10px',
                bgcolor: '#fff1f2',
                border: '1px solid #fecdd3',
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: '#f43f5e' }} />
                  <Typography sx={{ fontFamily: T.font.family, fontSize: 13, fontWeight: 800, color: '#be123c' }}>
                    Negative
                  </Typography>
                </Box>
                <Typography sx={{ fontFamily: T.font.family, fontSize: 13, fontWeight: 700, color: '#be123c', textAlign: 'center' }}>
                  {negativeCount}
                </Typography>
                <Typography sx={{ fontFamily: T.font.family, fontSize: 13, fontWeight: 800, color: '#be123c', textAlign: 'right' }}>
                  {negPct}%
                </Typography>
              </Box>
            </Box>
          </>
        )}
      </Box>

      {/* action button */}
      <Button
        variant="outlined"
        fullWidth
        onClick={onViewReportsClick}
        endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
        sx={{
          borderRadius: '10px',
          height: 40,
          fontFamily: T.font.family,
          fontSize: 13,
          fontWeight: 700,
          textTransform: 'none',
          borderColor: '#cbdbe9',
          color: '#16324f',
          bgcolor: '#f8fafc',
          '&:hover': {
            borderColor: '#16324f',
            bgcolor: '#edf4fa',
          }
        }}
      >
        Inspect Detailed Reviews
      </Button>
    </Card>
  );
};

