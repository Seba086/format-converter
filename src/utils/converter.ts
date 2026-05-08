import type { OutputFormat } from '../types';

/**
 * Converts a single image file to the target format using the Canvas API.
 * Supports PNG, JPG, WebP, AVIF, and SVG inputs.
 */
export async function convertImage(
  file: File,
  outputFormat: OutputFormat,
  quality: number,
  targetWidth?: number,
  _onProgress?: (progress: number) => void,
): Promise<{ blob: Blob; width: number; height: number }> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImage(objectUrl);
    let width = img.naturalWidth;
    let height = img.naturalHeight;

    if (targetWidth && targetWidth !== width) {
      const scale = targetWidth / width;
      width = targetWidth;
      height = Math.round(height * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get canvas context');

    // For JPG output, fill white background (no transparency)
    if (outputFormat === 'jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(img, 0, 0, width, height);

    const mimeType = `image/${outputFormat}`;
    const qualityParam = outputFormat === 'png' ? undefined : quality / 100;

    const blob = await canvasToBlob(canvas, mimeType, qualityParam);
    if (!blob) throw new Error('Failed to convert image');

    return { blob, width, height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Loads an image from a URL and returns the HTMLImageElement.
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image. The format may not be supported by your browser.'));
    img.src = src;
  });
}

/**
 * Converts a canvas to a Blob using the specified MIME type and quality.
 */
function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob),
      mimeType,
      quality,
    );
  });
}
