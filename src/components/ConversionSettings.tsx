import {
  Box,
  ToggleButtonGroup,
  ToggleButton,
  Slider,
  Typography,
  useTheme,
  Tooltip,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { TuneRounded } from '@mui/icons-material';
import type { ConversionSettings, OutputFormat } from '../types';
import { OUTPUT_FORMAT_LABELS } from '../types';

interface ConversionSettingsProps {
  settings: ConversionSettings;
  onFormatChange: (format: OutputFormat) => void;
  onQualityChange: (quality: number) => void;
  disabled?: boolean;
}

export function ConversionSettingsPanel({
  settings,
  onFormatChange,
  onQualityChange,
  disabled,
}: ConversionSettingsProps) {
  const theme = useTheme();
  const showQuality = settings.outputFormat !== 'png';

  return (
    <Box
      className="conversion-settings"
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'stretch', sm: 'center' },
        gap: { xs: 2.5, sm: 4 },
        p: { xs: 1.5, sm: 2 },
        borderRadius: 4,
        bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.44 : 0.7),
        border: `1px solid ${theme.palette.divider}`,
        backdropFilter: 'blur(24px) saturate(180%)',
        boxShadow: theme.palette.mode === 'dark'
          ? '0 20px 52px rgba(0,0,0,0.26), 0 1px 0 rgba(255,255,255,0.07) inset'
          : '0 20px 52px rgba(0,0,0,0.08), 0 1px 0 rgba(255,255,255,0.82) inset',
      }}
    >
      {/* Format selector */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <TuneRounded sx={{ color: theme.palette.text.secondary, fontSize: 20 }} />
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
          Convert to:
        </Typography>
        <ToggleButtonGroup
          id="format-selector"
          value={settings.outputFormat}
          exclusive
          onChange={(_e, value) => {
            if (value) onFormatChange(value as OutputFormat);
          }}
            disabled={disabled}
            size="small"
            sx={{
            bgcolor: theme.palette.mode === 'dark' ? alpha('#767680', 0.22) : alpha('#767680', 0.14),
            borderRadius: 2.5,
            p: 0.35,
            border: `1px solid ${theme.palette.divider}`,
            '& .MuiToggleButton-root': {
              px: { xs: 1.4, sm: 2 },
              py: 0.6,
              borderRadius: '9px !important',
              border: '0 !important',
              mx: 0,
              fontSize: '0.8rem',
              fontWeight: 650,
              textTransform: 'none',
              color: theme.palette.text.secondary,
              '&.Mui-selected': {
                bgcolor: theme.palette.primary.main,
                color: '#fff',
                boxShadow: theme.palette.mode === 'dark'
                  ? '0 6px 16px rgba(10,132,255,0.28)'
                  : '0 6px 16px rgba(0,122,255,0.2)',
                '&:hover': {
                  bgcolor: theme.palette.primary.dark,
                },
              },
            },
          }}
        >
          {(Object.keys(OUTPUT_FORMAT_LABELS) as OutputFormat[]).map((format) => (
            <ToggleButton key={format} value={format}>
              {OUTPUT_FORMAT_LABELS[format]}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      {/* Quality slider */}
      {showQuality && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 180 }}>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
            Quality:
          </Typography>
          <Slider
            id="quality-slider"
            value={settings.quality}
            onChange={(_e, value) => onQualityChange(value as number)}
            min={10}
            max={100}
            step={5}
            disabled={disabled}
            valueLabelDisplay="auto"
            valueLabelFormat={(v) => `${v}%`}
            sx={{
              '& .MuiSlider-thumb': {
                width: 18,
                height: 18,
                bgcolor: '#fff',
                border: `1px solid ${alpha('#000', 0.1)}`,
                boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
                '&:hover, &.Mui-focusVisible': {
                  boxShadow: `0 0 0 8px ${
                    theme.palette.mode === 'dark'
                      ? alpha(theme.palette.primary.main, 0.18)
                      : alpha(theme.palette.primary.main, 0.14)
                  }`,
                },
              },
              '& .MuiSlider-track': {
                background: theme.palette.primary.main,
                border: 'none',
              },
              '& .MuiSlider-rail': {
                opacity: 1,
                bgcolor: theme.palette.mode === 'dark' ? alpha('#767680', 0.34) : alpha('#767680', 0.2),
              },
            }}
          />
          <Tooltip title="Lower = smaller file, higher = better quality" arrow>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: theme.palette.primary.main,
                minWidth: 36,
                textAlign: 'right',
              }}
            >
              {settings.quality}%
            </Typography>
          </Tooltip>
        </Box>
      )}
    </Box>
  );
}
