import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { ThemeProvider, CssBaseline, Container, Box, Chip, Stack, type PaletteMode } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { AutoAwesome, FolderZip, LockOutlined, TuneRounded } from '@mui/icons-material';
import { gsap } from 'gsap';
import { getTheme } from './theme';
import { Header } from './components/Header';
import { DropZone } from './components/DropZone';
import { ConversionSettingsPanel } from './components/ConversionSettings';
import { FileList } from './components/FileList';
import { Footer } from './components/Footer';
import { useImageConverter } from './hooks/useImageConverter';

const META_CHIPS = [
  { label: 'On-device', icon: <LockOutlined /> },
  { label: 'Batch', icon: <AutoAwesome /> },
  { label: 'Resize', icon: <TuneRounded /> },
  { label: 'ZIP', icon: <FolderZip /> },
];

export function App() {
  const appRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<PaletteMode>(() => {
    const saved = localStorage.getItem('fc-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const theme = useMemo(() => getTheme(mode), [mode]);

  const toggleDarkMode = useCallback(() => {
    setMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('fc-theme', next);
      return next;
    });
  }, []);

  const {
    files,
    settings,
    isConverting,
    addFiles,
    convertAll,
    removeFile,
    clearAll,
    downloadFile,
    downloadAll,
    updateSettings,
    changeOutputFormat,
    updateTargetWidth,
  } = useImageConverter();

  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!appRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power2.out' } })
        .fromTo('.app-header', { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 0.42 })
        .fromTo(
          ['#drop-zone', '.converter-meta'],
          { autoAlpha: 0, y: 12, scale: 0.99 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.52, stagger: 0.08 },
          '-=0.12',
        );

      gsap.to('.particle-field', {
        backgroundPosition: '42px 24px, -34px 36px',
        duration: 32,
        ease: 'none',
        repeat: -1,
        yoyo: true,
      });
    }, appRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!appRef.current || files.length === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const selector = gsap.utils.selector(appRef);
    const tween = gsap.fromTo(
      selector('.conversion-settings, .file-row'),
      { autoAlpha: 0, y: 14 },
      { autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.06, ease: 'power2.out' },
    );

    return () => {
      tween.kill();
    };
  }, [files.length]);

  const handleFilesAdded = useCallback(
    (newFiles: File[]) => {
      addFiles(newFiles);
      window.requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    },
    [addFiles],
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        ref={appRef}
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: 'background.default',
          backgroundImage: theme.palette.mode === 'dark'
            ? 'linear-gradient(180deg, #111116 0%, #0B0B0F 48%, #050507 100%)'
            : 'linear-gradient(180deg, #FFFFFF 0%, #F5F5F7 52%, #ECECF1 100%)',
        }}
      >
        <Box
          sx={{
            backgroundColor: theme.palette.background.default,
            backgroundImage: theme.palette.mode === 'dark'
              ? `linear-gradient(180deg, ${alpha('#1D1D1F', 0.9)}, ${alpha('#0B0B0F', 0.98)} 78%)`
              : `linear-gradient(180deg, ${alpha('#FFFFFF', 0.96)}, ${alpha('#F5F5F7', 0.96)} 78%)`,
            pb: { xs: 4, sm: 6 },
            position: 'relative',
            overflow: 'hidden',
            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '100px',
              background: theme.palette.mode === 'dark' 
                ? 'linear-gradient(to bottom, transparent, #0B0B0F)' 
                : 'linear-gradient(to bottom, transparent, #F5F5F7)',
              pointerEvents: 'none',
            }
          }}
        >
          <Box
            className="particle-field"
            aria-hidden="true"
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 0,
              pointerEvents: 'none',
              backgroundImage: `
                radial-gradient(circle, ${alpha(theme.palette.text.primary, theme.palette.mode === 'dark' ? 0.1 : 0.07)} 1px, transparent 1.5px),
                radial-gradient(circle, ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.14 : 0.1)} 1px, transparent 1.5px)
              `,
              backgroundPosition: '0 0, 22px 28px',
              backgroundSize: '42px 42px, 68px 68px',
              maskImage: 'linear-gradient(to bottom, black 0%, black 68%, transparent 100%)',
            }}
          />
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Header darkMode={mode === 'dark'} onToggleDarkMode={toggleDarkMode} />
          </Box>

          <Container
            maxWidth="md"
            sx={{
              position: 'relative',
              zIndex: 1,
              pt: { xs: 4, sm: 6 },
              px: { xs: 2, sm: 3 },
            }}
          >
            <DropZone onFilesAdded={handleFilesAdded} disabled={isConverting} />
            <Stack
              className="converter-meta"
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ mt: 2.5, flexWrap: 'wrap', justifyContent: 'center' }}
            >
              {META_CHIPS.map((chip) => (
                <Chip
                  key={chip.label}
                  icon={chip.icon}
                  label={chip.label}
                  sx={{
                    height: 34,
                    borderRadius: 999,
                    fontWeight: 650,
                    color: theme.palette.text.primary,
                    bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.38 : 0.64),
                    border: `1px solid ${theme.palette.divider}`,
                    backdropFilter: 'blur(18px) saturate(180%)',
                    boxShadow: theme.palette.mode === 'dark'
                      ? '0 10px 28px rgba(0,0,0,0.18)'
                      : '0 10px 28px rgba(0,0,0,0.06)',
                    '& .MuiChip-icon': {
                      color: theme.palette.primary.main,
                      fontSize: 18,
                    },
                  }}
                />
              ))}
            </Stack>
          </Container>
        </Box>

        <Container
          ref={resultsRef}
          maxWidth="md"
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
            py: { xs: 2, sm: 2 },
            px: { xs: 2, sm: 3 },
          }}
        >

          {/* Settings */}
          {files.length > 0 && (
            <ConversionSettingsPanel
              settings={settings}
              onFormatChange={changeOutputFormat}
              onQualityChange={(q) => updateSettings({ quality: q })}
              disabled={isConverting}
            />
          )}

          {/* File list */}
          <FileList
            files={files}
            isConverting={isConverting}
            onConvert={convertAll}
            onDownloadFile={downloadFile}
            onDownloadAll={downloadAll}
            onRemoveFile={removeFile}
            onClearAll={clearAll}
            onWidthChange={updateTargetWidth}
          />
        </Container>

        <Footer />
      </Box>
    </ThemeProvider>
  );
}
