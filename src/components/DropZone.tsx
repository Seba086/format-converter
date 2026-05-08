import { useCallback, useRef, useState } from 'react';
import { Box, Chip, Stack, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { CloudUpload, InsertDriveFile } from '@mui/icons-material';
import { ACCEPTED_EXTENSIONS, ACCEPTED_INPUT_TYPES } from '../types';

interface DropZoneProps {
  onFilesAdded: (files: File[]) => void;
  disabled?: boolean;
}

const FORMAT_CHIPS = ['PNG', 'JPG', 'WEBP', 'AVIF', 'SVG', 'PDF'];

export function DropZone({ onFilesAdded, disabled }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const theme = useTheme();

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (disabled || !fileList) return;
      const validFiles = Array.from(fileList).filter((file) => {
        return (
          ACCEPTED_INPUT_TYPES.includes(file.type) ||
          file.name.toLowerCase().endsWith('.avif') ||
          file.name.toLowerCase().endsWith('.svg')
        );
      });
      if (validFiles.length > 0) {
        onFilesAdded(validFiles);
      }
    },
    [disabled, onFilesAdded],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setIsDragOver(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setIsDragOver(false);
  }, [disabled]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles],
  );

  const handleClick = useCallback(() => {
    if (disabled) return;
    inputRef.current?.click();
  }, [disabled]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      handleFiles(e.target.files);
      if (inputRef.current) inputRef.current.value = '';
    },
    [handleFiles],
  );

  const isPrimary = isDragOver;
  const borderColor = isPrimary
    ? theme.palette.primary.main
    : alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.46 : 0.42);
  const bgColor = isPrimary
    ? alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.14 : 0.08)
    : alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.48 : 0.54);

  return (
    <Box
      id="drop-zone"
      className="drop-card"
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-disabled={disabled}
      sx={{
        border: `2px dashed ${borderColor}`,
        borderRadius: 5,
        p: { xs: 3.5, sm: 5.5 },
        textAlign: 'center',
        cursor: disabled ? 'default' : 'pointer',
        bgcolor: bgColor,
        backgroundImage: isPrimary
          ? `linear-gradient(180deg, ${alpha(theme.palette.primary.main, 0.1)}, ${alpha(theme.palette.background.paper, 0.52)})`
          : `linear-gradient(180deg, ${alpha('#fff', theme.palette.mode === 'dark' ? 0.05 : 0.64)}, ${alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.42 : 0.34)})`,
        backdropFilter: 'blur(28px) saturate(180%)',
        transition: 'transform 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease, border-color 0.25s ease',
        position: 'relative',
        overflow: 'hidden',
        opacity: disabled ? 0.6 : 1,
        boxShadow: theme.palette.mode === 'dark' 
          ? '0 30px 80px rgba(0, 0, 0, 0.38), 0 1px 0 rgba(255,255,255,0.08) inset' 
          : '0 30px 80px rgba(31, 35, 43, 0.12), 0 1px 0 rgba(255,255,255,0.78) inset',
        '&:hover': disabled
          ? {}
          : {
              borderColor: theme.palette.primary.main,
              bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.58 : 0.7),
              transform: 'translateY(-2px)',
              boxShadow: theme.palette.mode === 'dark' 
                ? '0 34px 86px rgba(0, 0, 0, 0.48), 0 1px 0 rgba(255,255,255,0.1) inset' 
                : '0 34px 86px rgba(31, 35, 43, 0.16), 0 1px 0 rgba(255,255,255,0.9) inset',
            },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: isPrimary
            ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.12)}, transparent 64%)`
            : `radial-gradient(circle at 1px 1px, ${alpha(theme.palette.text.primary, theme.palette.mode === 'dark' ? 0.11 : 0.08)} 1px, transparent 0)`,
          backgroundSize: isPrimary ? '100% 100%' : '22px 22px',
          pointerEvents: 'none',
        },
      }}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_EXTENSIONS}
        onChange={handleInputChange}
        style={{ display: 'none' }}
        id="file-input"
      />

      <Box
        sx={{
          width: 66,
          height: 66,
          borderRadius: 4,
          mx: 'auto',
          mb: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: isPrimary
            ? theme.palette.primary.main
            : theme.palette.mode === 'dark'
              ? alpha(theme.palette.primary.light, 0.16)
              : alpha(theme.palette.primary.main, 0.08),
          border: `1px solid ${alpha(theme.palette.primary.main, 0.16)}`,
          boxShadow: `0 16px 36px ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.18 : 0.12)}`,
          transition: 'all 0.25s ease',
        }}
      >
        {isPrimary ? (
          <InsertDriveFile sx={{ fontSize: 30, color: '#fff' }} />
        ) : (
          <CloudUpload
            sx={{
              fontSize: 30,
              color: theme.palette.primary.main,
            }}
          />
        )}
      </Box>

      <Typography
        variant="h6"
        sx={{
          fontWeight: 600,
          letterSpacing: 0,
          mb: 0.5,
          color: theme.palette.text.primary,
        }}
      >
        {isPrimary ? 'Release to upload!' : 'Drop your images here!'}
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        or click to browse your files
      </Typography>

      <Stack
        direction="row"
        spacing={0.75}
        useFlexGap
        sx={{ mt: 2, flexWrap: 'wrap', justifyContent: 'center' }}
      >
        {FORMAT_CHIPS.map((format) => (
          <Chip
            key={format}
            label={format}
            size="small"
            sx={{
              height: 24,
              borderRadius: 1.5,
              fontSize: '0.68rem',
              fontWeight: 700,
              letterSpacing: 0,
              color: theme.palette.text.secondary,
              bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.38 : 0.62),
              border: `1px solid ${theme.palette.divider}`,
              '& .MuiChip-label': { px: 1 },
            }}
          />
        ))}
      </Stack>
    </Box>
  );
}
