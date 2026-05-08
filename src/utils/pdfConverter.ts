import * as pdfjsLib from 'pdfjs-dist';
import type { OutputFormat } from '../types';

// Configure pdf.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

/**
 * Converts a PDF file to images. Each page becomes a separate Blob.
 * For single-page PDFs, returns a single Blob.
 * For multi-page PDFs, returns an array of Blobs.
 */
export async function convertPdf(
  file: File,
  outputFormat: OutputFormat,
  quality: number,
  onProgress?: (progress: number) => void,
): Promise<Blob[]> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const numPages = pdf.numPages;
  const blobs: Blob[] = [];

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const scale = 2; // 2x for better quality
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get canvas context');

    // White background for PDFs
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvas, canvasContext: ctx, viewport }).promise;

    const mimeType = `image/${outputFormat}`;
    const qualityParam = outputFormat === 'png' ? undefined : quality / 100;

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, mimeType, qualityParam);
    });

    if (!blob) throw new Error(`Failed to convert PDF page ${i}`);
    blobs.push(blob);

    if (onProgress) {
      onProgress(Math.round((i / numPages) * 100));
    }
  }

  return blobs;
}
