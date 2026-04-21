const express = require('express');
const multer = require('multer');
const puppeteer = require('puppeteer');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/html-to-pdf', (req, res) => {
  res.render('html-to-pdf', { title: 'HTML to PDF' });
});

router.post('/html-to-pdf', upload.single('htmlFile'), async (req, res) => {
  try {
    const htmlContent = req.file
      ? req.file.buffer.toString('utf8')
      : req.body.htmlText;

    if (!htmlContent || !htmlContent.trim())
      return res.render('html-to-pdf', { title: 'HTML to PDF', error: 'Please provide HTML content or upload an HTML file.' });

    const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=converted.pdf');
    res.send(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.render('html-to-pdf', { title: 'HTML to PDF', error: `Error: ${err.message}` });
  }
});

module.exports = router;
