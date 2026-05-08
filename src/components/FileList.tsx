import { Box, Button, Typography, useTheme, Divider } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FolderZip, PlayArrow, DeleteSweep } from '@mui/icons-material';
import type { ConvertedFile } from '../types';
import { FileItem } from './FileItem';

interface FileListProps {
  files: ConvertedFile[];
  isConverting: boolean;
  onConvert: () => void;
  onDownloadFile: (file: ConvertedFile) => void;
  onDownloadAll: () => void;
  onRemoveFile: (id: string) => void;
  onClearAll: () => void;
  onWidthChange: (id: string, width: number) => void;
}

export function FileList({
  files,
  isConverting,
  onConvert,
  onDownloadFile,
  onDownloadAll,
  onRemoveFile,
  onClearAll,
  onWidthChange,
}: FileListProps) {
  const theme = useTheme();
  const completedCount = files.filter((f) => f.status === 'done').length;
  const hasPending = files.some((f) => f.status === 'pending' || f.status === 'error');

  if (files.length === 0) return null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Action buttons row */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          p: { xs: 1.25, sm: 1.5 },
          borderRadius: 4,
          bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.36 : 0.6),
          border: `1px solid ${theme.palette.divider}`,
          backdropFilter: 'blur(22px) saturate(180%)',
        }}
      >
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 650 }}>
          {files.length} {files.length === 1 ? 'file' : 'files'} added
          {completedCount > 0 && ` · ${completedCount} converted`}
        </Typography>

        <Box sx={{ display: 'flex', gap: 1 }}>
          {hasPending && (
            <Button
              id="convert-button"
              variant="contained"
              color="primary"
              startIcon={<PlayArrow />}
              onClick={onConvert}
              disabled={isConverting}
              sx={{
                minWidth: 130,
                borderRadius: 999,
              }}
            >
              {isConverting ? 'Converting…' : 'Convert'}
            </Button>
          )}

          {completedCount > 1 && (
            <Button
              id="download-all-button"
              variant="outlined"
              startIcon={<FolderZip />}
              onClick={onDownloadAll}
              sx={{
                borderRadius: 999,
                borderColor: alpha(theme.palette.primary.main, 0.28),
                color: theme.palette.primary.main,
                bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.12 : 0.54),
                '&:hover': {
                  borderColor: alpha(theme.palette.primary.main, 0.5),
                  bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.14 : 0.08),
                },
              }}
            >
              Download ZIP
            </Button>
          )}

          <Button
            id="clear-all-button"
            size="small"
            startIcon={<DeleteSweep />}
            onClick={onClearAll}
            sx={{
              borderRadius: 999,
              color: theme.palette.text.secondary,
              '&:hover': { color: theme.palette.error.main },
            }}
          >
            Clear
          </Button>
        </Box>
      </Box>

      <Divider sx={{ borderColor: theme.palette.divider }} />

      {/* File items */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {files.map((file) => (
          <FileItem
            key={file.id}
            file={file}
            onDownload={onDownloadFile}
            onRemove={onRemoveFile}
            onWidthChange={onWidthChange}
          />
        ))}
      </Box>
    </Box>
  );
}
