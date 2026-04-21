const express = require('express');
const multer = require('multer');
const { PDFDocument, rgb } = require('pdf-lib');
const pdfParse = require('pdf-parse');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/redact-pdf', (req, res) => {
  res.render('redact-pdf', { title: 'Redact PDF' });
});

// Redact by drawing black rectangles over specified regions (page, x, y, w, h)
router.post('/redact-pdf', upload.single('pdfFile'), async (req, res) => {
  try {
    if (!req.file)
      return res.render('redact-pdf', { title: 'Redact PDF', error: 'Please select a PDF file.' });

    const pdfDoc = await PDFDocument.load(req.file.buffer);
    const pages = pdfDoc.getPages();

    // Parse redaction zones: JSON array [{page,x,y,width,height}]
    let zones = [];
    try {
      zones = JSON.parse(req.body.zones || '[]');
    } catch (e) {
      return res.render('redact-pdf', { title: 'Redact PDF', error: 'Invalid redaction zones format.' });
    }

    for (const zone of zones) {
      const pageIndex = (parseInt(zone.page) || 1) - 1;
      if (pageIndex < 0 || pageIndex >= pages.length) continue;
      const page = pages[pageIndex];
      const { height } = page.getSize();
      page.drawRectangle({
        x: parseFloat(zone.x) || 0,
        y: height - (parseFloat(zone.y) || 0) - (parseFloat(zone.height) || 20),
        width: parseFloat(zone.width) || 100,
        height: parseFloat(zone.height) || 20,
        color: rgb(0, 0, 0),
        opacity: 1,
      });
    }

    const pdfBytes = await pdfDoc.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=redacted.pdf');
    res.send(Buffer.from(pdfBytes));
  } catch (err) {
    console.error(err);
    res.render('redact-pdf', { title: 'Redact PDF', error: `Error: ${err.message}` });
  }
});

module.exports = router;
