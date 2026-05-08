import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { ConvertedFile } from '../types';
import { OUTPUT_EXTENSIONS } from '../types';

/**
 * Downloads all converted files as a single ZIP archive.
 */
export async function downloadAllAsZip(files: ConvertedFile[]): Promise<void> {
  const zip = new JSZip();
  const completedFiles = files.filter((f) => f.status === 'done' && f.outputBlob);

  if (completedFiles.length === 0) {
    throw new Error('No converted files to download');
  }

  completedFiles.forEach((file) => {
    const ext = OUTPUT_EXTENSIONS[file.outputFormat];
    const baseName = file.originalFile.name.replace(/\.[^.]+$/, '');
    const fileName = `${baseName}${ext}`;
    zip.file(fileName, file.outputBlob!);
  });

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  saveAs(zipBlob, 'converted-images.zip');
}

/**
 * Downloads a single converted file.
 */
export function downloadSingleFile(file: ConvertedFile): void {
  if (!file.outputBlob) return;
  const ext = OUTPUT_EXTENSIONS[file.outputFormat];
  const baseName = file.originalFile.name.replace(/\.[^.]+$/, '');
  saveAs(file.outputBlob, `${baseName}${ext}`);
}
