const express = require('express');
const multer = require('multer');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const officegen = require('officegen');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/ppt-to-pdf', (req, res) => {
  res.render('ppt-to-pdf', { title: 'PPT to PDF' });
});

router.post('/ppt-to-pdf', upload.single('pptFile'), async (req, res) => {
  try {
    if (!req.file)
      return res.render('ppt-to-pdf', { title: 'PPT to PDF', error: 'Please select a PowerPoint file.' });

    let JSZip;
    try { JSZip = require('jszip'); } catch (e) {
      return res.render('ppt-to-pdf', { title: 'PPT to PDF', error: 'jszip not installed.' });
    }

    // Extract text from PPTX (zip-based format)
    const zip = await JSZip.loadAsync(req.file.buffer);
    const slideFiles = Object.keys(zip.files).filter(f => f.match(/ppt\/slides\/slide\d+\.xml$/)).sort();

    let html = '<html><head><style>body{font-family:Arial,sans-serif}.slide{page-break-after:always;padding:40px;min-height:500px;border:1px solid #eee;margin-bottom:20px}h2{color:#333}</style></head><body>';

    for (let i = 0; i < slideFiles.length; i++) {
      const content = await zip.files[slideFiles[i]].async('string');
      const text = content.replace(/<a:t>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      html += `<div class="slide"><h2>Slide ${i + 1}</h2><p>${text}</p></div>`;
    }
    html += '</body></html>';

    const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=converted.pdf');
    res.send(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.render('ppt-to-pdf', { title: 'PPT to PDF', error: `Error: ${err.message}` });
  }
});

module.exports = router;
