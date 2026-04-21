const express = require('express');
const multer = require('multer');
const { PDFDocument } = require('pdf-lib');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/repair-pdf', (req, res) => {
  res.render('repair-pdf', { title: 'Repair PDF' });
});

router.post('/repair-pdf', upload.single('pdfFile'), async (req, res) => {
  try {
    if (!req.file)
      return res.render('repair-pdf', { title: 'Repair PDF', error: 'Please select a PDF file.' });

    const pdfDoc = await PDFDocument.load(req.file.buffer, {
      ignoreEncryption: true,
      throwOnInvalidObject: false,
    });

    const pdfBytes = await pdfDoc.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=repaired.pdf');
    res.send(Buffer.from(pdfBytes));
  } catch (err) {
    console.error(err);
    res.render('repair-pdf', { title: 'Repair PDF', error: `Could not repair PDF: ${err.message}` });
  }
});

module.exports = router;
