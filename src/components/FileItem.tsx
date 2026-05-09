import {
  Box,
  Typography,
  IconButton,
  LinearProgress,
  Chip,
  useTheme,
  Tooltip,
  Slider,
  Select,
  MenuItem,
  Input,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  Download,
  Close,
  CheckCircle,
  ErrorOutlineRounded,
  HourglassEmpty,
  ImageOutlined,
  PictureAsPdf,
} from '@mui/icons-material';
import type { ConvertedFile } from '../types';
import { OUTPUT_FORMAT_LABELS } from '../types';

interface FileItemProps {
  file: ConvertedFile;
  onDownload: (file: ConvertedFile) => void;
  onRemove: (id: string) => void;
  onWidthChange: (id: string, width: number) => void;
}

function formatSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function getSavingsPercent(original: number, output: number): number {
  if (original === 0) return 0;
  return Math.round(((original - output) / original) * 100);
}

const WIDTH_PRESETS = [
  { label: 'HD', value: 1280 },
  { label: 'FullHD', value: 1920 },
  { label: '2K', value: 2560 },
  { label: '4K', value: 3840 },
];

const ORIGINAL_WIDTH_VALUE = 'original';
const CUSTOM_WIDTH_VALUE = 'custom';
const ORIGINAL_WIDTH_LABEL = 'Tamaño orig.';

export function FileItem({ file, onDownload, onRemove, onWidthChange }: FileItemProps) {
  const theme = useTheme();
  const isPdf = file.originalFile.type === 'application/pdf';
  const savings = file.status === 'done' ? getSavingsPercent(file.originalSize, file.outputSize) : 0;
  const grew = savings < 0;
  const selectedWidth = file.originalWidth ? (file.targetWidth ?? file.originalWidth) : undefined;
  const resolutionSelectValue =
    selectedWidth && file.originalWidth
      ? selectedWidth === file.originalWidth
        ? ORIGINAL_WIDTH_VALUE
        : WIDTH_PRESETS.some((p) => p.value === selectedWidth)
          ? selectedWidth
          : CUSTOM_WIDTH_VALUE
      : CUSTOM_WIDTH_VALUE;

  return (
    <Box
      className="file-row"
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: { xs: 'wrap', sm: 'nowrap' },
        gap: { xs: 1.5, sm: 2 },
        p: { xs: 1.5, sm: 1.75 },
        borderRadius: 4,
        bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.4 : 0.72),
        border: `1px solid ${theme.palette.divider}`,
        backdropFilter: 'blur(20px) saturate(180%)',
        boxShadow: theme.palette.mode === 'dark'
          ? '0 16px 44px rgba(0,0,0,0.22), 0 1px 0 rgba(255,255,255,0.06) inset'
          : '0 16px 44px rgba(0,0,0,0.07), 0 1px 0 rgba(255,255,255,0.86) inset',
        transition: 'transform 180ms ease, border-color 180ms ease, background-color 180ms ease',
        '&:hover': {
          transform: 'translateY(-1px)',
          bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.5 : 0.82),
          borderColor: alpha(theme.palette.primary.main, 0.28),
        },
      }}
    >
      {/* File icon */}
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: isPdf
            ? alpha(theme.palette.error.main, 0.12)
            : theme.palette.mode === 'dark'
              ? alpha(theme.palette.primary.main, 0.16)
              : alpha(theme.palette.primary.main, 0.09),
          border: `1px solid ${theme.palette.divider}`,
          flexShrink: 0,
        }}
      >
        {isPdf ? (
          <PictureAsPdf sx={{ fontSize: 20, color: theme.palette.error.main }} />
        ) : (
          <ImageOutlined sx={{ fontSize: 20, color: theme.palette.primary.main }} />
        )}
      </Box>

      {/* File info */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 500,
            color: theme.palette.text.primary,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {file.originalFile.name}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.3 }}>
          <Typography variant="caption" color="text.secondary">
            {formatSize(file.originalSize)}
            {file.originalWidth && ` (${file.originalWidth}×${file.originalHeight})`}
          </Typography>

          {file.status === 'done' && (
            <>
              <Typography variant="caption" color="text.secondary">→</Typography>
              <Typography
                variant="caption"
                sx={{ fontWeight: 600, color: grew ? theme.palette.error.main : theme.palette.success.main }}
              >
                {formatSize(file.outputSize)}
                {file.outputWidth && ` (${file.outputWidth}×${file.outputHeight})`}
              </Typography>
              <Chip
                label={grew ? `+${Math.abs(savings)}%` : `-${savings}%`}
                size="small"
                sx={{
                  height: 18,
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  bgcolor: grew
                    ? alpha(theme.palette.error.main, 0.12)
                    : alpha(theme.palette.success.main, 0.12),
                  color: grew ? theme.palette.error.main : theme.palette.success.main,
                  '& .MuiChip-label': { px: 0.8 },
                }}
              />
            </>
          )}
        </Box>

        {file.status === 'pending' && file.originalWidth && (
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1, sm: 2 }, mt: 1, px: 0.5 }}>
            <Select
              size="small"
              value={resolutionSelectValue}
              onChange={(e) => {
                const val = e.target.value;
                if (val === ORIGINAL_WIDTH_VALUE) {
                  if (file.originalWidth) {
                    onWidthChange(file.id, file.originalWidth);
                  }
                } else if (val !== CUSTOM_WIDTH_VALUE) {
                  onWidthChange(file.id, Number(val));
                }
              }}
              sx={{
                height: 28,
                fontSize: '0.75rem',
                fontWeight: 650,
                minWidth: 96,
                borderRadius: 2,
                bgcolor: theme.palette.mode === 'dark' ? alpha('#767680', 0.2) : alpha('#767680', 0.12),
                '& fieldset': { borderColor: `${theme.palette.divider} !important` },
                '& .MuiSelect-select': { py: 0, px: 1, display: 'flex', alignItems: 'center' },
              }}
            >
              <MenuItem value={ORIGINAL_WIDTH_VALUE} sx={{ fontSize: '0.75rem' }}>
                {ORIGINAL_WIDTH_LABEL}
              </MenuItem>
              <MenuItem value={CUSTOM_WIDTH_VALUE} sx={{ fontSize: '0.75rem', display: 'none' }}>
                Custom
              </MenuItem>
              {WIDTH_PRESETS.map((p) => (
                <MenuItem key={p.value} value={p.value} sx={{ fontSize: '0.75rem' }}>
                  {p.label}
                </MenuItem>
              ))}
            </Select>

            <Slider
              size="small"
              value={selectedWidth || file.originalWidth}
              min={Math.max(10, Math.round(file.originalWidth * 0.1))}
              max={Math.max(file.originalWidth, 3840)}
              onChange={(_e, val) => onWidthChange(file.id, val as number)}
              valueLabelDisplay="auto"
              sx={{
                py: 1,
                flex: '1 1 150px',
                maxWidth: { xs: '100%', sm: 180 },
                minWidth: 140,
                '& .MuiSlider-track': {
                  bgcolor: theme.palette.primary.main,
                  border: 'none',
                },
                '& .MuiSlider-rail': {
                  bgcolor: theme.palette.mode === 'dark' ? alpha('#767680', 0.34) : alpha('#767680', 0.2),
                  opacity: 1,
                },
                '& .MuiSlider-thumb': {
                  width: 16,
                  height: 16,
                  bgcolor: '#fff',
                  border: `1px solid ${alpha('#000', 0.1)}`,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
                },
              }}
            />

            <Input
              value={selectedWidth || file.originalWidth}
              size="small"
              onChange={(e) => {
                const val = Number(e.target.value);
                if (!isNaN(val) && val > 0) {
                  onWidthChange(file.id, val);
                }
              }}
              inputProps={{
                step: 10,
                min: 10,
                max: Math.max(file.originalWidth, 3840),
                type: 'number',
                style: {
                  width: '100%',
                  textAlign: 'right',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  padding: '3px 6px',
                },
              }}
              sx={{
                width: 86,
                minWidth: 86,
                '&::after, &::before': { display: 'none' },
                bgcolor: theme.palette.mode === 'dark' ? alpha('#767680', 0.22) : alpha('#767680', 0.12),
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 2,
                px: 0.5,
                py: 0.25,
              }}
            />
            <Typography variant="caption" color="text.secondary">
              px
            </Typography>
          </Box>
        )}

        {file.status === 'converting' && (
          <LinearProgress
            variant={file.progress > 0 ? 'determinate' : 'indeterminate'}
            value={file.progress}
            sx={{
              mt: 0.8,
              height: 3,
              borderRadius: 2,
              bgcolor: theme.palette.divider,
              '& .MuiLinearProgress-bar': {
                background: theme.palette.primary.main,
                borderRadius: 2,
              },
            }}
          />
        )}
      </Box>

      {/* Status / format chip */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
        {file.status === 'done' && (
          <Chip
            label={OUTPUT_FORMAT_LABELS[file.outputFormat]}
            size="small"
            sx={{
              height: 22,
              fontSize: '0.7rem',
              fontWeight: 600,
              bgcolor: alpha(theme.palette.primary.main, 0.12),
              color: theme.palette.primary.main,
            }}
          />
        )}
      </Box>

      {/* Status icon */}
      <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
        {file.status === 'pending' && (
          <Tooltip title="Pending conversion">
            <HourglassEmpty sx={{ fontSize: 18, color: theme.palette.text.secondary, opacity: 0.5 }} />
          </Tooltip>
        )}
        {file.status === 'done' && (
          <CheckCircle sx={{ fontSize: 18, color: theme.palette.success.main }} />
        )}
        {file.status === 'error' && (
          <Tooltip title={file.error || 'Conversion failed'}>
            <ErrorOutlineRounded sx={{ fontSize: 18, color: theme.palette.error.main }} />
          </Tooltip>
        )}
      </Box>

      {/* Action buttons */}
      {file.status === 'done' && (
        <Tooltip title="Download">
          <IconButton
            size="small"
            onClick={() => onDownload(file)}
            sx={{
              color: theme.palette.primary.main,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              border: `1px solid ${alpha(theme.palette.primary.main, 0.16)}`,
              '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.16) },
            }}
          >
            <Download fontSize="small" />
          </IconButton>
        </Tooltip>
      )}

      <Tooltip title="Remove">
        <IconButton
          size="small"
          onClick={() => onRemove(file.id)}
          sx={{
            color: theme.palette.text.secondary,
            opacity: 0.5,
            '&:hover': { opacity: 1, color: theme.palette.error.main },
          }}
        >
          <Close sx={{ fontSize: 16 }} />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
