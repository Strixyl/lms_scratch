import React, { useState, useEffect } from 'react';
import Header from '../Components/Header';
import TopBar from '../Components/TopBar';
import {
  Box, Paper, Typography, Grid, TextField, MenuItem, Button,
  Snackbar, Alert, Chip,
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';

import { DEFAULT_EQUIPMENT_LOCATION, THEME, LOCATION_OPTIONS, SECTION_OPTIONS } from '../constants/equipmentConstants';
import { getAssets, transferAsset } from '../api/equipmentApi';

const font = THEME.font;

// deduplicate destination options
const DESTINATION_OPTIONS = Array.from(new Set([...LOCATION_OPTIONS, ...SECTION_OPTIONS])).sort();

const resolveDefaultSource = (profile, preferredId = '') => {
  const balances = profile?.Locations || profile?.location_balances || [];
  if (preferredId) {
    const matched = balances.find((l) => String(l.Id) === String(preferredId));
    if (matched) return matched;
  }
  return (
    balances.find(
      (l) => (l.LocationName || '').trim().toLowerCase() === DEFAULT_EQUIPMENT_LOCATION.toLowerCase()
    ) ||
    balances.find((l) => Number(l.Quantity) > 0) ||
    balances[0] ||
    null
  );
};

const SendAsset = () => {
  const navigate = useNavigate();
  const routerLocation = useLocation();
  const loggedInUser = localStorage.getItem('equipmentUser') || '';

  const [items, setItems] = useState([]);
  const [selectedProfileKey, setSelectedProfileKey] = useState('');
  const [destinationLocation, setDestinationLocation] = useState('');
  const [transferQty, setTransferQty] = useState('');
  const [takenBy, setTakenBy] = useState('');
  const [remarks, setRemarks] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // route params from records
  const { preselectedProfileKey, preselectedSourceLocationId } = routerLocation.state || {};

  useEffect(() => {
    if (!loggedInUser) {
      navigate('/equipment-encoding');
      return;
    }
    const fetchItems = async () => {
      try {
        const data = await getAssets();
        setItems(data);

        if (preselectedProfileKey) {
          setSelectedProfileKey(preselectedProfileKey);
        }
      } catch (err) {
        setSnackbar({ open: true, message: 'Failed to load asset list.', severity: 'error' });
      }
    };
    fetchItems();
  }, [loggedInUser, navigate, preselectedProfileKey]);

  const selectedProfile = items.find((i) => i.ProfileKey === selectedProfileKey);
  const selectedSource = resolveDefaultSource(
    selectedProfile,
    selectedProfileKey === preselectedProfileKey ? preselectedSourceLocationId : ''
  );

  // reset fields on profile change
  useEffect(() => {
    if (selectedProfileKey && selectedProfileKey !== preselectedProfileKey) {
      setTransferQty('');
    }
  }, [selectedProfileKey, preselectedProfileKey]);

  const validate = () => {
    const errs = {};
    if (!selectedProfileKey) {
      errs.selectedProfileKey = 'Please select an asset.';
    } else if (!selectedSource) {
      errs.selectedProfileKey = 'No available stock record found for this asset.';
    }
    if (!destinationLocation) errs.destinationLocation = 'Please select a destination.';
    if (!takenBy.trim()) errs.takenBy = 'Please enter who is taking the item.';

    if (selectedSource && destinationLocation === selectedSource.LocationName) {
      errs.destinationLocation = 'Destination cannot be the same as the source location.';
    }

    const qty = Number(transferQty);
    if (!transferQty || Number.isNaN(qty) || qty < 1) {
      errs.transferQty = 'Quantity must be at least 1.';
    } else if (selectedSource && qty > Number(selectedSource.Quantity)) {
      errs.transferQty = `Insufficient stock available. Available: ${selectedSource.Quantity}.`;
    }
    return errs;
  };

  const resetForm = () => {
    setSelectedProfileKey('');
    setDestinationLocation('');
    setTransferQty('');
    setTakenBy('');
    setRemarks('');
    setErrors({});
  };

  const handleConfirm = async () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const qty = Number(transferQty);
      await transferAsset(Number(selectedSource.Id), {
        destinationLocation: destinationLocation.trim(),
        quantity: qty,
        user: loggedInUser,
        takenBy: takenBy.trim(),
      });

      setSnackbar({
        open: true,
        message: `Transferred ${qty} unit(s) of "${selectedProfile.ItemName}" to ${destinationLocation}.`,
        severity: 'success',
      });

      setTimeout(() => {
        navigate('/equipment-encoding');
      }, 1500);
    } catch (err) {
      const apiMessage = err?.response?.data?.message;
      setSnackbar({ open: true, message: apiMessage || 'Failed to transfer asset.', severity: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Header>
        {(toggleDrawer) => (
          <>
            <TopBar title="Send / Transfer Asset" onMenuClick={toggleDrawer} subtitle="LIBRARY EQUIPMENT ENCODING" />
            <Box sx={{ px: 3, pt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography sx={{ fontFamily: font, fontSize: 14, color: '#555' }}>
                Logged in as <strong>{loggedInUser}</strong>
              </Typography>
              <Button
                variant="outlined" size="small"
                onClick={() => navigate('/equipment-encoding')}
                sx={{ fontFamily: font, textTransform: 'none', borderColor: THEME.navy, color: THEME.navy }}
              >
                Back to Equipment Records
              </Button>
            </Box>
          </>
        )}
      </Header>

      <Box sx={{ p: 3, maxWidth: 760, margin: '0 auto' }}>
        <Typography sx={{ fontFamily: font, fontWeight: 700, fontSize: 20, mb: 3, color: THEME.navy }}>
          Send / Transfer Asset Location
        </Typography>

        <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0', borderRadius: 3 }}>
          <Grid container spacing={2}>
            {/* asset profile */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth select label="Select Asset Profile *" value={selectedProfileKey}
                onChange={(e) => {
                  setSelectedProfileKey(e.target.value);
                  setTransferQty('');
                  setErrors((prev) => ({ ...prev, selectedProfileKey: '' }));
                }}
                error={!!errors.selectedProfileKey} helperText={errors.selectedProfileKey}
              >
                <MenuItem value="" disabled sx={{ fontFamily: font }}>Select an asset</MenuItem>
                {items.map((i) => {
                  const specs = i.location_balances[0]?.Specifications;
                  const hasSpecs = specs && specs !== 'N/A' && specs !== 'None';
                  return (
                    <MenuItem key={i.ProfileKey} value={i.ProfileKey} sx={{ fontFamily: font }}>
                      {i.ItemName} {i.Brand && i.Brand !== 'N/A' ? `(${i.Brand})` : ''} {hasSpecs ? `[Specs: ${specs}]` : ''} — Total Stock: {i.TotalQuantity}
                    </MenuItem>
                  );
                })}
              </TextField>
            </Grid>

            {/* destination */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth select label="Destination Location / Section *" value={destinationLocation}
                onChange={(e) => setDestinationLocation(e.target.value)}
                error={!!errors.destinationLocation} helperText={errors.destinationLocation}
                disabled={!selectedSource}
              >
                <MenuItem value="" disabled sx={{ fontFamily: font }}>Select destination</MenuItem>
                {DESTINATION_OPTIONS.filter((d) => d !== (selectedSource?.LocationName || DEFAULT_EQUIPMENT_LOCATION)).map((d) => (
                  <MenuItem key={d} value={d} sx={{ fontFamily: font }}>{d}</MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* current stock chip */}
            {selectedSource && (
              <Grid size={{ xs: 12 }}>
                <Chip
                  label={`Current Stock: ${selectedSource.Quantity} unit(s)`}
                  sx={{ fontFamily: font, fontWeight: 600, backgroundColor: '#eef0ff', color: THEME.navy }}
                />
              </Grid>
            )}

            {/* transfer quantity */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth type="number" label="Quantity to Transfer *" value={transferQty}
                onChange={(e) => setTransferQty(e.target.value)}
                error={!!errors.transferQty} helperText={errors.transferQty}
                disabled={!selectedSource}
                inputProps={{ min: 1, max: selectedSource?.Quantity }}
              />
            </Grid>

            {/* recipient */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth label="Taken By *" placeholder="Name of person taking the item"
                value={takenBy} onChange={(e) => setTakenBy(e.target.value)}
                error={!!errors.takenBy} helperText={errors.takenBy}
                inputProps={{ style: { fontFamily: font } }}
              />
            </Grid>

            {/* remarks */}
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth multiline minRows={2} label="Remarks (optional)" value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                inputProps={{ style: { fontFamily: font } }}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={resetForm} sx={{ fontFamily: font, textTransform: 'none', px: 4 }}>
              Clear
            </Button>
            <Button
              variant="contained" onClick={handleConfirm} disabled={submitting}
              sx={{ backgroundColor: THEME.navy, fontFamily: font, textTransform: 'none', px: 4 }}
            >
              Confirm Transfer
            </Button>
          </Box>
        </Paper>
      </Box>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar((p) => ({ ...p, open: false }))} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} sx={{ fontFamily: font }}>{snackbar.message}</Alert>
      </Snackbar>
    </>
  );
};

export default SendAsset;