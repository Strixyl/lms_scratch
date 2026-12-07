import React, { useState, useEffect, useRef } from 'react';
import Header from '../Components/Header';
import { useNavigate } from 'react-router-dom';
import {
  Box, TextField, Typography, Paper, Avatar, Chip, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, MenuItem, Select, FormControl, InputLabel,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import BadgeIcon from '@mui/icons-material/Badge';
import ScheduleIcon from '@mui/icons-material/Schedule';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ApartmentIcon from '@mui/icons-material/Apartment';
import SchoolIcon from '@mui/icons-material/School';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import PersonIcon from '@mui/icons-material/Person';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PlaceIcon from '@mui/icons-material/Place';
import axios from 'axios';
import { API_BASE_URL } from '../constants/apiConfig';
// library logo asset
import henryLuceLogo from '../assets/henryluce.png';
// footer banner asset
import footerBanner from '../assets/login-pic.png';

const sections = [
  'Entrance', 'Reference', 'Circulation', 'Theology', 'Filipiniana',
  'Serials', 'Law', 'American Corner', 'Graduate Studies', 'Cyber Library',
  'Senior High School', 'Junior High School', 'Elementary', 'Kindergarten',
];

// cpu color palette
const GOLD = '#c99a2e';
const GOLD_DARK = '#a67c1e';
const NAVY = '#0f172a';

const Login = () => {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [timeIn, setTimeIn] = useState('');
  const [timeOut, setTimeOut] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [sectionConfirmed, setSectionConfirmed] = useState(false);
  const [idInput, setIdInput] = useState('');
  const [formData, setFormData] = useState({
    name: '', idNumber: '', course: '', year: '', college: ''
  });

  const timeoutRef = useRef(null);

  const formatPHTime = (dateStr) => {
    if (!dateStr) return '';
    const [datePart, timePart] = dateStr.split(' ');
    if (!datePart || !timePart) return dateStr;
    const [year, month, day] = datePart.split('-');
    const [hour, minute, second] = timePart.split(':');
    const isoStr = `${year}-${month}-${day}T${hour}:${minute}:${second ? second.slice(0, 2) : '00'}+08:00`;
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleString('en-US', {
      timeZone: 'Asia/Manila',
      year: 'numeric', month: 'long', day: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true,
    });
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleConfirmSection = () => {
    if (selectedSection) {
      setSectionConfirmed(true);
    } else {
      setSelectedSection('Entrance');
      setSectionConfirmed(true);
    }
  };

  const handleCloseDialog = () => {
    if (!selectedSection) {
      setSelectedSection('Entrance');
    }
    setSectionConfirmed(true);
  };

  const handleBackToDashboard = () => {
    navigate('/');
  };

  const handleIdInput = async (e) => {
    const input = e.target.value;
    setIdInput(input);

    if (input.length !== 10) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setIdInput(''), 10000);
      return;
    }

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/student-lookup`, {
        idNumber: input,
        section: selectedSection || 'Entrance',
      });

      const student = response.data;

      if (student) {
        setFormData({
          idNumber: student.studIDnumber,
          name: `${student.studLname}, ${student.studFname}`,
          course: student.studCourse,
          year: student.studYear,
          college: student.studCollege,
        });

        if (student.studLogType === 'Time In') {
          setTimeIn(formatPHTime(student.timeLogged));
          setTimeOut('');
        } else if (student.studLogType === 'Time Out') {
          setTimeOut(formatPHTime(student.timeLogged));
        }

        setTimeout(() => {
          setFormData({ idNumber: '', name: '', course: '', year: '', college: '' });
          setTimeIn('');
          setTimeOut('');
        }, 5000);

        setTimeout(() => setIdInput(''), 1000);
      } else {
        alert('Student not found');
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
    }
  };

  const isScanned = !!formData.idNumber;

  // stat box rows
  const statRows = [
    [
      { label: 'Time In', value: timeIn, active: !!timeIn, icon: ScheduleIcon, color: '#16a34a', bg: '#dcfce7' },
      { label: 'Time Out', value: timeOut, active: !!timeOut, icon: ScheduleIcon, color: '#dc2626', bg: '#fee2e2' },
    ],
    [
      { label: 'College', value: formData.college, active: !!formData.college, icon: ApartmentIcon, color: '#7c3aed', bg: '#ede9fe' },
      { label: 'Course', value: formData.course, active: !!formData.course, icon: SchoolIcon, color: '#0d9488', bg: '#ccfbf1' },
    ],
    [
      { label: 'Year Level', value: formData.year, active: !!formData.year, icon: WorkspacePremiumIcon, color: '#ea580c', bg: '#ffedd5' },
      { label: 'Date', value: currentTime.toLocaleDateString('en-US', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' }), active: true, icon: CalendarMonthIcon, color: '#2563eb', bg: '#dbeafe' },
    ],
  ];

  return (
    <Header>
      {(toggleDrawer) => (
        <Box sx={{ minHeight: '100vh', bgcolor: '#f1f5f9', display: 'flex', flexDirection: 'column' }}>

          {/* section selector dialog */}
          <Dialog
            open={!sectionConfirmed}
            onClose={handleCloseDialog}
            PaperProps={{
              sx: {
                borderRadius: 3,
                p: 1,
                minWidth: { xs: 320, sm: 420 },
                position: 'relative',
              },
            }}
          >
            {/* close button */}
            <IconButton
              aria-label="close section modal"
              onClick={handleCloseDialog}
              sx={{
                position: 'absolute',
                right: 12,
                top: 12,
                color: (theme) => theme.palette.grey[500],
                '&:hover': { color: NAVY, bgcolor: '#f1f5f9' },
              }}
            >
              <CloseIcon />
            </IconButton>

            <DialogTitle sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, pr: 6 }}>
              Select Library Section
            </DialogTitle>
            <DialogContent>
              <Typography variant="body2" sx={{ color: '#64748b', mb: 2, fontFamily: 'Poppins, sans-serif' }}>
                Choose the section section for this terminal.
              </Typography>
              <FormControl fullWidth sx={{ minWidth: 280 }}>
                <InputLabel>Section</InputLabel>
                <Select
                  value={selectedSection}
                  label="Section"
                  onChange={(e) => setSelectedSection(e.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  {sections.map((section) => (
                    <MenuItem key={section} value={section}>{section}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5, flexDirection: 'column', gap: 1 }}>
              <Button
                onClick={handleConfirmSection}
                variant="contained"
                disabled={!selectedSection}
                fullWidth
                sx={{
                  borderRadius: 2,
                  py: 1.2,
                  textTransform: 'none',
                  fontWeight: 700,
                  bgcolor: GOLD_DARK,
                  '&:hover': { bgcolor: GOLD },
                }}
              >
                Confirm Section
              </Button>

              {/* back to dashboard button */}
              <Button
                onClick={handleBackToDashboard}
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                fullWidth
                sx={{
                  borderRadius: 2,
                  py: 1,
                  textTransform: 'none',
                  fontWeight: 600,
                  color: '#64748b',
                  borderColor: '#cbd5e1',
                  '&:hover': { borderColor: NAVY, color: NAVY, bgcolor: '#f8fafc' },
                }}
              >
                Back to Dashboard
              </Button>
            </DialogActions>
          </Dialog>

          {/* top bar */}
          <Box
            sx={{
              bgcolor: GOLD,
              px: { xs: 2, md: 4 },
              py: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
              boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
            }}
          >
            {/* left: menu, logo, title */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <IconButton onClick={toggleDrawer} sx={{ color: '#fff' }}>
                <MenuIcon />
              </IconButton>

              {/* library logo */}
              <Box
                component="img"
                src={henryLuceLogo}
                alt="Henry Luce III Library"
                sx={{
                  height: { xs: 40, md: 52 },
                  width: 'auto',
                  objectFit: 'contain',
                }}
              />

              <Box>
                <Typography sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: { xs: 13, md: 15 }, color: '#fff', lineHeight: 1.2 }}>
                  HENRY LUCE III LIBRARY
                </Typography>
                <Typography sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 500, fontSize: { xs: 10, md: 11 }, color: 'rgba(255,255,255,0.85)', letterSpacing: 0.5 }}>
                  LOG-IN PORTAL
                </Typography>
              </Box>
            </Box>

            {/* right: station chip and date time */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, md: 3 } }}>
              {selectedSection && (
                <Chip
                  icon={<PlaceIcon sx={{ color: `${GOLD_DARK} !important`, fontSize: 16 }} />}
                  label={`Section: ${selectedSection}`}
                  onClick={() => setSectionConfirmed(false)}
                  title="Click to change library section"
                  sx={{
                    bgcolor: '#fff',
                    color: NAVY,
                    fontFamily: 'Poppins, sans-serif',
                    fontWeight: 700,
                    fontSize: 12,
                    cursor: 'pointer',
                    '&:hover': { bgcolor: '#f8fafc' },
                    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                  }}
                />
              )}

              <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1 }}>
                <CalendarMonthIcon sx={{ color: '#fff', fontSize: 20 }} />
                <Box>
                  <Typography sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 13, color: '#fff', lineHeight: 1.1 }}>
                    {currentTime.toLocaleDateString('en-US', { timeZone: 'Asia/Manila', month: 'long', day: 'numeric', year: 'numeric' })}
                  </Typography>
                  <Typography sx={{ fontFamily: 'Poppins, sans-serif', fontSize: 11, color: 'rgba(255,255,255,0.85)' }}>
                    {currentTime.toLocaleDateString('en-US', { timeZone: 'Asia/Manila', weekday: 'long' })}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ScheduleIcon sx={{ color: '#fff', fontSize: 20 }} />
                <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 14, color: '#fff' }}>
                  {currentTime.toLocaleTimeString('en-US', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* main content */}
          <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 2, md: 3 } }}>
            <Paper
              elevation={0}
              sx={{
                width: '100%',
                maxWidth: 1500,
                borderRadius: 4,
                border: '1px solid #e2e8f0',
                bgcolor: '#fff',
                p: { xs: 3, md: 5 },
              }}
            >
              {/* title block */}
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Typography sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: { xs: 24, md: 30 }, color: NAVY, letterSpacing: 1 }}>
                  LIBRARY LOG-IN
                </Typography>
                <Typography sx={{ fontFamily: 'Poppins, sans-serif', fontSize: 14, color: '#64748b', mt: 0.5 }}>
                  Please scan your ID or enter your ID number to log in.
                </Typography>
                <Box sx={{ width: 60, height: 3, bgcolor: GOLD, borderRadius: 2, mx: 'auto', mt: 2 }} />
              </Box>

              {/* two-column layout */}
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>

                {/* patron photo */}
                <Box sx={{ width: { xs: '100%', md: 300 }, flexShrink: 0 }}>
                  <Box
                    sx={{
                      width: '100%',
                      aspectRatio: '1 / 1',
                      border: '1px solid #e2e8f0',
                      borderRadius: 3,
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: '#f8fafc',
                    }}
                  >
                    {isScanned ? (
                      <Avatar
                        src={`${API_BASE_URL}/api/photos/${formData.idNumber}`}
                        alt="Patron"
                        variant="square"
                        sx={{ width: '100%', height: '100%' }}
                      />
                    ) : (
                      <Box sx={{ textAlign: 'center', color: '#94a3b8' }}>
                        <BadgeIcon sx={{ fontSize: 48, mb: 1, opacity: 0.6 }} />
                        <Typography sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 12, letterSpacing: 1 }}>
                          AWAITING SCAN
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  <Box sx={{ textAlign: 'center', mt: 2 }}>
                    <Typography sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 16, color: NAVY, minHeight: 24 }}>
                      {formData.name || '—'}
                    </Typography>
                    <Typography sx={{ fontFamily: 'Poppins, sans-serif', fontSize: 12, color: '#94a3b8', mb: 1 }}>
                      {formData.idNumber ? `ID: ${formData.idNumber}` : 'No ID scanned'}
                    </Typography>
                    <Chip
                      icon={isScanned ? <CheckCircleIcon sx={{ fontSize: '16px !important', color: '#16a34a !important' }} /> : undefined}
                      label={isScanned ? 'ID Verified' : 'Not Scanned'}
                      size="small"
                      sx={{
                        fontFamily: 'Poppins, sans-serif',
                        fontWeight: 700,
                        fontSize: 12,
                        bgcolor: isScanned ? '#dcfce7' : '#f1f5f9',
                        color: isScanned ? '#16a34a' : '#94a3b8',
                        border: `1px solid ${isScanned ? '#86efac' : '#e2e8f0'}`,
                      }}
                    />
                  </Box>
                </Box>

                {/* id input and patron stats */}
                <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>

                  {/* id entry field */}
                  <Box sx={{ p: 2.5, borderRadius: 3, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                    <Typography sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 13, color: NAVY, mb: 1 }}>
                      Enter or Scan ID Number
                    </Typography>
                    <TextField
                      autoFocus
                      fullWidth
                      variant="outlined"
                      placeholder="Place card near scanner..."
                      value={idInput}
                      onChange={handleIdInput}
                      InputProps={{
                        startAdornment: <PersonIcon sx={{ color: '#94a3b8', mr: 1 }} />,
                        endAdornment: (
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.7,
                              background: 'linear-gradient(145deg, #16324f 0%, #0e2237 100%)',
                              color: '#ffffff',
                              px: 1.8,
                              py: 0.8,
                              borderRadius: 2,
                              fontFamily: 'Poppins, sans-serif',
                              fontWeight: 700,
                              fontSize: 12,
                              letterSpacing: '0.5px',
                              boxShadow: '0 4px 12px rgba(22, 50, 79, 0.35)',
                              border: '1px solid rgba(255, 255, 255, 0.12)',
                              userSelect: 'none',
                            }}
                          >
                            <CreditCardIcon sx={{ fontSize: 16, color: '#ffd580' }} /> SCAN
                          </Box>
                        ),
                        sx: { height: 52, borderRadius: 2.5, fontFamily: 'monospace', fontSize: '1rem', bgcolor: '#fff' },
                      }}
                    />
                  </Box>

                  {/* patron info header */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <BadgeIcon sx={{ color: GOLD_DARK, fontSize: 20 }} />
                    <Typography sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 14, color: NAVY, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      Patron Information
                    </Typography>
                  </Box>

                  {/* stat grid */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {statRows.map((row, rowIdx) => (
                      <Box key={rowIdx} sx={{ display: 'flex', gap: 1.5 }}>
                        {row.map((stat) => {
                          const Icon = stat.icon;
                          return (
                            <Box
                              key={stat.label}
                              sx={{
                                flex: '1 1 0',
                                minWidth: 0,
                                p: 1.75,
                                borderRadius: 3,
                                border: '1px solid #cbd5e1',
                                bgcolor: '#f8fafc',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.5,
                              }}
                            >
                              <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <Icon sx={{ color: stat.color, fontSize: 20 }} />
                              </Box>
                              <Box sx={{ minWidth: 0 }}>
                                <Typography sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: '0.65rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                  {stat.label}
                                </Typography>
                                <Typography
                                  sx={{
                                    fontFamily: 'Poppins, sans-serif',
                                    fontWeight: 700,
                                    fontSize: '0.85rem',
                                    color: stat.active ? NAVY : '#94a3b8',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {stat.value || '—'}
                                </Typography>
                              </Box>
                            </Box>
                          );
                        })}
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Box>
            </Paper>
          </Box>
          <Box
            component="footer"
            sx={{
              width: '100%',
              mt: 'auto',
              flexShrink: 0,
              display: 'block',
              lineHeight: 0
            }}
          >
            <img
              src={footerBanner}
              alt="Bahandian Banner"
              style={{
                width: '100%',
                height: 'auto', // keep image ratio
                display: 'block'
              }}
            />
          </Box>
        </Box>
      )}
    </Header>
  );
};

export default Login;