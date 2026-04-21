const express = require('express');
const multer = require('multer');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/txt-to-pdf', (req, res) => {
  res.render('txt-to-pdf', { title: 'Text to PDF' });
});

router.post('/txt-to-pdf', upload.single('txtFile'), async (req, res) => {
  try {
    const text = req.file
      ? req.file.buffer.toString('utf8')
      : req.body.textContent;

    if (!text || !text.trim())
      return res.render('txt-to-pdf', { title: 'Text to PDF', error: 'Please provide text content or upload a text file.' });

    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontSize = 12;
    const margin = 50;
    const lineHeight = fontSize * 1.4;

    const pageWidth = 595;
    const pageHeight = 842;
    const maxWidth = pageWidth - margin * 2;

    const lines = [];
    for (const rawLine of text.split('\n')) {
      const words = rawLine.split(' ');
      let current = '';
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (font.widthOfTextAtSize(test, fontSize) > maxWidth) {
          lines.push(current);
          current = word;
        } else {
          current = test;
        }
      }
      lines.push(current);
    }

    let page = pdfDoc.addPage([pageWidth, pageHeight]);
    let y = pageHeight - margin;

    for (const line of lines) {
      if (y < margin) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        y = pageHeight - margin;
      }
      page.drawText(line, { x: margin, y, size: fontSize, font, color: rgb(0, 0, 0) });
      y -= lineHeight;
    }

    const pdfBytes = await pdfDoc.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=converted.pdf');
    res.send(Buffer.from(pdfBytes));
  } catch (err) {
    console.error(err);
    res.render('txt-to-pdf', { title: 'Text to PDF', error: `Error: ${err.message}` });
  }
});

module.exports = router;
