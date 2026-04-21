const express = require('express');
const multer = require('multer');
const router = express.Router();
const { PDFDocument, rgb } = require('pdf-lib');
const fs = require('fs');
const path = require('path');

// Set up the storage for uploaded files
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Route to display the e-sign form
router.get('/esign-pdf', (req, res) => {
  res.render('esign', { title: 'eSign PDF' });
});

// Route to handle PDF upload and display signing interface
router.post('/esign', upload.single('pdf'), async (req, res) => {
  if (!req.file) {
    res.render('esign', { title: 'eSign PDF', error: 'Please select a PDF file to upload.' });
  } else {
    try {
      const pdfDoc = await PDFDocument.load(req.file.buffer);
      const numPages = pdfDoc.getPageCount();

      // Convert to base64 for display
      const dataUri = `data:application/pdf;base64,${req.file.buffer.toString('base64')}`;

      res.render('esign-editor', {
        title: 'eSign PDF',
        numPages,
        dataUri,
        pdfData: req.file.buffer.toString('base64')
      });
    } catch (err) {
      res.render('esign', { title: 'eSign PDF', error: `Error loading PDF: ${err.message}` });
    }
  }
});

// Route to apply signature(s) to PDF
router.post('/apply-signature', upload.none(), async (req, res) => {
  try {
    const pdfBuffer = Buffer.from(req.body.pdfData, 'base64');
    const pdfDoc = await PDFDocument.load(pdfBuffer);

    // signatures is a JSON array of { signatureData, textSignature, page, x, y, width, height }
    const signatures = JSON.parse(req.body.signatures || '[]');

    for (const sig of signatures) {
      const pageIndex = parseInt(sig.page) - 1;
      const page = pdfDoc.getPage(pageIndex);
      const { width: pageWidth, height: pageHeight } = page.getSize();

      // coordinates are stored as percentages of the displayed canvas
      const x = sig.xPct * pageWidth;
      const y = sig.yPct * pageHeight;
      const width = sig.wPct * pageWidth;
      const height = sig.hPct * pageHeight;

      if (sig.signatureData) {
        const signatureBuffer = Buffer.from(sig.signatureData.split(',')[1], 'base64');
        const mime = sig.signatureMime || 'image/png';
        const signatureImage = mime === 'image/jpeg' || mime === 'image/jpg'
          ? await pdfDoc.embedJpg(signatureBuffer)
          : await pdfDoc.embedPng(signatureBuffer);
        // pdf-lib origin is bottom-left, browser origin is top-left
        page.drawImage(signatureImage, { x, y: pageHeight - y - height, width, height });
      }
    }

    const pdfBytes = await pdfDoc.save();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="signed-document.pdf"');
    res.send(Buffer.from(pdfBytes));

  } catch (err) {
    console.error('Error applying signature:', err);
    res.status(500).json({ error: 'Failed to apply signature' });
  }
});

module.exports = router;