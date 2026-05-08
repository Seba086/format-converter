import { createTheme, type PaletteMode } from '@mui/material';

export function getTheme(mode: PaletteMode) {
  return createTheme({
    palette: {
      mode,
      ...(mode === 'light'
        ? {
            primary: { main: '#007AFF', light: '#5AC8FA', dark: '#0051D5' },
            secondary: { main: '#34C759', light: '#8FD98B', dark: '#248A3D' },
            background: { default: '#F5F5F7', paper: '#FFFFFF' },
            text: { primary: '#1D1D1F', secondary: '#6E6E73' },
            error: { main: '#FF3B30' },
            success: { main: '#34C759' },
            divider: 'rgba(60, 60, 67, 0.14)',
          }
        : {
            primary: { main: '#0A84FF', light: '#64D2FF', dark: '#409CFF' },
            secondary: { main: '#30D158', light: '#66D981', dark: '#32A852' },
            background: { default: '#0B0B0F', paper: '#1C1C1E' },
            text: { primary: '#F5F5F7', secondary: '#A1A1A6' },
            error: { main: '#FF453A' },
            success: { main: '#30D158' },
            divider: 'rgba(235, 235, 245, 0.12)',
          }),
    },
    typography: {
      fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI', Roboto, sans-serif",
      h4: { fontWeight: 700, letterSpacing: 0 },
      h6: { fontWeight: 650, letterSpacing: 0 },
      body1: { fontSize: '0.95rem' },
      body2: { fontSize: '0.85rem' },
      button: { textTransform: 'none' as const, fontWeight: 600 },
    },
    shape: { borderRadius: 14 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            overscrollBehavior: 'none',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            padding: '9px 18px',
            boxShadow: 'none',
            letterSpacing: 0,
            '&:hover': { boxShadow: 'none' },
          },
        },
        variants: [
          {
            props: { variant: 'contained', color: 'primary' },
            style: {
              background: mode === 'dark' ? '#0A84FF' : '#007AFF',
              color: '#fff',
              '&:hover': {
                background: mode === 'dark' ? '#409CFF' : '#0051D5',
              },
            },
          },
        ],
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            borderColor: mode === 'dark' ? 'rgba(235, 235, 245, 0.12)' : 'rgba(60, 60, 67, 0.12)',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            fontWeight: 600,
          },
        },
      },
    },
  });
}
