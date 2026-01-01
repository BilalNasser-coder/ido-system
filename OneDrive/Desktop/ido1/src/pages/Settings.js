import React, { useState, useEffect } from 'react';
import { Container, Paper, Typography, Box, TextField, Button, IconButton, Switch, FormControlLabel, Tabs, Tab, Divider, InputAdornment, Grid } from '@mui/material';
import { Save, ArrowUpward, ArrowDownward } from '@mui/icons-material';
import { mockApi } from '../services/mockApi';

const Settings = () => {
  const [tabValue, setTabValue] = useState(0);
  const [globalSettings, setGlobalSettings] = useState({ exchangeRate: 89500, vat: 11 });

  // Available fields for export configuration
  const availableFields = [
    { id: 'barcode', defaultLabel: 'Barcode' },
    { id: 'item_name', defaultLabel: 'Item Name' },
    { id: 'qty', defaultLabel: 'Qty' },
    { id: 'inner_qty', defaultLabel: 'Pack Size' },
    { id: 'unit_cost', defaultLabel: 'Unit Cost' },
    { id: 'price_retail', defaultLabel: 'Retail Price' },
    { id: 'price_wholesale', defaultLabel: 'Wholesale Price' },
    { id: 'price_box', defaultLabel: 'Box Price' },
    { id: 'suggested_category', defaultLabel: 'Category' },
  ];

  const [invoiceCols, setInvoiceCols] = useState([]);
  const [itemsCols, setItemsCols] = useState([]);

  useEffect(() => {
    // Load global settings
    mockApi.getSetupData().then(res => {
        if(res.data.globalSettings) setGlobalSettings(res.data.globalSettings);
    });

    // Initialize columns configuration
    const init = (k) => {
        const s = localStorage.getItem(k);
        return s ? JSON.parse(s) : availableFields.map(f => ({ ...f, label: f.defaultLabel, visible: true }));
    };
    setInvoiceCols(init('export_config_invoice'));
    setItemsCols(init('export_config_items'));
  }, []);

  const handleSave = async () => {
    localStorage.setItem('export_config_invoice', JSON.stringify(invoiceCols));
    localStorage.setItem('export_config_items', JSON.stringify(itemsCols));
    
    try {
        const currentCats = (await mockApi.getSetupData()).data.categories;
        await mockApi.saveSetupData({ globalSettings, categories: currentCats }); 
        alert('Saved Successfully!');
    } catch(e) { alert('Error saving settings'); }
  };

  const moveColumn = (list, setList, index, direction) => {
    const newCols = [...list];
    if (direction === 'up' && index > 0) [newCols[index], newCols[index - 1]] = [newCols[index - 1], newCols[index]];
    else if (direction === 'down' && index < newCols.length - 1) [newCols[index], newCols[index + 1]] = [newCols[index + 1], newCols[index]];
    setList(newCols);
  };

  const toggleVis = (list, setList, index) => {
    const newCols = [...list];
    newCols[index].visible = !newCols[index].visible;
    setList(newCols);
  };

  const renderColumnConfig = (data, setData) => (
    <Box mt={3}>
      {data.map((col, index) => (
        <Box key={col.id} display="flex" alignItems="center" gap={2} mb={2} p={2} bgcolor="#f8fafc" border="1px solid #e2e8f0" borderRadius={2}>
           <Box display="flex" flexDirection="column">
              <IconButton size="small" onClick={() => moveColumn(data, setData, index, 'up')} disabled={index===0}><ArrowUpward fontSize="small"/></IconButton>
              <IconButton size="small" onClick={() => moveColumn(data, setData, index, 'down')} disabled={index===data.length-1}><ArrowDownward fontSize="small"/></IconButton>
          </Box>
          <Box flexGrow={1}>
             <Typography variant="caption" color="text.secondary">Field: <b>{col.id}</b></Typography>
             <TextField fullWidth size="small" value={col.label} onChange={(e) => {
                 const n = [...data]; n[index].label = e.target.value; setData(n);
             }} sx={{ bgcolor: 'white' }} />
          </Box>
          <FormControlLabel control={<Switch checked={col.visible} onChange={() => toggleVis(data, setData, index)} />} label={col.visible ? "Show" : "Hide"} />
        </Box>
      ))}
    </Box>
  );

  return (
    <Container maxWidth="md" sx={{ mt: 5 }}>
      <Typography variant="h4" mb={3} fontWeight="bold">Settings</Typography>
      
      {/* General Settings Section */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 3 }}>
        <Typography variant="h6" color="primary" mb={2}>General Configuration</Typography>
        <Grid container spacing={3}>
            <Grid item xs={12}>
                <TextField 
                    label="Default Exchange Rate" 
                    type="number" 
                    fullWidth 
                    value={globalSettings.exchangeRate} 
                    onChange={(e) => setGlobalSettings({...globalSettings, exchangeRate: e.target.value})} 
                    InputProps={{ endAdornment: <InputAdornment position="end">L.L.</InputAdornment> }}
                />
            </Grid>
            {/* VAT field removed from UI but kept in state */}
        </Grid>
      </Paper>

      {/* Columns Configuration Section */}
      <Paper sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h6" mb={2}>Export Column Customization</Typography>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="fullWidth">
            <Tab label="Invoice Export Columns" />
            <Tab label="New Items Export Columns" />
        </Tabs>
        <Divider />
        <Box p={1}>
            {tabValue === 0 ? renderColumnConfig(invoiceCols, setInvoiceCols) : renderColumnConfig(itemsCols, setItemsCols)}
        </Box>
        <Box mt={3} display="flex" justifyContent="flex-end">
            <Button variant="contained" startIcon={<Save />} onClick={handleSave}>Save Settings</Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default Settings;