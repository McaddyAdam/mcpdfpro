# Super Admin Access


## Admin Credentials

**Username:** `admin`  
**Password:** `McPDF@Admin2024`

## Admin Features

✅ Full access to all tools (Free, Pro, and Business tier)  
✅ No authentication required for /studio route  
✅ Business subscription level  
✅ Access to all conversion and editing features  

## How to Login

1. Go to http://localhost:8080/login
2. Enter username: `admin`
3. Enter password: `McPDF@Admin2024`
4. Click "Sign In"

## Admin Dashboard

After login, you'll have:
- Full access to Studio with all professional features
- Text editing with fonts, sizes, bold, italic
- Drawing tools (rectangle, highlight, freehand)
- Unlimited file processing
- All conversion tools

## Security Note

⚠️ **IMPORTANT:** Change the admin password in `routes/login.js` before deploying to production!

```javascript
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'YOUR_SECURE_PASSWORD_HERE',
  role: 'admin'
};
```
