import React, { useState } from 'react';
import { 
  Paper, Typography, Box, Button, CircularProgress, 
  FormControl, RadioGroup, FormControlLabel, Radio, FormLabel, Alert 
} from '@mui/material';
import { CloudUpload, InsertDriveFile, CheckCircle } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { mockApi } from '../services/mockApi';

const Dashboard = () => {
  const navigate = useNavigate();
  
  // Upload State
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('invoice'); // Default selection
  
  // Handle File Selection
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  // Handle Analysis Process
  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const response = await mockApi.uploadInvoice(file);
      
      // Save Data + Mode to LocalStorage for Review Page
      const dataToSave = { ...response.data, analysisMode: mode };
      localStorage.setItem('current_invoice', JSON.stringify(dataToSave));
      
      navigate('/review');
    } catch (err) {
      setError('Failed to analyze document. Please try again.');
      setLoading(false);
    }
  };

  return (
    <Box maxWidth="md" mx="auto">
      <Typography variant="h4" fontWeight="700" mb={1} color="#1e293b">Dashboard & Upload</Typography>
      <Typography variant="body1" color="text.secondary" mb={4}>
        Welcome back. Select an operation type and upload your document to start.
      </Typography>

      <Paper sx={{ p: 4, borderRadius: 3 }}>
        
        {/* 1. Operation Mode Selection (Renamed Labels) */}
        <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }}>
            <FormLabel component="legend" sx={{ fontWeight: 600, mb: 1, color: 'primary.main' }}>Step 1: Select Operation Type</FormLabel>
            <RadioGroup 
                row 
                value={mode} 
                onChange={(e) => setMode(e.target.value)}
                sx={{ 
                    bgcolor: '#f8fafc', 
                    p: 2, 
                    borderRadius: 2, 
                    border: '1px solid #e2e8f0',
                    justifyContent: 'space-around'
                }}
            >
                <FormControlLabel value="invoice" control={<Radio />} label="Import Invoice" />
                <FormControlLabel value="inventory" control={<Radio />} label="Import Create New Items" />
            </RadioGroup>
        </FormControl>

        {/* 2. Drag & Drop Upload Area */}
        <Box 
            sx={{ 
                p: 6, 
                textAlign: 'center', 
                border: '2px dashed #cbd5e1', 
                borderRadius: 4, 
                bgcolor: file ? '#f0fdf4' : '#f8fafc', 
                transition: '0.3s'
            }}
        >
            {!file ? (
            <>
                <CloudUpload sx={{ fontSize: 70, color: '#94a3b8', mb: 2 }} />
                <Typography variant="h6" fontWeight="600" mb={1}>Step 2: Upload Document</Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                Drag & drop or click to select image/PDF
                </Typography>
                <Button variant="contained" component="label" size="large" sx={{ px: 4, borderRadius: 2 }}>
                    Select File
                    <input type="file" hidden accept="image/*,application/pdf" onChange={handleFileChange} />
                </Button>
            </>
            ) : (
            <Box>
                <InsertDriveFile sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" mb={1}>{file.name}</Typography>
                <Typography variant="caption" display="block" color="text.secondary" mb={3}>
                    Ready for analysis
                </Typography>
                
                <Box display="flex" justifyContent="center" gap={2}>
                    <Button variant="outlined" onClick={() => setFile(null)} disabled={loading}>
                        Change File
                    </Button>
                    <Button 
                        variant="contained" 
                        onClick={handleAnalyze} 
                        disabled={loading}
                        size="large"
                        startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <CheckCircle />}
                    >
                        {loading ? 'Processing AI...' : 'Start Analysis'}
                    </Button>
                </Box>
            </Box>
            )}
        </Box>
        
        {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}
      </Paper>
    </Box>
  );
};

export default Dashboard;