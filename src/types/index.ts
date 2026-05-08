export type OutputFormat = 'jpeg' | 'png' | 'webp';

export type ConversionStatus = 'pending' | 'converting' | 'done' | 'error';

export interface ConvertedFile {
  id: string;
  originalFile: File;
  originalSize: number;
  originalWidth?: number;
  originalHeight?: number;
  targetWidth?: number;
  outputBlob: Blob | null;
  outputSize: number;
  outputWidth?: number;
  outputHeight?: number;
  outputFormat: OutputFormat;
  status: ConversionStatus;
  error?: string;
  progress: number;
}

export interface ConversionSettings {
  outputFormat: OutputFormat;
  quality: number;
}

export const ACCEPTED_INPUT_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/avif',
  'image/svg+xml',
  'application/pdf',
];

export const ACCEPTED_EXTENSIONS = '.png,.jpg,.jpeg,.webp,.avif,.svg,.pdf';

export const OUTPUT_FORMAT_LABELS: Record<OutputFormat, string> = {
  jpeg: 'JPG',
  png: 'PNG',
  webp: 'WebP',
};

export const OUTPUT_MIME_TYPES: Record<OutputFormat, string> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export const OUTPUT_EXTENSIONS: Record<OutputFormat, string> = {
  jpeg: '.jpg',
  png: '.png',
  webp: '.webp',
};
