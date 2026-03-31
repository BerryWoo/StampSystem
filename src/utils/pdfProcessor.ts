import { PDFDocument, degrees } from 'pdf-lib';
import { PDFFile, StampImage, AppConfig, CustomStamp } from '../types';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import { MM_TO_POINTS } from '../config/pdf';

export async function processPDFs(
  pdfFiles: PDFFile[],
  stampImage: StampImage | null,
  config: AppConfig,
  customStamps: CustomStamp[],
  outputSuffix: string = '_stamped',
  zipName: string = 'stamped_files.zip',
): Promise<void> {
  const zip = new JSZip();

  for (const pdfFile of pdfFiles) {
    const pdfBytes = await pdfFile.file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(pdfBytes);

    const pages = pdfDoc.getPages();

    if (config.seamStamp.enabled && stampImage) {
      await addSeamStamp(pdfDoc, pages, stampImage, config);
    }

    if (config.normalStamp.enabled && stampImage) {
      await addNormalStamp(pdfDoc, pages, stampImage, config, customStamps);
    }

    const modifiedPdfBytes = await pdfDoc.save();

    const fileName = pdfFile.name.replace('.pdf', `${outputSuffix}.pdf`);

    if (pdfFiles.length === 1) {
      const blob = new Blob([new Uint8Array(modifiedPdfBytes)], { type: 'application/pdf' });
      saveAs(blob, fileName);
    } else {
      zip.file(fileName, modifiedPdfBytes);
    }
  }

  if (pdfFiles.length > 1) {
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    saveAs(zipBlob, zipName);
  }
}

async function addSeamStamp(
  pdfDoc: PDFDocument,
  pages: any[],
  stampImage: StampImage,
  config: AppConfig,
): Promise<void> {
  const totalPages = pages.length;
  const mode = config.seamStamp.mode;
  const maxSplit = config.seamStamp.maxSplit;

  let splitCount: number;
  let targetPages: number[];

  switch (mode) {
    case 'all':
      splitCount = Math.min(totalPages, maxSplit);
      targetPages = Array.from({ length: splitCount }, (_, i) => i);
      break;

    case 'single':
      splitCount = 1;
      targetPages = [0];
      break;

    case 'double':
      splitCount = 2;
      targetPages = [0, Math.min(1, totalPages - 1)];
      break;

    case 'random':
      splitCount = Math.floor(Math.random() * Math.min(totalPages, maxSplit - 1)) + 2;
      targetPages = Array.from({ length: Math.min(splitCount, totalPages) }, (_, i) => i);
      splitCount = targetPages.length;
      break;

    default:
      return;
  }

  if (splitCount <= 0 || targetPages.length === 0) return;

  const img = new Image();
  img.src = stampImage.url;
  await new Promise((resolve) => {
    img.onload = resolve;
  });

  const sliceWidth = img.width / splitCount;
  const sliceCanvases: HTMLCanvasElement[] = [];

  for (let i = 0; i < splitCount; i++) {
    const canvas = document.createElement('canvas');
    canvas.width = sliceWidth;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.drawImage(img, i * sliceWidth, 0, sliceWidth, img.height, 0, 0, sliceWidth, img.height);
    }

    sliceCanvases.push(canvas);
  }

  const stampHeightMm = config.stampConfig.size;
  const stampHeightPoints = mmToPoints(stampHeightMm);
  const aspectRatio = img.width / img.height;
  const stampFullWidthPoints = stampHeightPoints * aspectRatio;
  const sliceWidthPoints = stampFullWidthPoints / splitCount;

  for (let i = 0; i < splitCount; i++) {
    const pageIndex = targetPages[i];
    if (pageIndex >= pages.length) continue;

    const page = pages[pageIndex];
    const pageHeight = page.getHeight();
    const pageWidth = page.getWidth();

    const x = config.seamStamp.position === 'right' ? pageWidth - sliceWidthPoints : 0;
    const y = pageHeight * (1 - config.seamStamp.verticalPercent / 100) - stampHeightPoints / 2;

    const sliceDataUrl = sliceCanvases[i].toDataURL('image/png');
    const sliceBase64 = sliceDataUrl.split(',')[1];
    const sliceBytes = Uint8Array.from(atob(sliceBase64), (c) => c.charCodeAt(0));

    const sliceEmbed = await pdfDoc.embedPng(sliceBytes);

    page.drawImage(sliceEmbed, {
      x,
      y,
      width: sliceWidthPoints,
      height: stampHeightPoints,
      opacity: config.stampConfig.opacity / 100,
      rotate: degrees(config.stampConfig.rotation),
    });
  }
}

async function addNormalStamp(
  pdfDoc: PDFDocument,
  pages: any[],
  stampImage: StampImage,
  config: AppConfig,
  customStamps: CustomStamp[],
): Promise<void> {
  const stampImageBytes = await stampImage.file.arrayBuffer();
  let stampEmbed;

  try {
    stampEmbed = await pdfDoc.embedPng(stampImageBytes);
  } catch {
    stampEmbed = await pdfDoc.embedJpg(stampImageBytes);
  }

  const stampWidthMm = config.stampConfig.size;
  const stampWidthPoints = mmToPoints(stampWidthMm);
  const aspectRatio = stampEmbed.width / stampEmbed.height;
  const stampHeightPoints = stampWidthPoints / aspectRatio;

  if (config.normalStamp.mode === 'custom' && customStamps.length > 0) {
    for (const customStamp of customStamps) {
      const pageIndex = customStamp.pageNumber - 1;
      if (pageIndex < 0 || pageIndex >= pages.length) continue;

      const page = pages[pageIndex];
      const pageHeight = page.getHeight();

      const x = customStamp.x - stampWidthPoints / 2;
      const canvasY = customStamp.y;
      const y = pageHeight - canvasY - stampHeightPoints / 2;

      page.drawImage(stampEmbed, {
        x,
        y,
        width: stampWidthPoints,
        height: stampHeightPoints,
        opacity: config.stampConfig.opacity / 100,
        rotate: degrees(config.stampConfig.rotation),
      });
    }
  } else {
    const pagesToStamp = getPagesToStamp(pages.length, config.normalStamp);

    for (const pageIndex of pagesToStamp) {
      const page = pages[pageIndex];
      const pageWidth = page.getWidth();

      const x = pageWidth - stampWidthPoints - 50;
      const y = 50;

      page.drawImage(stampEmbed, {
        x,
        y,
        width: stampWidthPoints,
        height: stampHeightPoints,
        opacity: config.stampConfig.opacity / 100,
        rotate: degrees(config.stampConfig.rotation),
      });
    }
  }
}

export function getPagesToStamp(
  totalPages: number,
  normalStampConfig: AppConfig['normalStamp'],
): number[] {
  switch (normalStampConfig.mode) {
    case 'none':
      return [];
    case 'first':
      return [0];
    case 'last':
      return [totalPages - 1];
    case 'all':
      return Array.from({ length: totalPages }, (_, i) => i);
    case 'custom':
      if (normalStampConfig.customPages && normalStampConfig.customPages.length > 0) {
        return normalStampConfig.customPages
          .filter((p) => p >= 1 && p <= totalPages)
          .map((p) => p - 1);
      }
      return totalPages > 0 ? [totalPages - 1] : [];
    default:
      return [];
  }
}

export function mmToPoints(mm: number): number {
  return mm * MM_TO_POINTS;
}

export function splitSeamStamp(
  stampImage: HTMLImageElement,
  splitCount: number,
): HTMLCanvasElement[] {
  const slices: HTMLCanvasElement[] = [];
  const sliceHeight = stampImage.height / splitCount;

  for (let i = 0; i < splitCount; i++) {
    const canvas = document.createElement('canvas');
    canvas.width = stampImage.width;
    canvas.height = sliceHeight;

    const context = canvas.getContext('2d');
    if (!context) continue;

    context.drawImage(
      stampImage,
      0,
      i * sliceHeight,
      stampImage.width,
      sliceHeight,
      0,
      0,
      stampImage.width,
      sliceHeight,
    );

    slices.push(canvas);
  }

  return slices;
}
