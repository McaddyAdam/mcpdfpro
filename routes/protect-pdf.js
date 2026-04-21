const express = require('express');
const multer = require('multer');
const { PDFDocument } = require('pdf-lib');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/protect-pdf', (req, res) => {
  res.render('protect-pdf', { title: 'Protect PDF' });
});

router.post('/protect-pdf', upload.single('pdfFile'), async (req, res) => {
  try {
    if (!req.file) return res.render('protect-pdf', { title: 'Protect PDF', error: 'Please select a PDF file.' });

    const password = req.body.password;
    if (!password) return res.render('protect-pdf', { title: 'Protect PDF', error: 'Please enter a password.' });

    const pdfDoc = await PDFDocument.load(req.file.buffer);
    const pdfBytes = await pdfDoc.save({
      userPassword: password,
      ownerPassword: password + '_owner',
      permissions: {
        printing: 'lowResolution',
        modifying: false,
        copying: false,
        annotating: false,
        fillingForms: true,
        contentAccessibility: true,
        documentAssembly: false,
      },
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=protected.pdf');
    res.send(Buffer.from(pdfBytes));
  } catch (err) {
    console.error(err);
    res.render('protect-pdf', { title: 'Protect PDF', error: `Error: ${err.message}` });
  }
});

module.exports = router;
