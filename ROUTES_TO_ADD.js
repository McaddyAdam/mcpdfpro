/**
 * McPDF Pro - Modern Design Routes
 * Copy and paste this into your index.js file
 * 
 * Add these routes wherever you define your existing routes
 * (usually after line 50-100 in index.js)
 */

// ============================================
// MODERN DESIGN PREVIEW ROUTES
// ============================================

// Modern Homepage
app.get('/modern', (req, res) => {
  res.render('index-modern', {
    title: 'McPDF Pro | Professional PDF Tools'
  });
});

// Modern Tools Directory
app.get('/tools-modern', (req, res) => {
  res.render('tools-modern', {
    title: 'All PDF Tools | McPDF Pro'
  });
});

// Modern Tool Page Example (Merge)
app.get('/merge-modern', (req, res) => {
  res.render('merge-modern', {
    title: 'Merge PDF Files | McPDF Pro'
  });
});

// ============================================
// WHEN READY TO GO LIVE: 
// Replace your existing routes with these
// ============================================

/*
// Replace existing homepage route
app.get('/', (req, res) => {
  res.render('index-modern', {
    title: 'McPDF Pro | Professional PDF Tools'
  });
});

// Replace existing tools route
app.get('/tools', (req, res) => {
  res.render('tools-modern', {
    title: 'All PDF Tools | McPDF Pro'
  });
});

// Replace existing merge route
app.get('/merge', (req, res) => {
  res.render('merge-modern', {
    title: 'Merge PDF Files | McPDF Pro'
  });
});
*/

// ============================================
// TEST INSTRUCTIONS
// ============================================

/*
After adding these routes:

1. Start server: npm start

2. Test URLs:
   - http://localhost:8080/modern
   - http://localhost:8080/tools-modern
   - http://localhost:8080/merge-modern

3. Old URLs still work:
   - http://localhost:8080/
   - http://localhost:8080/tools
   - http://localhost:8080/merge

4. When satisfied, uncomment the "WHEN READY TO GO LIVE"
   section and comment out old routes

5. Your existing backend logic (POST routes, file processing)
   remains unchanged - only frontend templates are new!
*/

// ============================================
// TEMPLATE FOR OTHER TOOL PAGES
// ============================================

/*
To convert other tools to modern design:

1. Copy merge-modern.ejs
2. Rename to [tool]-modern.ejs
3. Update tool-specific content
4. Add route like this:

app.get('/split-modern', (req, res) => {
  res.render('split-modern', {
    title: 'Split PDF Files | McPDF Pro'
  });
});
*/

// ============================================
// KEEP YOUR EXISTING POST ROUTES
// ============================================

/*
Your existing POST routes for processing files
don't need to change! Examples:

app.post('/merge', upload.array('pdfs'), ...);
app.post('/editor', upload.single('pdf'), ...);
app.post('/splitpdf', upload.single('pdf'), ...);

These all work with the new templates because
the forms post to the same endpoints!
*/
