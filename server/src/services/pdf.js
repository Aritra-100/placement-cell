import PDFDocument from 'pdfkit';

const MAX_CHARS = 200_000;

// Builds a simple A4 PDF (title + text) and resolves with a Buffer.

export function generatePDF(title, content) {
  if (typeof title !== 'string' || !title.trim()) throw new Error('A valid PDF title is required');
  if (typeof content !== 'string' || !content.trim()) throw new Error('PDF content must be a non-empty string');
  if (content.length > MAX_CHARS) throw new Error('PDF content is too long');

  const clean = (s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50, bufferPages: true });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.font('Helvetica-Bold').fontSize(20).text(clean(title), { align: 'center' });
    doc.moveDown(2);
    doc.font('Helvetica').fontSize(12).text(clean(content), { align: 'left', lineGap: 5 });

    // page numbers
    const { start, count } = doc.bufferedPageRange();
    for (let i = start; i < start + count; i += 1) {
      doc.switchToPage(i);
      doc.font('Helvetica').fontSize(9).text(`Page ${i + 1} of ${count}`, 50, doc.page.height - 40, { align: 'center', lineBreak: false });
    }
    doc.end();
  });
}