const express = require('express');
const multer = require('multer');
const puppeteer = require('puppeteer');
const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/excel-to-pdf', (req, res) => {
  res.render('excel-to-pdf', { title: 'Excel to PDF' });
});

router.post('/excel-to-pdf', upload.single('excelFile'), async (req, res) => {
  try {
    if (!req.file)
      return res.render('excel-to-pdf', { title: 'Excel to PDF', error: 'Please select an Excel file.' });

    // Dynamically require xlsx (add to package.json if not present)
    let XLSX;
    try { XLSX = require('xlsx'); } catch (e) {
      return res.render('excel-to-pdf', { title: 'Excel to PDF', error: 'xlsx package not installed. Run: npm install xlsx' });
    }

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    let html = '<html><head><style>body{font-family:Arial,sans-serif;font-size:12px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:6px 10px}th{background:#f2f2f2}</style></head><body>';

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      html += `<h3>${sheetName}</h3>`;
      html += XLSX.utils.sheet_to_html(sheet, { editable: false });
    }
    html += '</body></html>';

    const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true, landscape: true });
    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=converted.pdf');
    res.send(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.render('excel-to-pdf', { title: 'Excel to PDF', error: `Error: ${err.message}` });
  }
});

module.exports = router;
