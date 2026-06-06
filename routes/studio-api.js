const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { requireAuth } = require('../middleware/auth');

// GET /studio/annotations?hash=...  -> returns saved annotations for hash
router.get('/annotations', (req, res) => {
  try {
    const hash = req.query.hash;
    if (!hash) return res.status(400).json({ success: false, error: 'missing hash' });
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    const jsonPath = path.join(uploadsDir, `annotations-${hash}.json`);
    if (!fs.existsSync(jsonPath)) return res.json({ success: false, found: false });
    const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    return res.json({ success: true, found: true, data });
  } catch (err) {
    console.error('annotations get error', err);
    res.status(500).json({ success: false, error: String(err) });
  }
});

// POST /studio/annotations -> save annotations; if body.hash present, use it as key
router.post('/annotations', (req, res) => {
  try {
    const body = req.body || {};
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

    const hash = body.hash || (`${Date.now()}`);
    const jsonPath = path.join(uploadsDir, `annotations-${hash}.json`);
    const payloadToSave = { user: req.session.user || null, hash, annotations: body.annotations || {}, filename: body.filename || null, savedAt: new Date().toISOString() };
    fs.writeFileSync(jsonPath, JSON.stringify(payloadToSave, null, 2));

    // If imageData present, save as PNG keyed by hash
    if (body.imageData && body.imageData.startsWith('data:image/png;base64,')) {
      const b64 = body.imageData.replace('data:image/png;base64,', '');
      const imgPath = path.join(uploadsDir, `annot-${hash}.png`);
      fs.writeFileSync(imgPath, Buffer.from(b64, 'base64'));
    }

    res.json({ success: true, path: jsonPath, hash });
  } catch (err) {
    console.error('annotations save error', err);
    res.status(500).json({ success: false, error: String(err) });
  }
});

module.exports = router;
