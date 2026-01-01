import React from 'react';
import { Box, Typography } from '@mui/material';

const Logo = ({ color = '#2563eb', size = 30 }) => {
  return (
    <Box display="flex" alignItems="center" gap={1}>
      {/* Graphical Icon (Scan Eye) */}
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 13V10C5 7.23858 7.23858 5 10 5H13" stroke={color} strokeWidth="4" strokeLinecap="round"/>
        <path d="M27 5H30C32.7614 5 35 7.23858 35 10V13" stroke={color} strokeWidth="4" strokeLinecap="round"/>
        <path d="M35 27V30C35 32.7614 32.7614 35 30 35H27" stroke={color} strokeWidth="4" strokeLinecap="round"/>
        <path d="M13 35H10C7.23858 35 5 32.7614 5 30V27" stroke={color} strokeWidth="4" strokeLinecap="round"/>
        <circle cx="20" cy="20" r="6" stroke={color} strokeWidth="3"/>
        <path d="M20 12V16" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M20 24V28" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M12 20H16" stroke={color} strokeWidth="2" strokeLinecap="round"/>
        <path d="M24 20H28" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      </svg>
      
      {/* Text */}
      <Typography variant="h5" fontWeight="800" sx={{ fontFamily: 'Inter', letterSpacing: '-1px', color: '#1e293b' }}>
        iDO
      </Typography>
    </Box>
  );
};

export default Logo;