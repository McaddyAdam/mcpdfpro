require('dotenv').config();
const express = require('express')
const bodyParser = require('body-parser')
const session = require('express-session')
const { securityHeaders, compressionMiddleware, apiLimiter, authLimiter } = require('./middleware/security');
const { requireAuth } = require('./middleware/auth');
const scheduler = require('./services/scheduler');
const mergeRouter = require('./routes/merge');
const splitRouter = require('./routes/split');
const editorRouter = require('./routes/editor');
const watermarkRouter = require('./routes/watermark');
const deleteRouter = require('./routes/delete');
const pageNoRoute = require('./routes/pageno');
const rotatePdf = require('./routes/rotate');
const pdfToWord = require('./routes/pdf-to-word')
const pdfToExcel = require('./routes/pdftoexcel')
const pdfToPpt = require('./routes/pdf-to-ppt')
const pdfToPng = require('./routes/pdf-to-png')
const pdfToJpg = require('./routes/pdf-to-jpg')
const pdfToJson = require('./routes/pdf-to-json');
const pdfToTiff = require('./routes/pdf-to-tiff')
const pdfToTxt = require('./routes/pdf-to-txt')
const wordToPdf = require('./routes/word-to-pdf')
const contactRouter = require('./routes/contact')
const aboutRouter = require('./routes/about')
const esignRouter = require('./routes/esign')
const compressRouter = require('./routes/compress')
const protectPdf = require('./routes/protect-pdf')
const unlockPdf = require('./routes/unlock-pdf')
const jpgToPdf = require('./routes/jpg-to-pdf')
const pngToPdf = require('./routes/png-to-pdf')
const htmlToPdf = require('./routes/html-to-pdf')
const tiffToPdf = require('./routes/tiff-to-pdf')
const txtToPdf = require('./routes/txt-to-pdf')
const excelToPdf = require('./routes/excel-to-pdf')
const pptToPdf = require('./routes/ppt-to-pdf')
const pricingRouter = require('./routes/pricing')
const faqRouter = require('./routes/faq')
const signupRouter = require('./routes/signup')
const loginRouter = require('./routes/login')
const redactPdf = require('./routes/redact-pdf')
const repairPdf = require('./routes/repair-pdf')
const apiRouter = require('./routes/api')
const dashboardRouter = require('./routes/dashboard')
const healthRouter = require('./routes/health')
const studioApi = require('./routes/studio-api')
const cors = require('cors');

const app = express();
const path = require('path');

// Security and performance middleware
app.use(securityHeaders);
app.use(compressionMiddleware);
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Session configuration
app.use(session({
  secret: 'mcpdf-pro-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Make user session available to all views
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

// Apply rate limiting to auth routes
app.use('/login', authLimiter);
app.use('/signup', authLimiter);
app.use('/auth/firebase', authLimiter);

// Apply general API rate limiting
app.use('/api', apiLimiter);

app.set('views', path.join(__dirname, '/views'))
app.set('view engine', 'ejs')
app.use(express.static(path.join(__dirname, 'public')));

// Home route
app.get('/', (req, res) => {
  res.render('index', { title: 'McPDF Pro | PDF tools online' });
});

app.get('/studio', (req, res) => {
  res.render('studio', { 
    title: 'PDF Studio | McPDF Pro',
    user: req.session.user || null 
  });
});

app.get('/tools', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login?redirect=' + encodeURIComponent('/tools'));
  }
  return res.redirect('/studio');
});

app.get('/profile', requireAuth, (req, res) => {
  res.render('profile', { title: 'My Profile | McPDF Pro' });
});

const protectedToolPaths = [
  '/merge','/split','/editor','/watermark','/delete','/pageno','/rotate',
  '/pdf-to-word','/pdftoexcel','/pdf-to-ppt','/pdf-to-png','/pdf-to-jpg',
  '/pdf-to-json','/pdf-to-tiff','/pdf-to-txt','/word-to-pdf','/esign',
  '/compress','/protect-pdf','/unlock-pdf','/jpg-to-pdf','/png-to-pdf',
  '/html-to-pdf','/tiff-to-pdf','/txt-to-pdf','/excel-to-pdf','/ppt-to-pdf',
  '/redact-pdf','/repair-pdf'
];

app.use((req, res, next) => {
  if (protectedToolPaths.some(path => req.path === path || req.path.startsWith(path + '/'))) {
    return requireAuth(req, res, next);
  }
  next();
});

app.use(mergeRouter);
app.use(splitRouter);
app.use(editorRouter);
app.use(watermarkRouter);
app.use(deleteRouter);
app.use(pageNoRoute);
app.use(rotatePdf);
app.use(pdfToWord);
app.use(pdfToExcel);
app.use(pdfToPpt);
app.use(pdfToPng);
app.use(pdfToJpg);
app.use(pdfToJson)
app.use(pdfToTiff)
app.use(pdfToTxt);
app.use(wordToPdf)
app.use(contactRouter)
app.use(aboutRouter)
app.use(esignRouter)
app.use(compressRouter)
app.use(protectPdf)
app.use(unlockPdf)
app.use(jpgToPdf)
app.use(pngToPdf)
app.use(htmlToPdf)
app.use(tiffToPdf)
app.use(txtToPdf)
app.use(excelToPdf)
app.use(pptToPdf)
app.use(pricingRouter)
app.use(faqRouter)
app.use(signupRouter)
app.use(loginRouter)
app.use(redactPdf)
app.use(repairPdf)
app.use(apiRouter)
app.use(dashboardRouter)
app.use(healthRouter)
app.use('/api/studio', studioApi)
app.use(express.static(path.join(__dirname, 'public')));

// Super Admin credentials
const SUPER_ADMIN = {
  username: 'admin',
  password: 'McPDF@Admin2024',
  email: 'admin@mcpdf.pro',
  role: 'admin',
  subscription: 'business'
};

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`🚀 McPDF Pro Server Started`);
  console.log(`${'='.repeat(50)}`);
  console.log(`📍 Port: ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`⏰ Started: ${new Date().toLocaleString()}`);
  console.log(`${'='.repeat(50)}\n`);

  // Start scheduler
  scheduler.startAll();
});
