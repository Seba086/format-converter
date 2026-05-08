import { Box, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FavoriteBorder } from '@mui/icons-material';

export function Footer() {
  const theme = useTheme();

  return (
    <Box
      component="footer"
      sx={{
        mt: 'auto',
        py: 3,
        px: 3,
        textAlign: 'center',
        borderTop: `1px solid ${theme.palette.divider}`,
        bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.28 : 0.42),
        backdropFilter: 'blur(18px) saturate(180%)',
      }}
    >
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.5,
          opacity: 0.7,
        }}
      >
        Made with <FavoriteBorder sx={{ fontSize: 12 }} /> · 100% client-side · Your images never leave your device
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ opacity: 0.5, mt: 0.5, display: 'block' }}>
        Supports PNG, JPG, WebP, AVIF, SVG, and PDF · Free & unlimited
      </Typography>
    </Box>
  );
}
