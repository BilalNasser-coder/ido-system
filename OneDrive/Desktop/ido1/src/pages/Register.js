import React, { useState } from 'react';
import { Container, Paper, TextField, Button, Typography, Box, Alert } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { mockApi } from '../services/mockApi';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', storeName: '', password: '' });
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const response = await mockApi.register(formData);
      localStorage.setItem('ido_token', response.data.token);
      localStorage.setItem('ido_user', JSON.stringify(response.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError('Error registering. Email might be taken.');
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" align="center" sx={{ mb: 3 }}>Create IDO Account</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        <Box component="form" onSubmit={handleRegister}>
          <TextField label="Full Name" fullWidth margin="normal" required 
            onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
          <TextField label="Email" type="email" fullWidth margin="normal" required 
            onChange={(e) => setFormData({...formData, email: e.target.value})} />
          <TextField label="Phone" fullWidth margin="normal" required 
            onChange={(e) => setFormData({...formData, phone: e.target.value})} />
           <TextField label="Store Name" fullWidth margin="normal" required 
            onChange={(e) => setFormData({...formData, storeName: e.target.value})} />
          <TextField label="Password" type="password" fullWidth margin="normal" required 
            onChange={(e) => setFormData({...formData, password: e.target.value})} />
          
          <Button type="submit" fullWidth variant="contained" sx={{ mt: 3 }}>Register</Button>
          
          <Box textAlign="center" mt={2}>
             <Link to="/" style={{ textDecoration: 'none' }}>Back to Login</Link>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default Register;