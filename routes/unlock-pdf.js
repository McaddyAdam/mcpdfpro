const express = require('express');
const multer = require('multer');
const { PDFDocument } = require('pdf-lib');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/unlock-pdf', (req, res) => {
  res.render('unlock-pdf', { title: 'Unlock PDF' });
});

router.post('/unlock-pdf', upload.single('pdfFile'), async (req, res) => {
  try {
    if (!req.file) return res.render('unlock-pdf', { title: 'Unlock PDF', error: 'Please select a PDF file.' });

    const password = req.body.password || '';
    const pdfDoc = await PDFDocument.load(req.file.buffer, {
      password,
      ignoreEncryption: false,
    });

    const pdfBytes = await pdfDoc.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=unlocked.pdf');
    res.send(Buffer.from(pdfBytes));
  } catch (err) {
    console.error(err);
    const msg = err.message && err.message.includes('password')
      ? 'Incorrect password. Please try again.'
      : `Error unlocking PDF: ${err.message}`;
    res.render('unlock-pdf', { title: 'Unlock PDF', error: msg });
  }
});

module.exports = router;
