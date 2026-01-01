import React, { useState } from 'react';
import { Container, Paper, TextField, Button, Typography, Box, Alert, InputAdornment, IconButton } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { mockApi } from '../services/mockApi';

const Login = () => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      // Call the real backend login
      const response = await mockApi.login({ login, password });
      
      if (response.data.status === "success") {
          // 1. Save Token (الهوية الإلكترونية)
          localStorage.setItem('ido_token', response.data.token);
          // 2. Save User Info
          localStorage.setItem('ido_user', JSON.stringify(response.data.user));
          
          // 3. Go to Dashboard
          navigate('/dashboard');
      } else {
          setError('Unexpected response from server');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Login Failed. Check email/password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 10 }}>
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: '900', color: '#1976d2' }}>
          IDO System
        </Typography>
        <Typography variant="h6" sx={{ mb: 2, color: 'text.secondary' }}>Welcome Back</Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleLogin}>
          <TextField 
            label="Email or Phone" 
            fullWidth 
            margin="normal" 
            required 
            value={login} 
            onChange={(e) => setLogin(e.target.value)} 
          />
          
          <TextField 
            label="Password" 
            type={showPassword ? "text" : "password"} 
            fullWidth 
            margin="normal" 
            required 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }} 
          />
          
          <Button 
            type="submit" 
            fullWidth 
            variant="contained" 
            size="large"
            sx={{ mt: 3, mb: 2, py: 1.5, fontWeight: 'bold' }} 
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Login'}
          </Button>

          <Link to="/register" style={{ textDecoration: 'none', color: '#1976d2', fontWeight: '500' }}>
            Don't have an account? Register
          </Link>
        </Box>
      </Paper>
    </Container>
  );
};

export default Login;