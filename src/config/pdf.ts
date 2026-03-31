import * as pdfjsLib from 'pdfjs-dist';
import { env } from './env';

export const MM_TO_POINTS = 72 / 25.4;

let workerInitialized = false;

export function initPdfWorker(): void {
  if (workerInitialized) return;

  if (env.pdfWorkerUrl) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = env.pdfWorkerUrl;
  } else {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      '../../node_modules/pdfjs-dist/build/pdf.worker.min.js',
      import.meta.url,
    ).toString();
  }
  workerInitialized = true;
}
