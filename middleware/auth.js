// Authentication middleware
const requireAuth = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  }
  res.redirect('/login?redirect=' + encodeURIComponent(req.originalUrl));
};

// Admin-only middleware
const requireAdmin = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === 'admin') {
    return next();
  }
  res.status(403).render('error', { 
    title: 'Access Denied',
    message: 'You do not have permission to access this page.',
    user: req.session.user || null
  });
};

module.exports = { requireAuth, requireAdmin };
