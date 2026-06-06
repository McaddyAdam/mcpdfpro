const express = require('express');
const router = express.Router();
router.get('/pricing', (req, res) => res.render('pricing', { title: 'Pricing | McPDF Pro' }));
module.exports = router;
