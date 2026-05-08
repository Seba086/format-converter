import {
  AppBar,
  Toolbar,
  IconButton,
  Box,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { DarkMode, LightMode } from '@mui/icons-material';
import logo from '../assets/convertio.svg';

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export function Header({ darkMode, onToggleDarkMode }: HeaderProps) {
  const theme = useTheme();

  return (
    <AppBar
      className="app-header"
      position="static"
      elevation={0}
      sx={{
        backgroundColor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.58 : 0.72),
        borderBottom: `1px solid ${theme.palette.divider}`,
        backdropFilter: 'blur(24px) saturate(180%)',
        boxShadow: theme.palette.mode === 'dark'
          ? '0 1px 0 rgba(255,255,255,0.04) inset'
          : '0 1px 0 rgba(255,255,255,0.7) inset',
      }}
    >
      <Toolbar
        sx={{
          width: { xs: 'calc(100% - 32px)', sm: '85%' },
          maxWidth: 1440,
          minHeight: { xs: 64, sm: 72 },
          mx: 'auto',
          px: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2.5 }, flexGrow: 1, minWidth: 0 }}>
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 0.9, mr: 0.5 }}>
            {['#FF5F57', '#FFBD2E', '#28C840'].map((color) => (
              <Box
                key={color}
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  bgcolor: color,
                  boxShadow: '0 0 0 1px rgba(0,0,0,0.08) inset',
                }}
              />
            ))}
          </Box>
          <Box
            component="img"
            src={logo}
            alt="Format Converter"
            sx={{
              display: 'block',
              width: { xs: 150, sm: 180 },
              height: 'auto',
              flexShrink: 0,
              filter: theme.palette.mode === 'dark' ? 'brightness(1.18) saturate(0.78)' : 'saturate(0.72)',
            }}
          />
        </Box>

        <IconButton
          id="dark-mode-toggle"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          sx={{
            color: theme.palette.text.secondary,
            width: 40,
            height: 40,
            bgcolor: theme.palette.mode === 'dark' ? alpha('#fff', 0.08) : alpha('#fff', 0.76),
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 999,
            boxShadow: theme.palette.mode === 'dark'
              ? '0 12px 26px rgba(0,0,0,0.22)'
              : '0 12px 26px rgba(0,0,0,0.08)',
            transition: 'transform 180ms ease, background-color 180ms ease, box-shadow 180ms ease',
            '&:hover': {
              bgcolor: theme.palette.mode === 'dark' ? alpha('#fff', 0.12) : '#fff',
              transform: 'translateY(-1px)',
            },
          }}
        >
          {darkMode ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
        </IconButton>
      </Toolbar>
    </AppBar>
  );
}
