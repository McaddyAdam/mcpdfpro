const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { PDFDocument } = require('pdf-lib');
const router = express.Router();

const upload = multer({ dest: 'uploads/' });

router.get('/compress-pdf', (req, res) => {
  res.render('compress', { title: 'Compress PDF' });
});

router.post('/compress', upload.single('pdfFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.render('compress', { title: 'Compress PDF', error: 'Please select a PDF file to compress.' });
    }

    const pdfBuffer = fs.readFileSync(req.file.path);
    const pdfDoc = await PDFDocument.load(pdfBuffer);

    // Remove metadata to reduce size
    pdfDoc.setTitle('');
    pdfDoc.setAuthor('');
    pdfDoc.setSubject('');
    pdfDoc.setKeywords([]);
    pdfDoc.setProducer('');
    pdfDoc.setCreator('');

    // Save the PDF with reduced metadata
    const compressedPdfBytes = await pdfDoc.save();
    const outputPath = path.join(__dirname, '../compressed.pdf');
    fs.writeFileSync(outputPath, compressedPdfBytes);

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    res.download(outputPath, 'compressed.pdf', (err) => {
      if (err) {
        console.error('Download error:', err);
        return res.status(500).json({ error: 'Failed to download compressed PDF' });
      }
      fs.unlinkSync(outputPath);
    });

  } catch (err) {
    console.error('Compression error:', err);
    // Clean up uploaded file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.render('compress', { title: 'Compress PDF', error: `Error compressing PDF: ${err.message}` });
  }
});

module.exports = router;