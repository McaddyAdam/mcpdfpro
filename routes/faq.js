const express = require('express');
const router = express.Router();
router.get('/faq', (req, res) => res.render('faq', { title: 'FAQ | McPDF Pro' }));
module.exports = router;
