# McPDF Pro - Admin Access

## Admin Login Credentials

**Username:** admin  
**Password:** McPDF@Admin2024

## How to Login

1. Navigate to: http://localhost:8080/login
2. Enter the admin credentials above
3. Click "Sign In"
4. You will be logged in with full admin access

## Features

- Session-based authentication
- 24-hour session duration (30 days if "Remember me" is checked)
- Access to all PDF tools
- User info displayed in navigation bar
- Secure logout functionality

## Security Notes

⚠️ **IMPORTANT FOR PRODUCTION:**

1. **Change the default password** immediately
2. **Use environment variables** for credentials:
   ```javascript
   const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
   const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'default';
   ```

3. **Hash passwords** using bcrypt:
   ```bash
   npm install bcrypt
   ```

4. **Use a database** to store user credentials (MongoDB, PostgreSQL, etc.)

5. **Enable HTTPS** in production and set `cookie.secure: true`

6. **Add rate limiting** to prevent brute force attacks:
   ```bash
   npm install express-rate-limit
   ```

7. **Use strong session secrets** from environment variables

## Session Configuration

Current session settings:
- Secret: 'mcpdf-pro-secret-key-2024' (⚠️ Change in production)
- Duration: 24 hours (default)
- Duration with "Remember me": 30 days
- Secure cookie: false (⚠️ Set to true with HTTPS)

## Files Modified

1. `/index.js` - Added session middleware
2. `/routes/login.js` - Implemented authentication logic
3. `/middleware/auth.js` - Created auth middleware
4. `/views/includes/nav.ejs` - Added user display
5. `/views/login.ejs` - Updated login form
6. `/views/error.ejs` - Created error page
7. `/public/css/pages.css` - Added user display styles

## Next Steps

To protect specific routes (e.g., admin-only tools):

```javascript
const { requireAuth, requireAdmin } = require('./middleware/auth');

// Protect a route - requires any logged-in user
app.get('/protected-route', requireAuth, (req, res) => {
  res.render('protected-page');
});

// Admin-only route
app.get('/admin-dashboard', requireAdmin, (req, res) => {
  res.render('admin-dashboard');
});
```

## Testing

1. Try accessing tools without logging in - should work (public access)
2. Login with admin credentials - should see username in nav
3. Logout - should redirect to homepage
4. Try invalid credentials - should show error message

---

**Created:** 2024  
**Version:** 1.0.0
