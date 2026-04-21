const express = require('express');
const multer = require('multer');
const { PDFDocument } = require('pdf-lib');
const Jimp = require('jimp');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/tiff-to-pdf', (req, res) => {
  res.render('tiff-to-pdf', { title: 'TIFF to PDF' });
});

router.post('/tiff-to-pdf', upload.array('images', 20), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0)
      return res.render('tiff-to-pdf', { title: 'TIFF to PDF', error: 'Please select at least one TIFF file.' });

    const pdfDoc = await PDFDocument.create();
    for (const file of req.files) {
      const image = await Jimp.read(file.buffer);
      const pngBuffer = await image.getBufferAsync(Jimp.MIME_PNG);
      const img = await pdfDoc.embedPng(pngBuffer);
      const page = pdfDoc.addPage([img.width, img.height]);
      page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    }

    const pdfBytes = await pdfDoc.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=converted.pdf');
    res.send(Buffer.from(pdfBytes));
  } catch (err) {
    console.error(err);
    res.render('tiff-to-pdf', { title: 'TIFF to PDF', error: `Error: ${err.message}` });
  }
});

module.exports = router;
