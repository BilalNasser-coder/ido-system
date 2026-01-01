import { createTheme } from '@mui/material/styles';

/**
 * Global Theme Configuration
 * Fonts: Inter / Roboto
 * Primary Color: #2563eb (Royal Blue)
 */
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2563eb', 
      dark: '#1d4ed8',
      light: '#60a5fa',
    },
    secondary: {
      main: '#475569', 
    },
    background: {
      default: '#f3f4f6', // Light grey background
      paper: '#ffffff',
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.5px' },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          padding: '8px 20px',
          boxShadow: 'none',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
          backgroundColor: '#f8fafc',
          color: '#475569',
          borderBottom: '2px solid #e2e8f0',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
        },
      },
    },
  },
});

export default theme;