const express = require('express');
const router = express.Router();
const { pdfQueue, uploadQueue } = require('../jobs/queues');
const webhookService = require('../services/webhookService');
const { requireAuth } = require('../middleware/auth');

// Get job status
router.get('/api/jobs/:jobId', requireAuth, async (req, res) => {
  try {
    const job = await pdfQueue.getJob(req.params.jobId);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    const state = await job.getState();
    const progress = job.progress();
    const result = job.returnvalue;
    
    res.json({
      id: job.id,
      state,
      progress,
      result,
      createdAt: job.timestamp,
      processedOn: job.processedOn,
      finishedOn: job.finishedOn
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit PDF processing job
router.post('/api/jobs/process', requireAuth, async (req, res) => {
  try {
    const { operation, files, options } = req.body;
    const userId = req.session.user.uid || req.session.user.username;
    
    const job = await pdfQueue.add(operation, {
      operation,
      files,
      options,
      userId
    }, {
      priority: req.session.user.role === 'admin' ? 1 : 10
    });
    
    res.json({
      jobId: job.id,
      status: 'queued',
      message: 'Job submitted successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get queue stats
router.get('/api/stats', requireAuth, async (req, res) => {
  try {
    const [pdfCounts, uploadCounts] = await Promise.all([
      pdfQueue.getJobCounts(),
      uploadQueue.getJobCounts()
    ]);
    
    res.json({
      pdf: pdfCounts,
      upload: uploadCounts,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Webhook management
router.post('/api/webhooks', requireAuth, (req, res) => {
  try {
    const { url, events } = req.body;
    const userId = req.session.user.uid || req.session.user.username;
    
    const webhook = webhookService.register(userId, url, events);
    res.json(webhook);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/api/webhooks', requireAuth, (req, res) => {
  try {
    const userId = req.session.user.uid || req.session.user.username;
    const webhooks = webhookService.getUserWebhooks(userId);
    res.json(webhooks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/api/webhooks/:webhookId', requireAuth, (req, res) => {
  try {
    const removed = webhookService.remove(req.params.webhookId);
    res.json({ success: removed });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
