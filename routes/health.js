const express = require('express');
const router = express.Router();
const { pdfQueue, uploadQueue } = require('../jobs/queues');

// Health check endpoint
router.get('/health', async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        unit: 'MB'
      },
      queues: {
        pdf: await pdfQueue.getJobCounts(),
        upload: await uploadQueue.getJobCounts()
      }
    };
    
    res.json(health);
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});

// Readiness check
router.get('/ready', async (req, res) => {
  try {
    // Check if queues are accessible
    await pdfQueue.isReady();
    res.json({ ready: true });
  } catch (error) {
    res.status(503).json({ ready: false, error: error.message });
  }
});

// Liveness check
router.get('/live', (req, res) => {
  res.json({ alive: true });
});

module.exports = router;
