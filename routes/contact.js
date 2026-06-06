const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const { emailQueue } = require('../jobs/queues');
const webhookService = require('../services/webhookService');

const router = express.Router();

const requestsDir = path.join(__dirname, '..', 'data');
const requestsFile = path.join(requestsDir, 'contact-requests.json');

function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function buildForm(overrides = {}) {
  return {
    fullName: '',
    email: '',
    company: '',
    phone: '',
    requestType: 'General inquiry',
    workflowSummary: '',
    message: '',
    ...overrides,
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function saveRequest(payload) {
  await fs.mkdir(requestsDir, { recursive: true });

  let existingRequests = [];

  try {
    const fileContents = await fs.readFile(requestsFile, 'utf8');
    const parsed = JSON.parse(fileContents);
    existingRequests = Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }

  existingRequests.push(payload);
  await fs.writeFile(requestsFile, JSON.stringify(existingRequests, null, 2), 'utf8');
}

router.get('/contact', (req, res) => {
  res.render('contact', {
    errors: [],
    form: buildForm({
      workflowSummary: clean(req.query.workflowSummary),
    }),
    requestId: clean(req.query.requestId),
    submitted: req.query.submitted === '1',
  });
});

router.post('/contact', async (req, res) => {
  const form = buildForm({
    fullName: clean(req.body.fullName),
    email: clean(req.body.email),
    company: clean(req.body.company),
    phone: clean(req.body.phone),
    requestType: clean(req.body.requestType) || 'General inquiry',
    workflowSummary: clean(req.body.workflowSummary),
    message: clean(req.body.message),
  });

  const errors = [];

  if (!form.fullName) {
    errors.push('Please enter your name.');
  }

  if (!form.email) {
    errors.push('Please enter your email address.');
  } else if (!isValidEmail(form.email)) {
    errors.push('Please enter a valid email address.');
  }

  if (!form.message) {
    errors.push('Please tell us what you need help with.');
  }

  if (errors.length > 0) {
    return res.status(400).render('contact', {
      errors,
      form,
      requestId: '',
      submitted: false,
    });
  }

  const requestId = `REQ-${randomUUID().slice(0, 8).toUpperCase()}`;

  const payload = {
    id: requestId,
    createdAt: new Date().toISOString(),
    source: 'website-contact-form',
    ...form,
  };

  try {
    await saveRequest(payload);

    // Send email notification (async - don't wait)
    emailQueue.add('contact-notification', {
      type: 'contact-form',
      data: payload
    }).catch(err => console.error('Email queue error:', err));

    // Trigger webhook if configured
    webhookService.send('system', 'contact.submitted', payload)
      .catch(err => console.error('Webhook error:', err));

    return res.redirect(`/contact?submitted=1&requestId=${encodeURIComponent(requestId)}`);
  } catch (error) {
    console.error('Contact request save error:', error);

    return res.status(500).render('contact', {
      errors: ['We could not save your request right now. Please try again in a moment.'],
      form,
      requestId: '',
      submitted: false,
    });
  }
});

module.exports = router;
