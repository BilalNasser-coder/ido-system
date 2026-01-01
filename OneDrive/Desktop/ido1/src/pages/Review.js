import React, { useState, useEffect, useCallback } from 'react';
import { 
  Box, Paper, Typography, Button, Table, TableBody, TableCell, TableHead, TableRow, 
  TextField, IconButton, MenuItem, CircularProgress, Card, CardContent, Switch, FormControlLabel 
} from '@mui/material';
import { Save, Download, DeleteOutline, ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx'; 
import { mockApi } from '../services/mockApi';

const Review = () => {
  const navigate = useNavigate();
  
  const [invoiceMetadata, setInvoiceMetadata] = useState(null);
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]); 
  const [activeColumns, setActiveColumns] = useState([]);
  
  const [saving, setSaving] = useState(false);
  const [isUsd, setIsUsd] = useState(false); 
  const [exchangeRate, setExchangeRate] = useState(89500); 
  const [vatEnabled, setVatEnabled] = useState(false);
  const [liveTotal, setLiveTotal] = useState(0);
  
  // Editing State
  const [editingCell, setEditingCell] = useState(null); 
  const [tempValue, setTempValue] = useState("");

  // --- 1. INITIALIZATION ---
  useEffect(() => {
    mockApi.getSetupData().then(res => {
        if(res.data && res.data.categories) setCategories(res.data.categories);
    }).catch(console.error);

    const storedData = localStorage.getItem('current_invoice');
    if (storedData) {
      try {
        const parsedData = JSON.parse(storedData);
        setInvoiceMetadata(parsedData);
        setRows(parsedData.rows || []);
        
        if(parsedData.final_exchange_rate) setExchangeRate(parsedData.final_exchange_rate);
        if(parsedData.vat_detected) setVatEnabled(true);

        // Load columns based on mode
        const configKey = parsedData.analysisMode === 'inventory' ? 'export_config_items' : 'export_config_invoice';
        const savedCols = localStorage.getItem(configKey);
        
        if (savedCols) {
            const parsedCols = JSON.parse(savedCols);
            setActiveColumns(parsedCols.filter(c => c.visible));
        } else {
            setActiveColumns([
                { id: 'barcode', label: 'Barcode' },
                { id: 'item_name', label: 'Item Name' },
                { id: 'qty', label: 'Qty' },
                { id: 'inner_qty', label: 'Pack Size' },
                { id: 'unit_cost', label: 'Unit Cost' },
                { id: 'price_retail', label: 'Retail Price' },
                { id: 'price_wholesale', label: 'Wholesale Price' },
                { id: 'price_box', label: 'Box Price' },
                { id: 'suggested_category', label: 'Category' }
            ]);
        }
      } catch (e) { console.error("Error", e); }
    } else {
      navigate('/dashboard');
    }
  }, [navigate]);

  // --- 2. PRICING LOGIC ---
  // Calculates Prices based on Base Cost (LBP, No VAT)
  const calculateRowPrices = useCallback((row, catsList) => {
      let baseCost = parseFloat(row.unit_cost) || 0;
      
      const matchedCat = catsList.find(c => c.name === row.suggested_category);
      if (matchedCat) {
          // Margin is applied on Base Cost
          row.price_retail = baseCost * (1 + (matchedCat.marginRetail || 0) / 100);
          row.price_wholesale = baseCost * (1 + (matchedCat.marginWholesale || 0) / 100);
          
          // Box Price = (Unit Cost * Pack Size) + Margin
          let boxBase = baseCost * (parseFloat(row.inner_qty) || 1);
          row.price_box = boxBase * (1 + (matchedCat.marginBox || 0) / 100);
      }
      return row;
  }, []);

  // --- 3. RECALCULATION ---
  useEffect(() => {
      if (categories.length > 0 && rows.length > 0) {
          setRows(prevRows => prevRows.map(row => calculateRowPrices({ ...row }, categories)));
      }
  }, [categories, calculateRowPrices]); 

  // --- 4. TOTAL CALCULATION ---
  useEffect(() => {
      const sum = rows.reduce((acc, row) => {
          let pieceCost = parseFloat(row.unit_cost) || 0; 
          
          // Add VAT for Total View ONLY
          if (vatEnabled) pieceCost = pieceCost * 1.11;

          let pack = parseFloat(row.inner_qty) || 1;
          let qty = parseFloat(row.qty) || 1;
          
          return acc + (pieceCost * pack * qty);
      }, 0);
      setLiveTotal(sum);
  }, [rows, vatEnabled]);

  // --- 5. HELPERS ---

  // Handle Export
  const handleExport = () => {
    const dataToExport = rows.map(row => {
        const excelRow = {};
        activeColumns.forEach(col => {
            let val = row[col.id];
            // Apply VAT to Export if enabled
            if (['unit_cost', 'price_retail', 'price_wholesale', 'price_box'].includes(col.id)) {
                let numVal = parseFloat(val) || 0;
                if(vatEnabled) numVal = numVal * 1.11;
                excelRow[col.label] = parseFloat(numVal.toFixed(2)); 
            } else {
                excelRow[col.label] = val;
            }
        });
        return excelRow;
    });
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, "Invoice_Export.xlsx");
  };

  // Handle Editing
  const handleRowChange = (id, field, value) => {
    const newRows = rows.map(row => {
      if (row.row_id === id) {
        let updatedRow = { ...row };

        // If numeric field
        if (['unit_cost', 'price_retail', 'price_wholesale', 'price_box', 'inner_qty', 'qty'].includes(field)) {
             let numVal = parseFloat(value);
             if(isNaN(numVal)) numVal = 0;

             // If viewing in USD, convert back to LBP for storage
             if (isUsd && field !== 'inner_qty' && field !== 'qty') {
                 numVal = numVal * exchangeRate;
             } 
             
             // If VAT is ON, strip it before saving (Store Base Cost)
             if (vatEnabled && ['unit_cost', 'price_retail', 'price_wholesale', 'price_box'].includes(field)) {
                 numVal = numVal / 1.11;
             }

             updatedRow[field] = numVal;
        } else {
            updatedRow[field] = value;
        }
        
        // Trigger recalc if drivers change
        if (['unit_cost', 'suggested_category', 'inner_qty'].includes(field)) {
            updatedRow = calculateRowPrices(updatedRow, categories);
        }
        
        return updatedRow;
      }
      return row;
    });
    setRows(newRows);
  };

  // Format for Display (The magic is here)
  const formatDisplay = (val, colId) => {
      if (val === undefined || val === null || val === '') return '';
      
      if (['unit_cost', 'price_retail', 'price_wholesale', 'price_box'].includes(colId)) {
          let num = parseFloat(val);
          if (vatEnabled) num = num * 1.11; // Show with VAT
          
          if (isUsd) {
              num = num / exchangeRate;
              // USD: 3 Decimals (e.g. 1.478)
              return num.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
          } else {
              // LBP: 0 Decimals (e.g. 10,000)
              return Math.round(num).toLocaleString('en-US');
          }
      }
      return val;
  };

  // Handle Focus (Prepare value for editing)
  const handleFocus = (row, colId) => {
      const cellKey = `${row.row_id}-${colId}`;
      setEditingCell(cellKey);
      
      let rawVal = row[colId];
      
      // Calculate what the user is currently seeing to let them edit THAT number
      if(['unit_cost', 'price_retail', 'price_wholesale', 'price_box'].includes(colId)) {
          if (vatEnabled) rawVal = rawVal * 1.11;
          if (isUsd) rawVal = rawVal / exchangeRate;
          
          // Avoid huge floats when editing
          rawVal = isUsd ? parseFloat(rawVal.toFixed(3)) : Math.round(rawVal);
      }
      
      setTempValue(rawVal);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center" gap={1}>
            <IconButton onClick={() => navigate('/dashboard')}><ArrowBack /></IconButton>
            <Typography variant="h5" fontWeight="700">Review Data</Typography>
        </Box>
        
        <Box bgcolor="white" p={1} borderRadius={2} border="1px solid #ddd" display="flex" alignItems="center" gap={2}>
            <FormControlLabel
                control={<Switch checked={isUsd} onChange={() => setIsUsd(!isUsd)} color="success" />}
                label={<Typography fontWeight="bold" color={isUsd ? "success.main" : "text.secondary"}>{isUsd ? "View $" : "View LBP"}</Typography>}
                sx={{ m: 0 }}
            />
            <TextField 
                label="Rate" type="number" size="small" value={exchangeRate}
                onChange={(e) => setExchangeRate(parseFloat(e.target.value) || 90000)}
                InputProps={{ style: { fontSize: '0.9rem', width: '90px' } }}
            />
            <FormControlLabel
                control={<Switch checked={vatEnabled} onChange={(e) => setVatEnabled(e.target.checked)} color="warning" />}
                label={<Typography fontWeight="bold" color={vatEnabled ? "warning.main" : "text.secondary"}>+11% VAT</Typography>}
                sx={{ m: 0, borderLeft: '1px solid #eee', pl: 1 }}
            />
        </Box>

        <Box display="flex" gap={2}>
          <Button variant="outlined" startIcon={<Download />} onClick={handleExport}>Export Excel</Button>
          <Button variant="contained" startIcon={<Save />} onClick={() => alert("Saved!")}>Save System</Button>
        </Box>
      </Box>

      {/* Total */}
      <Card sx={{ mb: 3, bgcolor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
          <CardContent sx={{ py: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight="bold">CALCULATED TOTAL</Typography>
              <Typography variant="h4" fontWeight="800" color="#14532d">
                  {isUsd 
                    ? `$ ${(liveTotal / exchangeRate).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`
                    : `${liveTotal.toLocaleString('en-US', {minimumFractionDigits: 0})} L.L.`
                  }
              </Typography>
          </CardContent>
      </Card>

      {/* Table */}
      <Paper sx={{ width: '100%', overflow: 'hidden', border: '1px solid #e2e8f0', borderRadius: 2 }}>
        <Box sx={{ overflowX: 'auto' }}> 
            <Table stickyHeader size="small">
            <TableHead>
                <TableRow>
                {activeColumns.map(col => (
                    <TableCell key={col.id} sx={{ fontWeight: 'bold', bgcolor: '#f8fafc', whiteSpace: 'nowrap', minWidth: col.id === 'item_name' ? 220 : 100 }}>
                        {col.label} 
                        {['unit_cost', 'price_retail', 'price_wholesale', 'price_box'].includes(col.id) && (isUsd ? ' ($)' : ' (LBP)')}
                    </TableCell>
                ))}
                <TableCell width={50} sx={{ bgcolor: '#f8fafc' }}></TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {rows.map((row) => (
                <TableRow key={row.row_id} hover>
                    {activeColumns.map((col) => {
                        const cellKey = `${row.row_id}-${col.id}`;
                        const isEditing = editingCell === cellKey;

                        return (
                        <TableCell 
                            key={col.id} 
                            sx={{ 
                                maxWidth: col.id === 'item_name' ? 300 : 'auto', 
                                whiteSpace: 'normal', 
                                wordBreak: 'break-word' 
                            }}
                        >
                            {col.id === 'suggested_category' ? (
                                <TextField 
                                    select 
                                    value={row.suggested_category || ''} 
                                    size="small" variant="standard" fullWidth 
                                    InputProps={{ disableUnderline: true }} 
                                    onChange={(e) => handleRowChange(row.row_id, 'suggested_category', e.target.value)}
                                >
                                    <MenuItem value=""><em>None</em></MenuItem>
                                    {categories.map(cat => <MenuItem key={cat.id} value={cat.name}>{cat.name}</MenuItem>)}
                                </TextField>
                            ) : (
                                <TextField 
                                    value={isEditing ? tempValue : formatDisplay(row[col.id], col.id)} 
                                    
                                    onFocus={() => handleFocus(row, col.id)}
                                    
                                    onBlur={() => {
                                        if (isEditing) handleRowChange(row.row_id, col.id, tempValue);
                                        setEditingCell(null);
                                    }}
                                    
                                    onChange={(e) => setTempValue(e.target.value)}

                                    size="small" variant="standard" fullWidth 
                                    InputProps={{ 
                                        disableUnderline: true,
                                        style: { fontSize: '0.9rem', color: isEditing ? '#1976d2' : 'inherit' } 
                                    }} 
                                />
                            )}
                        </TableCell> 
                    )})}
                    <TableCell>
                        <IconButton size="small" color="error" onClick={() => setRows(rows.filter(r => r.row_id !== row.row_id))}>
                            <DeleteOutline fontSize="small" />
                        </IconButton>
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </Box>
      </Paper>
    </Box>
  );
};

export default Review;