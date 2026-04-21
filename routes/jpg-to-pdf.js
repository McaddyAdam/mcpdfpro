const express = require('express');
const multer = require('multer');
const { PDFDocument } = require('pdf-lib');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/jpg-to-pdf', (req, res) => {
  res.render('jpg-to-pdf', { title: 'JPG to PDF' });
});

router.post('/jpg-to-pdf', upload.array('images', 20), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0)
      return res.render('jpg-to-pdf', { title: 'JPG to PDF', error: 'Please select at least one image.' });

    const pdfDoc = await PDFDocument.create();
    for (const file of req.files) {
      const img = await pdfDoc.embedJpg(file.buffer);
      const page = pdfDoc.addPage([img.width, img.height]);
      page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    }

    const pdfBytes = await pdfDoc.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=converted.pdf');
    res.send(Buffer.from(pdfBytes));
  } catch (err) {
    console.error(err);
    res.render('jpg-to-pdf', { title: 'JPG to PDF', error: `Error: ${err.message}` });
  }
});

module.exports = router;
