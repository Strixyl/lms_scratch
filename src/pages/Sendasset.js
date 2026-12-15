import React, { useState, useEffect, useMemo } from 'react';
import Header from '../Components/Header';
import TopBar from '../Components/TopBar';
import {
  Box, Paper, Typography, TextField, MenuItem, Button,
  Snackbar, Alert, Chip, Divider, InputAdornment,
  CircularProgress, Collapse,
} from '@mui/material';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  DEFAULT_EQUIPMENT_LOCATION,
  LOCATION_OPTIONS,
  SECTION_OPTIONS,
  LOW_STOCK_THRESHOLD,
} from '../constants/equipmentConstants';
import { getAssets, transferAsset } from '../api/equipmentApi';
import {
  InventoryPageShell,
  InventoryKpiStrip,
  HeroTableTitle,
  CoralSwitch,
  INVENTORY_FONT,
  INVENTORY_COLORS,
  inventoryHeroTableCardSx,
  inventoryHeroTableHeaderSx,
  inventoryFieldSx,
  inventoryReadOnlyFieldSx,
  inventoryMenuItemSx,
  inventoryPrimaryBtnSx,
  inventorySecondaryBtnSx,
  inventoryNavBtnSx,
} from '../Components/InventoryLayout';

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
  const [loading, setLoading] = useState(true);
  const [showStats, setShowStats] = useState(true);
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
      setLoading(true);
      try {
        const data = await getAssets();
        setItems(Array.isArray(data) ? data : []);

        if (preselectedProfileKey) {
          setSelectedProfileKey(preselectedProfileKey);
        }
      } catch (err) {
        setSnackbar({ open: true, message: 'Failed to load asset list.', severity: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, [loggedInUser, navigate, preselectedProfileKey]);

  const selectedProfile = useMemo(
    () => items.find((i) => i.ProfileKey === selectedProfileKey) || null,
    [items, selectedProfileKey]
  );

  const selectedSource = useMemo(
    () =>
      resolveDefaultSource(
        selectedProfile,
        selectedProfileKey === preselectedProfileKey ? preselectedSourceLocationId : ''
      ),
    [selectedProfile, selectedProfileKey, preselectedProfileKey, preselectedSourceLocationId]
  );

  const availableQuantity = Number(selectedSource?.Quantity) || 0;
  const selectedSpecs = selectedSource?.Specifications || selectedProfile?.location_balances?.[0]?.Specifications || '';
  const qtyNumber = Number(transferQty);
  const exceedsStock = Boolean(
    selectedSource &&
    transferQty !== '' &&
    !Number.isNaN(qtyNumber) &&
    qtyNumber > availableQuantity
  );
  const isOutOfStock = Boolean(selectedSource && availableQuantity <= 0);
  const isLowStock = Boolean(
    selectedSource && availableQuantity > 0 && availableQuantity <= LOW_STOCK_THRESHOLD
  );

  const kpiStats = useMemo(() => {
    const totalUnits = items.reduce((acc, i) => acc + (Number(i.TotalQuantity) || 0), 0);
    const readyCount = items.filter((i) => (Number(i.TotalQuantity) || 0) > 0).length;
    const lowStockCount = items.filter((i) => {
      const q = Number(i.TotalQuantity) || 0;
      return q <= LOW_STOCK_THRESHOLD;
    }).length;
    const destinationCount = DESTINATION_OPTIONS.filter((d) => d !== DEFAULT_EQUIPMENT_LOCATION).length;

    return [
      {
        label: 'Asset Profiles',
        value: items.length.toLocaleString(),
        subtext: 'Encoded equipment',
        badge: `${readyCount} available`,
        tone: 'indigo',
        hint: 'Distinct equipment profiles tracked in inventory',
      },
      {
        label: 'Total Stock',
        value: totalUnits.toLocaleString(),
        subtext: `From ${DEFAULT_EQUIPMENT_LOCATION}`,
        badge: 'In Stock',
        tone: 'positive',
        hint: 'Total equipment units available for transfer',
      },
      {
        label: 'Low / Out of Stock',
        value: lowStockCount.toLocaleString(),
        subtext: `Threshold ≤ ${LOW_STOCK_THRESHOLD}`,
        badge: lowStockCount > 0 ? 'Restock' : 'Healthy',
        tone: lowStockCount > 0 ? 'warning' : 'positive',
        hint: 'Equipment items needing replenishment soon',
      },
      {
        label: 'Destinations',
        value: destinationCount.toLocaleString(),
        subtext: 'Target library rooms',
        badge: 'Active',
        tone: 'neutral',
        hint: 'Available library rooms and sections for transfer',
      },
    ];
  }, [items]);

  // reset fields on profile change
  useEffect(() => {
    if (selectedProfileKey && selectedProfileKey !== preselectedProfileKey) {
      setTransferQty('');
    }
  }, [selectedProfileKey, preselectedProfileKey]);

  const handleSetMaxQuantity = () => {
    if (availableQuantity > 0) {
      setTransferQty(String(availableQuantity));
      setErrors((prev) => ({ ...prev, transferQty: '' }));
    }
  };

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
    if (selectedSource && availableQuantity <= 0) {
      errs.transferQty = 'Selected asset is currently out of stock.';
    } else if (!transferQty || Number.isNaN(qty) || qty < 1) {
      errs.transferQty = 'Quantity must be at least 1.';
    } else if (selectedSource && qty > availableQuantity) {
      errs.transferQty = `Exceeds available stock (${availableQuantity} ${availableQuantity === 1 ? 'unit' : 'units'}).`;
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

  const quantityHelperText = (() => {
    if (exceedsStock) {
      return `Exceeds available stock (${availableQuantity} ${availableQuantity === 1 ? 'unit' : 'units'})`;
    }
    if (errors.transferQty) return errors.transferQty;
    if (isOutOfStock) return 'No available stock for this asset.';
    if (selectedSource) {
      return `Available: ${availableQuantity} ${availableQuantity === 1 ? 'unit' : 'units'}`;
    }
    return '';
  })();

  const stockBadge = (() => {
    if (!selectedSource) return null;
    const unitLabel = availableQuantity === 1 ? 'unit' : 'units';
    if (isOutOfStock) {
      return (
        <Chip
          icon={<ErrorOutlineRoundedIcon sx={{ fontSize: '15px !important', color: `${INVENTORY_COLORS.dangerText} !important` }} />}
          label="Out of Stock (0 units)"
          size="small"
          sx={{
            borderRadius: '6px',
            fontFamily: INVENTORY_FONT,
            fontWeight: 600,
            fontSize: 12,
            height: 26,
            backgroundColor: INVENTORY_COLORS.dangerBg,
            color: INVENTORY_COLORS.dangerText,
          }}
        />
      );
    }
    if (isLowStock) {
      return (
        <Chip
          icon={<WarningAmberRoundedIcon sx={{ fontSize: '15px !important', color: `${INVENTORY_COLORS.warningText} !important` }} />}
          label={`Restock · Available: ${availableQuantity} ${unitLabel}`}
          size="small"
          sx={{
            borderRadius: '6px',
            fontFamily: INVENTORY_FONT,
            fontWeight: 600,
            fontSize: 12,
            height: 26,
            backgroundColor: INVENTORY_COLORS.warningBg,
            color: INVENTORY_COLORS.warningText,
          }}
        />
      );
    }
    return (
      <Chip
        icon={<CheckCircleOutlineRoundedIcon sx={{ fontSize: '15px !important', color: `${INVENTORY_COLORS.inStockText} !important` }} />}
        label={`Available: ${availableQuantity} ${unitLabel}`}
        size="small"
        sx={{
          borderRadius: '6px',
          fontFamily: INVENTORY_FONT,
          fontWeight: 600,
          fontSize: 12,
          height: 26,
          backgroundColor: INVENTORY_COLORS.inStockBg,
          color: INVENTORY_COLORS.inStockText,
        }}
      />
    );
  })();

  return (
    <Header>
      {(toggleDrawer) => (
        <>
          <TopBar title="Send Asset" onMenuClick={toggleDrawer} subtitle="LIBRARY EQUIPMENT TRANSFER" />
          <InventoryPageShell
            title="Send / Transfer Asset"
            userLabel={loggedInUser}
            actions={
              <Button
                variant="outlined"
                startIcon={<ArrowBackRoundedIcon sx={{ fontSize: 16 }} />}
                onClick={() => navigate('/equipment-encoding')}
                sx={inventoryNavBtnSx}
              >
                Back to Equipment Records
              </Button>
            }
          >
            {/* Compact Top Utility Row */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 1.5,
                mb: 2,
              }}
            >
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                <Typography
                  sx={{
                    fontFamily: INVENTORY_FONT,
                    fontSize: 13,
                    fontWeight: 500,
                    color: INVENTORY_COLORS.textSecondary,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Show Statistics
                </Typography>
                <CoralSwitch
                  checked={showStats}
                  onChange={(e) => setShowStats(e.target.checked)}
                  inputProps={{ 'aria-label': 'Show Statistics' }}
                />
              </Box>
            </Box>

            {/* Compact Supporting 4-Column KPI Strip */}
            <Collapse in={showStats}>
              <InventoryKpiStrip stats={kpiStats} />
            </Collapse>

            {/* HERO SPOTLIGHT: Transfer Asset Card */}
            <Paper elevation={0} sx={inventoryHeroTableCardSx}>
              <Box sx={inventoryHeroTableHeaderSx}>
                <HeroTableTitle
                  icon={SendOutlinedIcon}
                  title="Send / Transfer Equipment Asset"
                  subtitle={`Release library equipment from ${DEFAULT_EQUIPMENT_LOCATION} to a destination library section`}
                />
                {stockBadge}
              </Box>

              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 9 }}>
                  <CircularProgress size={34} sx={{ color: INVENTORY_COLORS.accent }} />
                </Box>
              ) : (
                <Box sx={{ p: { xs: 2, sm: 3 } }}>
                  {/* Section 1: Asset Details */}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 1,
                      mb: 1.25,
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: INVENTORY_FONT,
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: INVENTORY_COLORS.textSecondary,
                      }}
                    >
                      Asset Details
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: INVENTORY_FONT,
                        fontSize: 11.5,
                        color: INVENTORY_COLORS.textMuted,
                      }}
                    >
                      Brand and Specifications auto-fill from inventory
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: 'grid',
                      gap: 1.5,
                      gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        md: '3.6fr 2.2fr 3.2fr',
                      },
                      alignItems: 'start',
                    }}
                  >
                    <TextField
                      fullWidth
                      size="small"
                      select
                      label="Select Asset Profile *"
                      value={selectedProfileKey}
                      onChange={(e) => {
                        setSelectedProfileKey(e.target.value);
                        setTransferQty('');
                        setErrors((prev) => ({ ...prev, selectedProfileKey: '', transferQty: '' }));
                      }}
                      error={!!errors.selectedProfileKey}
                      helperText={errors.selectedProfileKey}
                      sx={inventoryFieldSx}
                      SelectProps={{
                        renderValue: (selected) => {
                          const chosen = items.find((i) => i.ProfileKey === selected);
                          if (!chosen) return '';
                          const brandTag = chosen.Brand && chosen.Brand !== 'N/A' ? ` (${chosen.Brand})` : '';
                          return `${chosen.ItemName}${brandTag}`;
                        },
                      }}
                    >
                      <MenuItem value="" disabled sx={inventoryMenuItemSx}>
                        Select an asset
                      </MenuItem>
                      {items.map((i) => {
                        const qty = Number(i.TotalQuantity) || 0;
                        const brandTag = i.Brand && i.Brand !== 'N/A' ? ` (${i.Brand})` : '';
                        const specs = i.location_balances?.[0]?.Specifications;
                        const specsTag = specs && specs !== 'N/A' && specs !== 'None' ? ` · ${specs}` : '';
                        return (
                          <MenuItem
                            key={i.ProfileKey}
                            value={i.ProfileKey}
                            sx={{
                              ...inventoryMenuItemSx,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 2,
                            }}
                          >
                            <Box
                              component="span"
                              sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                maxWidth: 360,
                              }}
                            >
                              {i.ItemName}{brandTag}
                              {specsTag && (
                                <Box
                                  component="span"
                                  sx={{ fontSize: 12, color: INVENTORY_COLORS.textSecondary }}
                                >
                                  {specsTag}
                                </Box>
                              )}
                            </Box>
                            <Box
                              component="span"
                              sx={{
                                fontSize: 12,
                                fontWeight: 600,
                                color:
                                  qty <= 0
                                    ? INVENTORY_COLORS.dangerText
                                    : qty <= LOW_STOCK_THRESHOLD
                                      ? INVENTORY_COLORS.warningText
                                      : INVENTORY_COLORS.textSecondary,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {qty} {qty === 1 ? 'unit' : 'units'}
                            </Box>
                          </MenuItem>
                        );
                      })}
                    </TextField>

                    <TextField
                      fullWidth
                      size="small"
                      label="Brand"
                      value={selectedProfile ? (selectedProfile.Brand || '—') : ''}
                      disabled
                      sx={inventoryReadOnlyFieldSx}
                    />

                    <TextField
                      fullWidth
                      size="small"
                      label="Specifications"
                      value={selectedProfile ? (selectedSpecs && selectedSpecs !== 'N/A' ? selectedSpecs : '—') : ''}
                      disabled
                      sx={inventoryReadOnlyFieldSx}
                    />
                  </Box>

                  <Divider sx={{ my: 2.25, borderColor: INVENTORY_COLORS.border }} />

                  {/* Section 2: Transfer Details */}
                  <Typography
                    sx={{
                      fontFamily: INVENTORY_FONT,
                      fontSize: 11,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: INVENTORY_COLORS.textSecondary,
                      mb: 1.25,
                    }}
                  >
                    Transfer Details
                  </Typography>

                  <Box
                    sx={{
                      display: 'grid',
                      gap: 1.5,
                      gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        md: 'repeat(3, 1fr)',
                      },
                      alignItems: 'start',
                    }}
                  >
                    <TextField
                      fullWidth
                      size="small"
                      select
                      label="Destination Location / Section *"
                      value={destinationLocation}
                      onChange={(e) => {
                        setDestinationLocation(e.target.value);
                        if (errors.destinationLocation) {
                          setErrors((prev) => ({ ...prev, destinationLocation: '' }));
                        }
                      }}
                      error={!!errors.destinationLocation}
                      helperText={errors.destinationLocation}
                      disabled={!selectedSource}
                      sx={inventoryFieldSx}
                    >
                      <MenuItem value="" disabled sx={inventoryMenuItemSx}>
                        Select destination
                      </MenuItem>
                      {DESTINATION_OPTIONS.filter(
                        (d) => d !== (selectedSource?.LocationName || DEFAULT_EQUIPMENT_LOCATION)
                      ).map((d) => (
                        <MenuItem key={d} value={d} sx={inventoryMenuItemSx}>
                          {d}
                        </MenuItem>
                      ))}
                    </TextField>

                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      label="Quantity to Transfer *"
                      value={transferQty}
                      onChange={(e) => {
                        setTransferQty(e.target.value);
                        if (errors.transferQty) {
                          setErrors((prev) => ({ ...prev, transferQty: '' }));
                        }
                      }}
                      error={Boolean(exceedsStock || errors.transferQty || isOutOfStock)}
                      helperText={quantityHelperText}
                      disabled={!selectedSource}
                      sx={inventoryFieldSx}
                      inputProps={{
                        min: 1,
                        max: availableQuantity > 0 ? availableQuantity : undefined,
                      }}
                      InputProps={{
                        endAdornment: availableQuantity > 0 && (
                          <InputAdornment position="end">
                            <Button
                              size="small"
                              onClick={handleSetMaxQuantity}
                              title={`Set to available max (${availableQuantity})`}
                              sx={{
                                fontFamily: INVENTORY_FONT,
                                fontSize: 11,
                                fontWeight: 600,
                                textTransform: 'none',
                                minWidth: 'auto',
                                px: 0.9,
                                py: 0.2,
                                borderRadius: '6px',
                                color: INVENTORY_COLORS.accent,
                                backgroundColor: INVENTORY_COLORS.accentTint,
                                '&:hover': { backgroundColor: '#FDE6DC' },
                              }}
                            >
                              Max
                            </Button>
                          </InputAdornment>
                        ),
                      }}
                    />

                    <TextField
                      fullWidth
                      size="small"
                      label="Taken By *"
                      placeholder="Full name of recipient"
                      value={takenBy}
                      onChange={(e) => {
                        setTakenBy(e.target.value);
                        if (errors.takenBy) {
                          setErrors((prev) => ({ ...prev, takenBy: '' }));
                        }
                      }}
                      error={!!errors.takenBy}
                      helperText={errors.takenBy}
                      sx={inventoryFieldSx}
                    />
                  </Box>

                  <Box sx={{ mt: 1.5 }}>
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      minRows={2}
                      label="Remarks (optional)"
                      placeholder="Add optional transfer notes or deployment details..."
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      sx={inventoryFieldSx}
                    />
                  </Box>

                  {/* Actions */}
                  <Box
                    sx={{
                      mt: 2.5,
                      pt: 2,
                      borderTop: `1px solid ${INVENTORY_COLORS.border}`,
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: 1.25,
                      flexWrap: 'wrap',
                    }}
                  >
                    <Button
                      variant="outlined"
                      onClick={resetForm}
                      sx={{ ...inventorySecondaryBtnSx, minWidth: 100 }}
                    >
                      Clear
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<SendOutlinedIcon sx={{ fontSize: 16 }} />}
                      onClick={handleConfirm}
                      disabled={submitting || exceedsStock || isOutOfStock}
                      sx={inventoryPrimaryBtnSx}
                    >
                      {submitting ? 'Transferring...' : 'Confirm Transfer'}
                    </Button>
                  </Box>
                </Box>
              )}
            </Paper>
          </InventoryPageShell>

          <Snackbar
            open={snackbar.open}
            autoHideDuration={4000}
            onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          >
            <Alert severity={snackbar.severity} sx={{ fontFamily: INVENTORY_FONT }}>
              {snackbar.message}
            </Alert>
          </Snackbar>
        </>
      )}
    </Header>
  );
};

export default SendAsset;
