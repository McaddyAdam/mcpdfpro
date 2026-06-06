const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const { PDFDocument } = require('pdf-lib');
const app = express();

// Set up the storage for uploaded files
const storage = multer.memoryStorage();
const upload = multer({ storage });

const annotationsDir = path.join(__dirname, '..', 'uploads', 'annotations');

function ensureAnnotationsDir() {
  if (!fs.existsSync(annotationsDir)) {
    fs.mkdirSync(annotationsDir, { recursive: true });
  }
}

function isValidHash(hash) {
  return typeof hash === 'string' && /^[a-f0-9]{64}$/i.test(hash);
}

function annotationPath(hash) {
  return path.join(annotationsDir, `${hash}.json`);
}

// Route to display the form for uploading PDF files
router.get('/pdfeditor', (req, res) => {
  res.render('pdfeditor', { title: 'PDF Editor' });
});

router.get('/editor/annotations/:hash', (req, res) => {
  const hash = req.params.hash;
  if (!isValidHash(hash)) {
    return res.status(400).json({ success: false, error: 'Invalid file hash.' });
  }

  try {
    const jsonPath = annotationPath(hash);
    if (!fs.existsSync(jsonPath)) {
      return res.json({ success: true, found: false });
    }

    const payload = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    return res.json({ success: true, found: true, data: payload });
  } catch (err) {
    console.error('annotation load error', err);
    return res.status(500).json({ success: false, error: 'Could not load annotations.' });
  }
});

router.post('/editor/annotations/:hash', (req, res) => {
  const hash = req.params.hash;
  if (!isValidHash(hash)) {
    return res.status(400).json({ success: false, error: 'Invalid file hash.' });
  }

  try {
    ensureAnnotationsDir();
    const body = req.body || {};
    const payload = {
      hash,
      filename: body.filename || null,
      pages: Array.isArray(body.pages) ? body.pages : [],
      savedAt: new Date().toISOString(),
      user: req.session.user ? { email: req.session.user.email || null, uid: req.session.user.uid || null } : null
    };

    fs.writeFileSync(annotationPath(hash), JSON.stringify(payload, null, 2));
    return res.json({ success: true, hash, savedAt: payload.savedAt });
  } catch (err) {
    console.error('annotation save error', err);
    return res.status(500).json({ success: false, error: 'Could not save annotations.' });
  }
});

// Route to handle the form submission and display the PDF editor
router.post('/editor', upload.single('pdf'), async (req, res) => {
  if (!req.file) {
    // If no file is uploaded, show an error message
    res.render('editor', { title: 'PDF Editor', error: 'Please select a PDF file to upload.' });
  } else {
    try {
      // Load the uploaded PDF file using pdf-lib
      const pdfDoc = await PDFDocument.load(req.file.buffer);

      // Get the number of pages in the PDF document
      const numPages = pdfDoc.getPageCount();

      // Embed the PDF file in the HTML response using a data URI scheme
      const dataUri = `data:application/pdf;base64,${req.file.buffer.toString('base64')}`;
      const fileHash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');
      res.render('main-editor', {
        title: 'PDF Editor',
        numPages,
        dataUri,
        fileHash,
        originalName: req.file.originalname
      });
    } catch (err) {
      // If there is an error loading the PDF document, show an error message
      res.render('editor', { title: 'PDF Editor', error: `Error loading PDF file: ${err.message}` });
    }
  }
});

module.exports = router;
