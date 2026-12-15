import React, { useState, useEffect, useMemo } from 'react';
import Header from '../Components/Header';
import TopBar from '../Components/TopBar';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button,
  Typography, Box, MenuItem, Snackbar, Alert,
  Accordion, AccordionSummary, AccordionDetails, Paper, Chip,
  InputAdornment, IconButton, CircularProgress, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Collapse,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import AddIcon from '@mui/icons-material/Add';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CloseIcon from '@mui/icons-material/Close';
import LogoutIcon from '@mui/icons-material/Logout';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { useNavigate } from 'react-router-dom';
import { DEFAULT_SUPPLIES_LOCATION, LOW_STOCK_THRESHOLD, getStockStatus } from '../constants/equipmentConstants';
import {
  getSupplies, createSupply, updateSupply, deleteSupply, addStock,
  getBrands, createBrand, getSuppliesItemNames,
} from '../api/suppliesApi';
import {
  InventoryPageShell,
  InventoryKpiStrip,
  HeroTableTitle,
  CoralSwitch,
  INVENTORY_FONT,
  INVENTORY_MONO_FONT,
  INVENTORY_COLORS,
  inventoryCardSx,
  inventoryCardHeaderSx,
  inventoryHeroTableCardSx,
  inventoryHeroTableHeaderSx,
  inventoryFieldSx,
  inventoryMenuItemSx,
  inventoryPrimaryBtnSx,
  inventorySecondaryBtnSx,
  inventoryNavBtnSx,
  inventoryLogoutBtnSx,
  inventoryTableHeadRowSx,
  inventoryTableRowSx,
  formatUnitShort,
} from '../Components/InventoryLayout';

const UNIT_OPTIONS = ['Pieces', 'Boxes', 'Reams', 'Packs'];
const emptySupplyForm = {
  itemName: '',
  itemNameOption: '',
  brand: '',
  brandOption: '',
  quantity: '',
  location: DEFAULT_SUPPLIES_LOCATION,
  unit: 'Pieces',
  specifications: '',
};
const NEW_BRAND_VALUE = 'new';
const NEW_ITEM_VALUE = 'NEW_ITEM';

const SuppliesEncode = () => {
  const navigate = useNavigate();
  const [showLoginModal, setShowLoginModal] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggedInUser, setLoggedInUser] = useState('');

  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [itemNames, setItemNames] = useState([]);
  const [brands, setBrands] = useState([]);
  const [recordSearch, setRecordSearch] = useState('');
  const [showStats, setShowStats] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [formData, setFormData] = useState(emptySupplyForm);
  const [formErrors, setFormErrors] = useState({});
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [restockDialogOpen, setRestockDialogOpen] = useState(false);
  const [restockTarget, setRestockTarget] = useState(null);
  const [restockAmount, setRestockAmount] = useState('');
  const [restockError, setRestockError] = useState('');
  const [restocking, setRestocking] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editForm, setEditForm] = useState(emptySupplyForm);
  const [editErrors, setEditErrors] = useState({});

  useEffect(() => {
    const savedUser = localStorage.getItem('suppliesUser');
    if (savedUser) {
      setLoggedInUser(savedUser);
      setUsername(savedUser);
      setShowLoginModal(false);
    }
  }, []);

  useEffect(() => {
    if (!showLoginModal) {
      fetchItems();
      fetchBrands();
      fetchItemNames();
    }
  }, [showLoginModal]);

  const fetchItems = async () => {
    setLoadingItems(true);
    try {
      const data = await getSupplies();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to load.', severity: 'error' });
    } finally {
      setLoadingItems(false);
    }
  };

  const fetchBrands = async () => {
    try {
      const data = await getBrands();
      setBrands((Array.isArray(data) ? data : []).map((b, idx) => ({ brand_id: String(idx), brand_name: b })));
    } catch (err) {
      console.error(err);
    }
  };

  const fetchItemNames = async () => {
    try {
      const data = await getSuppliesItemNames();
      setItemNames(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (username === 'office' && password === '!HLL2025*') {
      localStorage.setItem('suppliesUser', username);
      setLoggedInUser(username);
      setShowLoginModal(false);
      setLoginError('');
    } else {
      setLoginError('Invalid credentials.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('suppliesUser');
    setLoggedInUser('');
    setShowLoginModal(true);
    setUsername('');
    setPassword('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleBrandSelect = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({
      ...prev,
      brandOption: value,
      brand: value === NEW_BRAND_VALUE ? '' : value,
    }));
    if (formErrors.brand) setFormErrors((prev) => ({ ...prev, brand: '' }));
  };

  const handleItemNameSelect = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({
      ...prev,
      itemNameOption: value,
      itemName: value === NEW_ITEM_VALUE ? '' : value,
    }));
    if (formErrors.itemName) setFormErrors((prev) => ({ ...prev, itemName: '' }));
  };

  const handleEditItemNameSelect = (e) => {
    const value = e.target.value;
    setEditForm((prev) => ({
      ...prev,
      itemNameOption: value,
      itemName: value === NEW_ITEM_VALUE ? '' : value,
    }));
    if (editErrors.itemName) setEditErrors((prev) => ({ ...prev, itemName: '' }));
  };

  const handleEditBrandSelect = (e) => {
    const value = e.target.value;
    setEditForm((prev) => ({
      ...prev,
      brandOption: value,
      brand: value === NEW_BRAND_VALUE ? '' : value,
    }));
    if (editErrors.brand) setEditErrors((prev) => ({ ...prev, brand: '' }));
  };

  const validateAssetForm = (data) => {
    const errors = {};
    if (itemNames.length > 0 && !data.itemNameOption) errors.itemName = 'Please select an item name.';
    if (itemNames.length > 0 && data.itemNameOption === NEW_ITEM_VALUE && !data.itemName.trim()) {
      errors.itemName = 'Please enter the item name.';
    }
    if (itemNames.length === 0 && !data.itemName.trim()) errors.itemName = 'Item name is required.';
    if (brands.length > 0 && !data.brandOption) errors.brand = 'Please select a brand.';
    if (brands.length > 0 && data.brandOption === NEW_BRAND_VALUE && !data.brand.trim()) {
      errors.brand = 'Please enter the new brand name.';
    }
    if (brands.length === 0 && !data.brand.trim()) errors.brand = 'Brand name is required.';
    if (!data.specifications || !data.specifications.trim() || data.specifications.trim().toUpperCase() === 'N/A') {
      errors.specifications = 'Specifications are required.';
    }
    const qty = Number(data.quantity);
    if (data.quantity === '' || Number.isNaN(qty) || qty < 1) {
      errors.quantity = 'Quantity must be at least 1.';
    }
    return errors;
  };

  const handleSubmit = async () => {
    const errors = validateAssetForm(formData);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;
    try {
      const brandName = formData.brand.trim();
      if (brandName && !brands.some((b) => b.brand_name.toLowerCase() === brandName.toLowerCase())) {
        await createBrand(brandName);
      }

      await createSupply({
        itemName: formData.itemName.trim(),
        brand: brandName,
        quantity: Number(formData.quantity),
        status: getStockStatus(Number(formData.quantity)),
        location: DEFAULT_SUPPLIES_LOCATION,
        specifications: formData.specifications.trim() || 'N/A',
        unit: formData.unit,
        user: loggedInUser,
      });
      setSnackbar({ open: true, message: 'Supply saved successfully!', severity: 'success' });
      setFormData(emptySupplyForm);
      setFormErrors({});
      fetchItems();
      fetchBrands();
      fetchItemNames();
    } catch (err) {
      const apiMessage = err?.response?.data?.message || 'Failed to save supply.';
      setSnackbar({ open: true, message: apiMessage, severity: 'error' });
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
    if (editErrors[name]) setEditErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleOpenEdit = (item) => {
    setSelectedItem(item);
    const existingBrand = brands.some((b) => b.brand_name.toLowerCase() === (item.Brand || '').toLowerCase());
    const existingItemName = itemNames.some((n) => n.toLowerCase() === (item.ItemName || '').toLowerCase());
    setEditForm({
      itemName: item.ItemName || '',
      itemNameOption: existingItemName ? item.ItemName : NEW_ITEM_VALUE,
      brand: item.Brand || '',
      brandOption: existingBrand ? item.Brand : NEW_BRAND_VALUE,
      quantity: item.Quantity ?? '',
      location: item.Location || DEFAULT_SUPPLIES_LOCATION,
      unit: item.Unit || 'Pieces',
      specifications: item.Specifications === 'N/A' ? '' : item.Specifications || '',
    });
    setEditErrors({});
    setEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    const errors = validateAssetForm(editForm);
    setEditErrors(errors);
    if (Object.keys(errors).length > 0) {
      setSnackbar({ open: true, message: 'Please fix the highlighted fields.', severity: 'error' });
      return;
    }
    try {
      await updateSupply(selectedItem.Id, {
        itemName: editForm.itemName.trim(),
        brand: editForm.brand.trim(),
        quantity: Number(editForm.quantity),
        status: getStockStatus(Number(editForm.quantity)),
        location: editForm.location || DEFAULT_SUPPLIES_LOCATION,
        specifications: editForm.specifications.trim() || 'N/A',
        unit: editForm.unit,
        user: loggedInUser,
      });
      setSnackbar({ open: true, message: 'Supply updated successfully!', severity: 'success' });
      setEditDialogOpen(false);
      fetchItems();
      fetchBrands();
      fetchItemNames();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Failed to update.',
        severity: 'error',
      });
    }
  };

  const handleOpenDelete = (item) => {
    setSelectedItem(item);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    try {
      await deleteSupply(selectedItem.Id);
      setSnackbar({ open: true, message: 'Supply deleted successfully!', severity: 'success' });
      setDeleteDialogOpen(false);
      fetchItems();
      fetchItemNames();
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to delete.', severity: 'error' });
    }
  };

  const handleOpenRestock = (item) => {
    setRestockTarget(item);
    setRestockAmount('');
    setRestockError('');
    setRestockDialogOpen(true);
  };

  const handleConfirmRestock = async () => {
    if (!restockTarget) return;
    const qty = Number(restockAmount);
    if (!restockAmount || Number.isNaN(qty) || !Number.isInteger(qty) || qty < 1) {
      setRestockError('Please enter a whole number of at least 1.');
      return;
    }
    setRestocking(true);
    try {
      const res = await addStock(restockTarget.Id, qty, loggedInUser);
      const unitShort = formatUnitShort(restockTarget.Unit || 'Pieces', res?.newQuantity ?? qty);
      const addedUnitShort = formatUnitShort(restockTarget.Unit || 'Pieces', qty);
      setSnackbar({
        open: true,
        message: `Restocked ${restockTarget.ItemName} (+${qty} ${addedUnitShort}). New stock: ${res?.newQuantity ?? (Number(restockTarget.Quantity || 0) + qty)} ${unitShort}.`,
        severity: 'success',
      });
      setRestockDialogOpen(false);
      fetchItems();
    } catch (err) {
      setRestockError(err?.response?.data?.message || 'Failed to restock supply.');
    } finally {
      setRestocking(false);
    }
  };

  // Group supply records by ItemName so collapsed accordion headers summarize variants & stock cleanly
  const groupedItems = useMemo(() => {
    const groupsMap = new Map();
    items.forEach((item) => {
      const displayName = (item.ItemName || 'Unnamed Item').trim();
      const key = displayName.toLowerCase();
      if (!groupsMap.has(key)) {
        groupsMap.set(key, {
          key,
          itemName: displayName,
          variants: [],
          totalQuantity: 0,
          units: new Set(),
        });
      }
      const group = groupsMap.get(key);
      const qty = Number(item.TotalQuantity ?? item.Quantity ?? 0) || 0;
      group.variants.push(item);
      group.totalQuantity += qty;
      if (item.Unit) group.units.add(item.Unit.trim());
    });

    return Array.from(groupsMap.values())
      .map((g) => {
        const distinctUnits = Array.from(g.units);
        const unitLabel =
          distinctUnits.length === 1
            ? formatUnitShort(distinctUnits[0], g.totalQuantity)
            : g.totalQuantity === 1
              ? 'unit'
              : 'units';
        const isOutOfStock = g.totalQuantity <= 0;
        const hasLowStock =
          !isOutOfStock &&
          (g.totalQuantity <= LOW_STOCK_THRESHOLD ||
            g.variants.some((v) => (Number(v.TotalQuantity ?? v.Quantity ?? 0) || 0) <= LOW_STOCK_THRESHOLD));
        return {
          ...g,
          variantCount: g.variants.length,
          unitLabel,
          isOutOfStock,
          hasLowStock,
        };
      })
      .sort((a, b) => a.itemName.localeCompare(b.itemName));
  }, [items]);

  const kpiStats = useMemo(() => {
    const totalUnits = items.reduce((acc, i) => acc + (Number(i.TotalQuantity ?? i.Quantity ?? 0) || 0), 0);
    const lowCount = items.filter((i) => {
      const q = Number(i.TotalQuantity ?? i.Quantity ?? 0) || 0;
      return q > 0 && q <= LOW_STOCK_THRESHOLD;
    }).length;
    const outCount = items.filter((i) => (Number(i.TotalQuantity ?? i.Quantity ?? 0) || 0) <= 0).length;

    return [
      {
        label: 'Supply Items',
        value: groupedItems.length.toLocaleString(),
        subtext: 'Grouped catalog',
        badge: `${items.length} ${items.length === 1 ? 'variant' : 'variants'}`,
        tone: 'indigo',
        hint: 'Unique item categories encoded in inventory',
      },
      {
        label: 'Total Stock',
        value: totalUnits.toLocaleString(),
        subtext: 'Combined count',
        badge: 'In Stock',
        tone: 'positive',
        hint: 'Total quantity across all encoded supply variants',
      },
      {
        label: 'Low Stock Variants',
        value: lowCount.toLocaleString(),
        subtext: `1 to ${LOW_STOCK_THRESHOLD} left`,
        badge: lowCount > 0 ? 'Restock' : 'All healthy',
        tone: lowCount > 0 ? 'warning' : 'positive',
        hint: 'Variants approaching zero stock',
      },
      {
        label: 'Out of Stock',
        value: outCount.toLocaleString(),
        subtext: 'Zero remaining',
        badge: outCount > 0 ? 'Out of Stock' : 'None',
        tone: outCount > 0 ? 'danger' : 'positive',
        hint: 'Variants currently depleted',
      },
    ];
  }, [groupedItems, items]);

  const filteredGroups = useMemo(() => {
    const q = recordSearch.trim().toLowerCase();
    if (!q) return groupedItems;
    return groupedItems.filter((group) => {
      if (group.itemName.toLowerCase().includes(q)) return true;
      return group.variants.some(
        (v) =>
          (v.Brand || '').toLowerCase().includes(q) ||
          (v.ItemCode || '').toLowerCase().includes(q) ||
          (v.Specifications || '').toLowerCase().includes(q) ||
          (v.Unit || '').toLowerCase().includes(q)
      );
    });
  }, [groupedItems, recordSearch]);

  const renderFormFields = (data, handler, itemNameSelectHandler, brandSelectHandler, errors = {}) => (
    <Box
      sx={{
        display: 'grid',
        gap: 1.5,
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
        alignItems: 'start',
      }}
    >
      {/* Row 1, Col 1: Item Name * */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        {itemNames.length > 0 && (
          <TextField
            fullWidth
            size="small"
            select
            label="Item Name *"
            name="itemNameOption"
            value={data.itemNameOption || ''}
            onChange={itemNameSelectHandler}
            error={!!errors.itemName && !data.itemNameOption}
            helperText={!data.itemNameOption ? errors.itemName : ''}
            sx={inventoryFieldSx}
          >
            <MenuItem value="" disabled sx={inventoryMenuItemSx}>
              Select Item Name
            </MenuItem>
            {itemNames.map((name) => (
              <MenuItem key={name} value={name} sx={inventoryMenuItemSx}>
                {name}
              </MenuItem>
            ))}
            <MenuItem value={NEW_ITEM_VALUE} sx={{ ...inventoryMenuItemSx, fontStyle: 'italic' }}>
              Others (Input Manually)
            </MenuItem>
          </TextField>
        )}
        {(itemNames.length === 0 || data.itemNameOption === NEW_ITEM_VALUE) && (
          <TextField
            fullWidth
            size="small"
            label={itemNames.length === 0 ? 'Item Name *' : 'Enter New Item Name *'}
            name="itemName"
            value={data.itemName}
            onChange={handler}
            error={!!errors.itemName}
            helperText={errors.itemName}
            sx={inventoryFieldSx}
          />
        )}
      </Box>

      {/* Row 1, Col 2: Brand * */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        {brands.length > 0 && (
          <TextField
            fullWidth
            size="small"
            select
            label="Brand *"
            name="brandOption"
            value={data.brandOption}
            onChange={brandSelectHandler}
            error={!!errors.brand && !data.brandOption}
            helperText={!data.brandOption ? errors.brand : ''}
            sx={inventoryFieldSx}
          >
            <MenuItem value="" disabled sx={inventoryMenuItemSx}>
              Select Brand
            </MenuItem>
            {brands.map((b) => (
              <MenuItem key={b.brand_id} value={b.brand_name} sx={inventoryMenuItemSx}>
                {b.brand_name}
              </MenuItem>
            ))}
            <MenuItem value={NEW_BRAND_VALUE} sx={{ ...inventoryMenuItemSx, fontStyle: 'italic' }}>
              Others (Input Manually)
            </MenuItem>
          </TextField>
        )}
        {(brands.length === 0 || data.brandOption === NEW_BRAND_VALUE) && (
          <TextField
            fullWidth
            size="small"
            label={brands.length === 0 ? 'Brand Name *' : 'Enter New Brand *'}
            name="brand"
            value={data.brand}
            onChange={handler}
            error={!!errors.brand}
            helperText={errors.brand}
            sx={inventoryFieldSx}
          />
        )}
      </Box>

      {/* Row 1, Col 3: Unit * */}
      <TextField
        fullWidth
        size="small"
        select
        label="Unit *"
        name="unit"
        value={data.unit}
        onChange={handler}
        sx={inventoryFieldSx}
      >
        {UNIT_OPTIONS.map((u) => (
          <MenuItem key={u} value={u} sx={inventoryMenuItemSx}>
            {u}
          </MenuItem>
        ))}
      </TextField>

      {/* Row 2, Col 1: Quantity * */}
      <TextField
        fullWidth
        size="small"
        label="Quantity *"
        name="quantity"
        value={data.quantity}
        onChange={handler}
        type="number"
        error={!!errors.quantity}
        helperText={errors.quantity}
        inputProps={{ min: 1 }}
        sx={inventoryFieldSx}
      />

      {/* Row 2, Col 2: Location (fixed to Library Office, no selection) */}
      <TextField
        fullWidth
        size="small"
        label="Location"
        name="location"
        value={data.location || DEFAULT_SUPPLIES_LOCATION}
        InputProps={{ readOnly: true }}
        disabled
        sx={{
          ...inventoryFieldSx,
          '& .MuiOutlinedInput-root.Mui-disabled': {
            backgroundColor: INVENTORY_COLORS.surfaceMuted,
          },
          '& .MuiInputBase-input.Mui-disabled': {
            WebkitTextFillColor: INVENTORY_COLORS.textStrong,
            fontWeight: 500,
          },
        }}
      />

      {/* Row 2, Col 3: Specifications * */}
      <TextField
        fullWidth
        size="small"
        label="Specifications *"
        name="specifications"
        value={data.specifications}
        onChange={handler}
        error={!!errors.specifications}
        helperText={errors.specifications}
        placeholder="e.g., Size: A4, 80gsm"
        sx={inventoryFieldSx}
      />
    </Box>
  );

  return (
    <>
      <Header>
        {(toggleDrawer) => (
          <>
            <TopBar title="Supplies Encoding" onMenuClick={toggleDrawer} subtitle="OFFICE SUPPLIES ENCODING" />
            <InventoryPageShell
              title="Office Supplies Encoding"
              userLabel={!showLoginModal ? loggedInUser : ''}
              onLogout={!showLoginModal ? handleLogout : undefined}
              hideCanvas={showLoginModal}
              actions={
                !showLoginModal && (
                  <>
                    <Button
                      variant="outlined"
                      startIcon={<LocalShippingOutlinedIcon sx={{ fontSize: 16 }} />}
                      onClick={() => navigate('/supplies')}
                      sx={{ ...inventoryNavBtnSx, display: { xs: 'inline-flex', lg: 'none' } }}
                    >
                      Supplies Inventory
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<LogoutIcon sx={{ fontSize: 16 }} />}
                      onClick={handleLogout}
                      sx={inventoryLogoutBtnSx}
                    >
                      Logout
                    </Button>
                  </>
                )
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

                <Button
                  variant={showForm ? 'outlined' : 'contained'}
                  startIcon={showForm ? <CloseIcon sx={{ fontSize: 16 }} /> : <AddIcon sx={{ fontSize: 17 }} />}
                  onClick={() => setShowForm((prev) => !prev)}
                  sx={showForm ? inventorySecondaryBtnSx : inventoryPrimaryBtnSx}
                >
                  {showForm ? 'Close Form' : 'Encode New Supply'}
                </Button>
              </Box>

              {/* Compact Supporting 4-Column KPI Strip */}
              <Collapse in={showStats}>
                <InventoryKpiStrip stats={kpiStats} />
              </Collapse>

              {/* On-Demand Encoding Form (Collapsed by Default so Encoded Records Lead) */}
              <Collapse in={showForm} unmountOnExit>
                <Paper elevation={0} sx={{ ...inventoryCardSx, mb: 2.75 }}>
                  <Box sx={inventoryCardHeaderSx}>
                    <Box>
                      <Typography
                        sx={{
                          fontFamily: INVENTORY_FONT,
                          fontWeight: 600,
                          fontSize: 14.5,
                          color: INVENTORY_COLORS.textStrong,
                        }}
                      >
                        Encode New Supply Item
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: INVENTORY_FONT,
                          fontSize: 12,
                          color: INVENTORY_COLORS.textSecondary,
                          mt: 0.1,
                        }}
                      >
                        Register a new office supply item from {DEFAULT_SUPPLIES_LOCATION} or add a variant with brand and specifications.
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      aria-label="Close encode form"
                      onClick={() => setShowForm(false)}
                      sx={{ color: INVENTORY_COLORS.textSecondary }}
                    >
                      <CloseIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Box>

                  <Box sx={{ p: { xs: 2, sm: 2.25 } }}>
                    {renderFormFields(
                      formData,
                      handleChange,
                      handleItemNameSelect,
                      handleBrandSelect,
                      formErrors
                    )}
                    <Box
                      sx={{
                        mt: 2.25,
                        pt: 1.75,
                        borderTop: `1px solid ${INVENTORY_COLORS.border}`,
                        display: 'flex',
                        gap: 1.25,
                        justifyContent: 'flex-end',
                        flexWrap: 'wrap',
                      }}
                    >
                      <Button
                        variant="outlined"
                        onClick={() => { setFormData(emptySupplyForm); setFormErrors({}); }}
                        sx={{ ...inventorySecondaryBtnSx, minWidth: 100 }}
                      >
                        Clear
                      </Button>
                      <Button
                        variant="contained"
                        onClick={handleSubmit}
                        sx={{ ...inventoryPrimaryBtnSx, minWidth: 128 }}
                      >
                        Save Supply
                      </Button>
                    </Box>
                  </Box>
                </Paper>
              </Collapse>

              {/* HERO SPOTLIGHT: Encoded Records Inventory Catalog Card */}
              <Paper elevation={0} sx={inventoryHeroTableCardSx}>
                <Box sx={inventoryHeroTableHeaderSx}>
                  <HeroTableTitle
                    icon={Inventory2OutlinedIcon}
                    title="Encoded Records"
                    subtitle={`Office supplies stocked in ${DEFAULT_SUPPLIES_LOCATION} — expand any item to inspect variants, SKU codes, and live stock balances`}
                    countLabel={`${filteredGroups.length} ${filteredGroups.length === 1 ? 'item' : 'items'} · ${items.length} ${items.length === 1 ? 'variant' : 'variants'}`}
                  />

                  <TextField
                    size="small"
                    placeholder="Filter by item, brand, SKU, or specs..."
                    value={recordSearch}
                    onChange={(e) => setRecordSearch(e.target.value)}
                    sx={{ ...inventoryFieldSx, minWidth: { xs: '100%', sm: 320, md: 360 } }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ fontSize: 18, color: INVENTORY_COLORS.textMuted }} />
                        </InputAdornment>
                      ),
                      endAdornment: recordSearch && (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            aria-label="Clear filter"
                            onClick={() => setRecordSearch('')}
                          >
                            <ClearIcon sx={{ fontSize: 16, color: INVENTORY_COLORS.textMuted }} />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>

                {loadingItems ? (
                  <Box sx={{ py: 9, display: 'flex', justifyContent: 'center' }}>
                    <CircularProgress size={34} sx={{ color: INVENTORY_COLORS.accent }} />
                  </Box>
                ) : filteredGroups.length === 0 ? (
                  <Box sx={{ py: 9, px: 3, textAlign: 'center' }}>
                    <Typography
                      sx={{
                        fontFamily: INVENTORY_FONT,
                        fontWeight: 600,
                        fontSize: 15,
                        color: INVENTORY_COLORS.textStrong,
                      }}
                    >
                      {recordSearch.trim() ? 'No matching supply records' : 'No encoded records yet'}
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: INVENTORY_FONT,
                        fontSize: 13.5,
                        color: INVENTORY_COLORS.textSecondary,
                        mt: 0.5,
                      }}
                    >
                      {recordSearch.trim()
                        ? 'Try searching by another item name, brand, or specification.'
                        : 'Use the form above to encode your first office supply item.'}
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ p: { xs: 1.5, sm: 2.25 }, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                    {filteredGroups.map((group) => (
                      <Accordion
                        key={group.key}
                        disableGutters
                        elevation={0}
                        sx={{
                          backgroundColor: INVENTORY_COLORS.surface,
                          border: `1px solid ${INVENTORY_COLORS.border}`,
                          borderRadius: '10px !important',
                          overflow: 'hidden',
                          transition: 'border-color 0.15s ease',
                          '&::before': { display: 'none' },
                          '&:hover': {
                            borderColor: INVENTORY_COLORS.borderStrong,
                          },
                        }}
                      >
                        <AccordionSummary
                          expandIcon={<ExpandMoreIcon sx={{ color: INVENTORY_COLORS.textSecondary }} />}
                          sx={{
                            px: { xs: 2, sm: 2.5 },
                            py: 0.5,
                            minHeight: 62,
                            backgroundColor: INVENTORY_COLORS.surface,
                            transition: 'background-color 0.12s ease',
                            '&:hover': {
                              backgroundColor: INVENTORY_COLORS.rowHover,
                              boxShadow: `inset 4px 0 0 ${INVENTORY_COLORS.accent}`,
                            },
                            '& .MuiAccordionSummary-content': {
                              my: 1.25,
                              mr: 1.5,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: 1.5,
                            },
                          }}
                        >
                          <Typography
                            sx={{
                              fontFamily: INVENTORY_FONT,
                              fontWeight: 600,
                              fontSize: 15.5,
                              color: INVENTORY_COLORS.textStrong,
                            }}
                          >
                            {group.itemName}
                          </Typography>

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                            <Chip
                              label={
                                group.isOutOfStock
                                  ? 'Out of Stock'
                                  : group.hasLowStock
                                    ? 'Restock'
                                    : 'In Stock'
                              }
                              size="small"
                              sx={{
                                height: 26,
                                borderRadius: '6px',
                                fontFamily: INVENTORY_FONT,
                                fontSize: 12,
                                fontWeight: 600,
                                backgroundColor: group.isOutOfStock
                                  ? INVENTORY_COLORS.dangerBg
                                  : group.hasLowStock
                                    ? INVENTORY_COLORS.warningBg
                                    : INVENTORY_COLORS.inStockBg,
                                color: group.isOutOfStock
                                  ? INVENTORY_COLORS.dangerText
                                  : group.hasLowStock
                                    ? INVENTORY_COLORS.warningText
                                    : INVENTORY_COLORS.inStockText,
                              }}
                            />
                            <Chip
                              label={`${group.variantCount} ${group.variantCount === 1 ? 'variant' : 'variants'}`}
                              size="small"
                              sx={{
                                height: 26,
                                borderRadius: '6px',
                                fontFamily: INVENTORY_FONT,
                                fontSize: 12,
                                fontWeight: 500,
                                backgroundColor: INVENTORY_COLORS.neutralBg,
                                color: INVENTORY_COLORS.neutralText,
                              }}
                            />
                            <Chip
                              label={`Total: ${group.totalQuantity} ${group.unitLabel}`}
                              size="small"
                              sx={{
                                height: 26,
                                borderRadius: '6px',
                                fontFamily: INVENTORY_FONT,
                                fontSize: 12.5,
                                fontWeight: 700,
                                fontVariantNumeric: 'tabular-nums',
                                backgroundColor: INVENTORY_COLORS.surfaceMuted,
                                color: INVENTORY_COLORS.textStrong,
                                border: `1px solid ${INVENTORY_COLORS.borderStrong}`,
                              }}
                            />
                          </Box>
                        </AccordionSummary>

                        <AccordionDetails sx={{ p: 0, borderTop: `1px solid ${INVENTORY_COLORS.border}` }}>
                          <TableContainer>
                            <Table>
                              <TableHead>
                                <TableRow sx={inventoryTableHeadRowSx}>
                                  <TableCell sx={{ width: 140 }}>Item Code</TableCell>
                                  <TableCell sx={{ width: 170 }}>Brand</TableCell>
                                  <TableCell>Specifications</TableCell>
                                  <TableCell sx={{ width: 120 }}>Unit</TableCell>
                                  <TableCell align="right" sx={{ width: 130 }}>Stock</TableCell>
                                  <TableCell sx={{ width: 135 }}>Status</TableCell>
                                  <TableCell align="right" sx={{ width: 255 }}>Actions</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {group.variants.map((item) => {
                                  const qty = Number(item.TotalQuantity ?? item.Quantity ?? 0) || 0;
                                  const unitShort = formatUnitShort(item.Unit || 'Pieces', qty);
                                  const variantOut = qty <= 0;
                                  const variantLow = qty > 0 && qty <= LOW_STOCK_THRESHOLD;

                                  return (
                                    <TableRow key={item.Id || item.ProfileKey} sx={inventoryTableRowSx}>
                                      <TableCell>
                                        {item.ItemCode ? (
                                          <Box
                                            component="span"
                                            sx={{
                                              display: 'inline-block',
                                              fontFamily: INVENTORY_MONO_FONT,
                                              fontSize: 12.5,
                                              fontWeight: 600,
                                              color: INVENTORY_COLORS.textStrong,
                                              backgroundColor: INVENTORY_COLORS.neutralBg,
                                              borderRadius: '6px',
                                              px: 1.1,
                                              py: 0.3,
                                              whiteSpace: 'nowrap',
                                            }}
                                          >
                                            {item.ItemCode}
                                          </Box>
                                        ) : (
                                          'N/A'
                                        )}
                                      </TableCell>
                                      <TableCell sx={{ fontWeight: 600, color: INVENTORY_COLORS.textStrong }}>
                                        {item.Brand || 'N/A'}
                                      </TableCell>
                                      <TableCell>{item.Specifications || 'N/A'}</TableCell>
                                      <TableCell>{item.Unit || 'Pieces'}</TableCell>
                                      <TableCell
                                        align="right"
                                        sx={{
                                          whiteSpace: 'nowrap',
                                          fontSize: '15px !important',
                                          fontWeight: 700,
                                          color: INVENTORY_COLORS.textStrong,
                                          fontVariantNumeric: 'tabular-nums',
                                        }}
                                      >
                                        {qty}{' '}
                                        <Box
                                          component="span"
                                          sx={{
                                            fontWeight: 400,
                                            fontSize: 13,
                                            color: INVENTORY_COLORS.textSecondary,
                                          }}
                                        >
                                          {unitShort}
                                        </Box>
                                      </TableCell>
                                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                        <Chip
                                          label={variantOut ? 'Out of Stock' : variantLow ? 'Restock' : 'In Stock'}
                                          size="small"
                                          sx={{
                                            height: 25,
                                            borderRadius: '6px',
                                            fontFamily: INVENTORY_FONT,
                                            fontSize: 12,
                                            fontWeight: 600,
                                            backgroundColor: variantOut
                                              ? INVENTORY_COLORS.dangerBg
                                              : variantLow
                                                ? INVENTORY_COLORS.warningBg
                                                : INVENTORY_COLORS.inStockBg,
                                            color: variantOut
                                              ? INVENTORY_COLORS.dangerText
                                              : variantLow
                                                ? INVENTORY_COLORS.warningText
                                                : INVENTORY_COLORS.inStockText,
                                            '& .MuiChip-label': { px: 1 },
                                          }}
                                        />
                                      </TableCell>
                                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                        <Box sx={{ display: 'inline-flex', gap: 0.5 }}>
                                          <Button
                                            size="small"
                                            startIcon={<AddCircleOutlineIcon sx={{ fontSize: 16 }} />}
                                            onClick={() => handleOpenRestock(item)}
                                            sx={{
                                              fontFamily: INVENTORY_FONT,
                                              fontWeight: 600,
                                              fontSize: 13,
                                              textTransform: 'none',
                                              borderRadius: '6px',
                                              color: INVENTORY_COLORS.successText,
                                              px: 1.25,
                                              '&:hover': { backgroundColor: INVENTORY_COLORS.successBg },
                                            }}
                                          >
                                            Add
                                          </Button>
                                          <Button
                                            size="small"
                                            startIcon={<EditOutlinedIcon sx={{ fontSize: 16 }} />}
                                            onClick={() => handleOpenEdit(item)}
                                            sx={{
                                              fontFamily: INVENTORY_FONT,
                                              fontWeight: 500,
                                              fontSize: 13,
                                              textTransform: 'none',
                                              borderRadius: '6px',
                                              color: INVENTORY_COLORS.textStrong,
                                              px: 1.25,
                                              '&:hover': { backgroundColor: INVENTORY_COLORS.neutralBg },
                                            }}
                                          >
                                            Edit
                                          </Button>
                                          <Button
                                            size="small"
                                            startIcon={<DeleteOutlineIcon sx={{ fontSize: 16 }} />}
                                            onClick={() => handleOpenDelete(item)}
                                            sx={{
                                              fontFamily: INVENTORY_FONT,
                                              fontWeight: 500,
                                              fontSize: 13,
                                              textTransform: 'none',
                                              borderRadius: '6px',
                                              color: INVENTORY_COLORS.dangerText,
                                              px: 1.25,
                                              '&:hover': { backgroundColor: '#FEF2F2' },
                                            }}
                                          >
                                            Delete
                                          </Button>
                                        </Box>
                                      </TableCell>
                                    </TableRow>
                                  );
                                })}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </Box>
                )}
              </Paper>
            </InventoryPageShell>
          </>
        )}
      </Header>

      {showLoginModal && (
        <Dialog
          open
          disableEscapeKeyDown
          PaperProps={{ sx: { borderRadius: '14px', p: 0.5, border: `1px solid ${INVENTORY_COLORS.border}` } }}
        >
          <DialogTitle sx={{ fontFamily: INVENTORY_FONT, fontWeight: 700, color: INVENTORY_COLORS.textStrong }}>
            Login Required
          </DialogTitle>
          <DialogContent>
            <Typography sx={{ fontFamily: INVENTORY_FONT, fontSize: 13, color: INVENTORY_COLORS.textSecondary, mb: 2 }}>
              You need to login to access supplies encoding.
            </Typography>
            <TextField
              fullWidth
              size="small"
              margin="dense"
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin(e)}
              sx={{ ...inventoryFieldSx, mb: 1.5 }}
            />
            <TextField
              fullWidth
              size="small"
              margin="dense"
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin(e)}
              sx={inventoryFieldSx}
            />
            {loginError && (
              <Typography color="error" sx={{ fontFamily: INVENTORY_FONT, fontSize: 12, mt: 1 }}>
                {loginError}
              </Typography>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
            <Button onClick={() => navigate('/')} sx={{ ...inventorySecondaryBtnSx, minHeight: 36 }}>
              Back to Home
            </Button>
            <Button variant="contained" onClick={handleLogin} sx={{ ...inventoryPrimaryBtnSx, minHeight: 36 }}>
              Login
            </Button>
          </DialogActions>
        </Dialog>
      )}

      <Dialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: '14px', border: `1px solid ${INVENTORY_COLORS.border}` } }}
      >
        <DialogTitle sx={{ fontFamily: INVENTORY_FONT, fontWeight: 700, color: INVENTORY_COLORS.textStrong }}>
          Edit Supply Details
        </DialogTitle>
        <DialogContent dividers sx={{ py: 2.5 }}>
          {renderFormFields(
            editForm,
            handleEditChange,
            handleEditItemNameSelect,
            handleEditBrandSelect,
            editErrors
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button onClick={() => setEditDialogOpen(false)} sx={{ ...inventorySecondaryBtnSx, minHeight: 38 }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleUpdate} sx={{ ...inventoryPrimaryBtnSx, minHeight: 38 }}>
            Update
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={restockDialogOpen}
        onClose={() => !restocking && setRestockDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: '14px', border: `1px solid ${INVENTORY_COLORS.border}` } }}
      >
        <DialogTitle sx={{ fontFamily: INVENTORY_FONT, fontWeight: 700, color: INVENTORY_COLORS.textStrong }}>
          Restock Supply Item
        </DialogTitle>
        <DialogContent>
          {restockTarget && (() => {
            const currentQty = Number(restockTarget.TotalQuantity ?? restockTarget.Quantity ?? 0) || 0;
            const addQty = Number(restockAmount);
            const isValidAdd = Boolean(restockAmount) && !Number.isNaN(addQty) && Number.isInteger(addQty) && addQty > 0;
            const nextQty = isValidAdd ? currentQty + addQty : currentQty;
            const currentUnitShort = formatUnitShort(restockTarget.Unit || 'Pieces', currentQty);
            const nextUnitShort = formatUnitShort(restockTarget.Unit || 'Pieces', nextQty);

            return (
              <>
                <Box
                  sx={{
                    p: 1.5,
                    mb: 2,
                    borderRadius: '10px',
                    backgroundColor: INVENTORY_COLORS.surfaceMuted,
                    border: `1px solid ${INVENTORY_COLORS.border}`,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                    <Typography sx={{ fontFamily: INVENTORY_FONT, fontWeight: 600, fontSize: 14, color: INVENTORY_COLORS.textStrong }}>
                      {restockTarget.ItemName}
                      {restockTarget.Brand && restockTarget.Brand !== 'N/A' ? ` (${restockTarget.Brand})` : ''}
                    </Typography>
                    {restockTarget.ItemCode && (
                      <Box
                        component="span"
                        sx={{
                          fontFamily: INVENTORY_MONO_FONT,
                          fontSize: 11.5,
                          fontWeight: 600,
                          color: INVENTORY_COLORS.textStrong,
                          backgroundColor: INVENTORY_COLORS.neutralBg,
                          borderRadius: '6px',
                          px: 0.9,
                          py: 0.2,
                        }}
                      >
                        {restockTarget.ItemCode}
                      </Box>
                    )}
                  </Box>
                  {restockTarget.Specifications && restockTarget.Specifications !== 'N/A' && (
                    <Typography sx={{ fontFamily: INVENTORY_FONT, fontSize: 12, color: INVENTORY_COLORS.textSecondary, mt: 0.35 }}>
                      {restockTarget.Specifications}
                    </Typography>
                  )}
                  <Typography sx={{ fontFamily: INVENTORY_FONT, fontSize: 12.5, color: INVENTORY_COLORS.textSecondary, mt: 0.75 }}>
                    Current Stock:{' '}
                    <Box component="span" sx={{ fontWeight: 700, color: INVENTORY_COLORS.textStrong }}>
                      {currentQty} {currentUnitShort}
                    </Box>
                  </Typography>
                </Box>

                <TextField
                  fullWidth
                  size="small"
                  label="Location"
                  value={DEFAULT_SUPPLIES_LOCATION}
                  InputProps={{ readOnly: true }}
                  disabled
                  sx={{
                    ...inventoryFieldSx,
                    mb: 2,
                    '& .MuiOutlinedInput-root.Mui-disabled': {
                      backgroundColor: INVENTORY_COLORS.surfaceMuted,
                    },
                    '& .MuiInputBase-input.Mui-disabled': {
                      WebkitTextFillColor: INVENTORY_COLORS.textStrong,
                      fontWeight: 500,
                    },
                  }}
                />

                <TextField
                  fullWidth
                  size="small"
                  autoFocus
                  type="number"
                  label={`Quantity to Add (${restockTarget.Unit || 'Pieces'}) *`}
                  placeholder="Enter quantity to add"
                  value={restockAmount}
                  onChange={(e) => { setRestockAmount(e.target.value); setRestockError(''); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !restocking) handleConfirmRestock(); }}
                  error={!!restockError}
                  helperText={restockError}
                  inputProps={{ min: 1, step: 1 }}
                  sx={inventoryFieldSx}
                />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap', mt: 1.5 }}>
                  <Typography sx={{ fontFamily: INVENTORY_FONT, fontSize: 11.5, color: INVENTORY_COLORS.textMuted, mr: 0.25 }}>
                    Quick add:
                  </Typography>
                  {[5, 10, 25, 50].map((preset) => (
                    <Chip
                      key={preset}
                      label={`+${preset}`}
                      size="small"
                      clickable
                      onClick={() => { setRestockAmount(String(preset)); setRestockError(''); }}
                      sx={{
                        height: 24,
                        borderRadius: '6px',
                        fontFamily: INVENTORY_FONT,
                        fontSize: 12,
                        fontWeight: 600,
                        backgroundColor:
                          String(preset) === restockAmount
                            ? INVENTORY_COLORS.accentTint
                            : INVENTORY_COLORS.neutralBg,
                        color:
                          String(preset) === restockAmount
                            ? INVENTORY_COLORS.accent
                            : INVENTORY_COLORS.textBody,
                        border:
                          String(preset) === restockAmount
                            ? `1px solid ${INVENTORY_COLORS.accentBorder}`
                            : '1px solid transparent',
                      }}
                    />
                  ))}
                </Box>

                {isValidAdd && !restockError && (
                  <Box
                    sx={{
                      mt: 2,
                      px: 1.5,
                      py: 1,
                      borderRadius: '8px',
                      backgroundColor: INVENTORY_COLORS.successBg,
                      border: `1px solid ${INVENTORY_COLORS.successBorder}`,
                    }}
                  >
                    <Typography sx={{ fontFamily: INVENTORY_FONT, fontSize: 12.5, fontWeight: 600, color: INVENTORY_COLORS.successText }}>
                      New stock balance: {nextQty} {nextUnitShort} (+{addQty})
                    </Typography>
                  </Box>
                )}
              </>
            );
          })()}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            onClick={() => setRestockDialogOpen(false)}
            disabled={restocking}
            sx={{ ...inventorySecondaryBtnSx, minHeight: 38 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmRestock}
            disabled={restocking}
            sx={{ ...inventoryPrimaryBtnSx, minHeight: 38 }}
          >
            {restocking ? 'Saving...' : 'Confirm Restock'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: '14px', border: `1px solid ${INVENTORY_COLORS.border}` } }}
      >
        <DialogTitle sx={{ fontFamily: INVENTORY_FONT, fontWeight: 700, color: INVENTORY_COLORS.textStrong }}>
          Delete Supply
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontFamily: INVENTORY_FONT, fontSize: 14, color: INVENTORY_COLORS.textBody }}>
            Are you sure you want to delete <strong>{selectedItem?.ItemName}</strong>
            {selectedItem?.Brand && selectedItem.Brand !== 'N/A' ? ` (${selectedItem.Brand})` : ''}?
            {' '}This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} sx={{ ...inventorySecondaryBtnSx, minHeight: 38 }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleDelete}
            sx={{
              fontFamily: INVENTORY_FONT,
              fontWeight: 600,
              fontSize: 13,
              textTransform: 'none',
              borderRadius: '8px',
              backgroundColor: INVENTORY_COLORS.dangerText,
              px: 2.5,
              minHeight: 38,
              '&:hover': { backgroundColor: INVENTORY_COLORS.dangerHover },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} sx={{ fontFamily: INVENTORY_FONT }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default SuppliesEncode;
