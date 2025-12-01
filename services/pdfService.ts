import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { Annotation, ToolType } from '../types';

export const savePdf = async (fileBuffer: ArrayBuffer, annotations: Annotation[]): Promise<Uint8Array> => {
  const pdfDoc = await PDFDocument.load(fileBuffer);
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();

  for (const ann of annotations) {
    if (ann.pageIndex < 0 || ann.pageIndex >= pages.length) continue;

    const page = pages[ann.pageIndex];
    const { width, height } = page.getSize();
    
    // Convert normalized coordinates back to PDF coordinates
    // PDF coordinates start at bottom-left.
    // Our normalized Y starts at top-left.
    const x = ann.x * width;
    const y = height - (ann.y * height);

    if (ann.type === ToolType.TEXT && ann.content) {
      const fontSize = 12; // Default size matching UI
      // Adjust y to baseline mostly
      page.drawText(ann.content, {
        x: x,
        y: y - fontSize + 2, // Slight adjustment for baseline alignment
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 0),
      });
    } else if (ann.type === ToolType.CHECKMARK) {
      // Draw a simple checkmark using lines or a specific character if font supports it.
      // Using ZapfDingbats is an option, but drawing lines is safer for basic fonts.
      // Let's draw two lines for a checkmark.
      const size = 16;
      
      // Draw checkmark path
      page.drawLine({
        start: { x: x, y: y - (size / 2) },
        end: { x: x + (size / 3), y: y - size },
        thickness: 2,
        color: rgb(0, 0, 0.8), // Blue-ish check
      });
      page.drawLine({
        start: { x: x + (size / 3), y: y - size },
        end: { x: x + size, y: y },
        thickness: 2,
        color: rgb(0, 0, 0.8),
      });
    }
  }

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
};
