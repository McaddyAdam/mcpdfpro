const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const { pdfQueue, uploadQueue, cleanupQueue, emailQueue } = require('../jobs/queues');

router.get('/admin/dashboard', requireAdmin, async (req, res) => {
  try {
    const [pdfCounts, uploadCounts, cleanupCounts, emailCounts] = await Promise.all([
      pdfQueue.getJobCounts(),
      uploadQueue.getJobCounts(),
      cleanupQueue.getJobCounts(),
      emailQueue.getJobCounts()
    ]);

    const stats = {
      pdf: pdfCounts,
      upload: uploadCounts,
      cleanup: cleanupCounts,
      email: emailCounts,
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      timestamp: new Date()
    };

    res.render('admin-dashboard', {
      title: 'Admin Dashboard | McPDF Pro',
      stats
    });
  } catch (error) {
    res.status(500).render('error', {
      title: 'Error',
      message: 'Failed to load dashboard',
      error
    });
  }
});

module.exports = router;
