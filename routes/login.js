const express = require('express');
const router = express.Router();
const admin = require('../config/firebase');

const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'McPDF@Admin2024',
  role: 'admin'
};

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('login', {
    title: 'Sign In | McPDF Pro',
    redirect: req.query.redirect || '/',
    error: req.query.error || null
  });
});

// Admin-only form POST (kept for admin access)
router.post('/login', (req, res) => {
  const { email, password, redirect = '/' } = req.body;
  if (email === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    req.session.user = {
      username: ADMIN_CREDENTIALS.username,
      role: 'admin',
      email: 'admin@mcpdf.pro',
      subscription: 'business'
    };
    if (req.body.remember) req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
    return res.redirect(redirect);
  }
  res.redirect('/login?error=Invalid credentials&redirect=' + encodeURIComponent(redirect));
});

// Firebase token → session
router.post('/auth/firebase', async (req, res) => {
  const { idToken, redirect = '/' } = req.body;
  try {
    const decoded = await admin.auth().verifyIdToken(idToken);
    req.session.user = {
      uid: decoded.uid,
      email: decoded.email,
      name: decoded.name || decoded.email,
      picture: decoded.picture || null,
      role: 'user',
      subscription: decoded.subscription || 'free'
    };
    res.json({ redirect });
  } catch (err) {
    res.status(401).json({ error: 'Invalid token.' });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;
