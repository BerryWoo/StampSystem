import { PDFDocument } from 'pdf-lib';
import { writeFileSync } from 'fs';

async function generateSamplePdf() {
  const pdfDoc = await PDFDocument.create();

  for (let i = 0; i < 3; i++) {
    const page = pdfDoc.addPage([595.28, 841.89]);
    page.drawText(`Page ${i + 1}`, {
      x: 250,
      y: 400,
      size: 24,
    });
  }

  const pdfBytes = await pdfDoc.save();
  writeFileSync('e2e/fixtures/sample.pdf', pdfBytes);
  console.log('Generated e2e/fixtures/sample.pdf');
}

generateSamplePdf().catch(console.error);
