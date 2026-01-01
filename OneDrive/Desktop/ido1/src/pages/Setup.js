import React, { useState, useEffect } from 'react';
import { 
  Container, TextField, Button, Typography, Box, Table, 
  TableBody, TableCell, TableHead, TableRow, IconButton, Paper, InputAdornment
} from '@mui/material';
import { DeleteOutline, Add, Save } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { mockApi } from '../services/mockApi';

const Setup = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    mockApi.getSetupData().then(res => {
      setCategories(res.data.categories);
      setLoading(false);
    });
  }, []);

  const handleCatChange = (id, field, val) => {
    setCategories(categories.map(c => c.id === id ? { ...c, [field]: val } : c));
  };

  const addNew = () => {
    const id = Date.now();
    // Initialize new category
    setCategories([...categories, { id, name: '', marginRetail: 0, marginWholesale: 0, marginBox: 0 }]);
  };

  const remove = (id) => {
    if(window.confirm('Delete this category?')) setCategories(categories.filter(c => c.id !== id));
  };

  const save = async () => {
    const currentSettings = await mockApi.getSetupData();
    await mockApi.saveSetupData({ 
        globalSettings: currentSettings.data.globalSettings, 
        categories 
    });
    navigate('/dashboard');
  };

  if (loading) return <Box p={4}>Loading...</Box>;

  return (
    <Container maxWidth="lg" sx={{ mt: 5, pb: 8 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" color="primary.main">Categories Setup</Typography>
          <Typography variant="body1" color="text.secondary">Define profit margins for Retail, Wholesale, and Box sales.</Typography>
        </Box>
        <Button variant="contained" size="large" startIcon={<Save />} onClick={save}>
          Save Categories
        </Button>
      </Box>

      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        <Box p={3} display="flex" justifyContent="space-between" alignItems="center" borderBottom="1px solid #e2e8f0">
          <Typography variant="h6">Category List</Typography>
          <Button variant="outlined" startIcon={<Add />} onClick={addNew} size="small">Add New</Button>
        </Box>
        
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Category Name</TableCell>
              <TableCell width="180">Retail Margin %</TableCell>
              <TableCell width="180">Wholesale Margin %</TableCell>
              <TableCell width="180">Box Margin %</TableCell>
              <TableCell width="60" align="center"></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {categories.map((cat, index) => (
              <TableRow key={cat.id} sx={{ backgroundColor: index % 2 === 0 ? '#fff' : '#f8fafc' }}>
                <TableCell>
                    <TextField 
                        fullWidth size="small" variant="standard" 
                        value={cat.name} onChange={(e)=>handleCatChange(cat.id, 'name', e.target.value)} 
                        InputProps={{ disableUnderline: true }} placeholder="e.g. Beverages" 
                    />
                </TableCell>
                <TableCell>
                    <TextField 
                        type="number" size="small" 
                        value={cat.marginRetail} onChange={(e)=>handleCatChange(cat.id, 'marginRetail', e.target.value)} 
                        InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                    />
                </TableCell>
                <TableCell>
                    <TextField 
                        type="number" size="small" 
                        value={cat.marginWholesale} onChange={(e)=>handleCatChange(cat.id, 'marginWholesale', e.target.value)} 
                        InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                    />
                </TableCell>
                <TableCell>
                    <TextField 
                        type="number" size="small" 
                        value={cat.marginBox} onChange={(e)=>handleCatChange(cat.id, 'marginBox', e.target.value)} 
                        InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                    />
                </TableCell>
                <TableCell align="center">
                    <IconButton size="small" color="error" onClick={()=>remove(cat.id)}>
                        <DeleteOutline />
                    </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Container>
  );
};

export default Setup;