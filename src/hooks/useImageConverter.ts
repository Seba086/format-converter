import { useState, useCallback, useRef } from 'react';
import type { ConvertedFile, ConversionSettings, OutputFormat } from '../types';
import { convertImage, loadImage } from '../utils/converter';
import { convertPdf } from '../utils/pdfConverter';
import { downloadAllAsZip, downloadSingleFile } from '../utils/zipDownload';

let fileIdCounter = 0;

export function useImageConverter() {
  const [files, setFiles] = useState<ConvertedFile[]>([]);
  const [settings, setSettings] = useState<ConversionSettings>({
    outputFormat: 'webp',
    quality: 85,
  });
  const [isConverting, setIsConverting] = useState(false);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const addFiles = useCallback(async (newFiles: File[]) => {
    const entriesPromise = newFiles.map(async (file) => {
      let originalWidth;
      let originalHeight;

      if (file.type !== 'application/pdf') {
        try {
          const objectUrl = URL.createObjectURL(file);
          const img = await loadImage(objectUrl);
          originalWidth = img.naturalWidth;
          originalHeight = img.naturalHeight;
          URL.revokeObjectURL(objectUrl);
        } catch (e) {
          // ignore
        }
      }

      return {
        id: `file-${++fileIdCounter}`,
        originalFile: file,
        originalSize: file.size,
        originalWidth,
        originalHeight,
        targetWidth: originalWidth ? 1920 : undefined,
        outputBlob: null,
        outputSize: 0,
        outputFormat: settingsRef.current.outputFormat,
        status: 'pending' as const,
        progress: 0,
      } as ConvertedFile;
    });

    const entries = await Promise.all(entriesPromise);
    setFiles((prev) => [...prev, ...entries]);
    return entries;
  }, []);

  const convertAll = useCallback(async () => {
    setIsConverting(true);

    setFiles((prev) =>
      prev.map((f) =>
        f.status === 'pending' || f.status === 'error'
          ? { ...f, status: 'converting' as const, progress: 0, outputFormat: settingsRef.current.outputFormat }
          : f,
      ),
    );

    // Get current files that need conversion
    const currentFiles = await new Promise<ConvertedFile[]>((resolve) => {
      setFiles((prev) => {
        resolve(prev.filter((f) => f.status === 'converting'));
        return prev;
      });
    });

    for (const fileEntry of currentFiles) {
      try {
        const { originalFile } = fileEntry;
        const { outputFormat, quality } = settingsRef.current;
        const isPdf = originalFile.type === 'application/pdf';

        if (isPdf) {
          const blobs = await convertPdf(originalFile, outputFormat, quality, (progress) => {
            setFiles((prev) =>
              prev.map((f) => (f.id === fileEntry.id ? { ...f, progress } : f)),
            );
          });
          // Use first page blob for single-page PDFs
          const mainBlob = blobs[0];
          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileEntry.id
                ? {
                    ...f,
                    status: 'done' as const,
                    outputBlob: mainBlob,
                    outputSize: mainBlob.size,
                    outputFormat,
                    progress: 100,
                  }
                : f,
            ),
          );
        } else {
          setFiles((prev) =>
            prev.map((f) => (f.id === fileEntry.id ? { ...f, progress: 30 } : f)),
          );

          const { blob, width, height } = await convertImage(
            originalFile,
            outputFormat,
            quality,
            fileEntry.targetWidth
          );

          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileEntry.id
                ? {
                    ...f,
                    status: 'done' as const,
                    outputBlob: blob,
                    outputSize: blob.size,
                    outputWidth: width,
                    outputHeight: height,
                    outputFormat,
                    progress: 100,
                  }
                : f,
            ),
          );
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileEntry.id
              ? { ...f, status: 'error' as const, error: errorMsg, progress: 0 }
              : f,
          ),
        );
      }
    }

    setIsConverting(false);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setFiles([]);
  }, []);

  const downloadFile = useCallback((file: ConvertedFile) => {
    downloadSingleFile(file);
  }, []);

  const downloadAll = useCallback(async () => {
    await downloadAllAsZip(files);
  }, [files]);

  const updateSettings = useCallback((newSettings: Partial<ConversionSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  const changeOutputFormat = useCallback((format: OutputFormat) => {
    setSettings((prev) => ({ ...prev, outputFormat: format }));
    // Reset already-converted files to pending so they can be re-converted
    setFiles((prev) =>
      prev.map((f) =>
        f.status === 'done'
          ? { ...f, status: 'pending' as const, outputBlob: null, outputSize: 0, outputWidth: undefined, outputHeight: undefined, progress: 0 }
          : f,
      ),
    );
  }, []);

  const updateTargetWidth = useCallback((id: string, width: number) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, targetWidth: width } : f
      )
    );
  }, []);

  const completedCount = files.filter((f) => f.status === 'done').length;
  const totalSavedBytes = files
    .filter((f) => f.status === 'done')
    .reduce((acc, f) => acc + (f.originalSize - f.outputSize), 0);

  return {
    files,
    settings,
    isConverting,
    completedCount,
    totalSavedBytes,
    addFiles,
    convertAll,
    removeFile,
    clearAll,
    downloadFile,
    downloadAll,
    updateSettings,
    changeOutputFormat,
    updateTargetWidth,
  };
}
