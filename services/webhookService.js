const axios = require('axios');
const crypto = require('crypto');

class WebhookService {
  constructor() {
    this.webhooks = new Map();
  }

  // Register a webhook
  register(userId, url, events = []) {
    const webhookId = crypto.randomUUID();
    const secret = crypto.randomBytes(32).toString('hex');
    
    this.webhooks.set(webhookId, {
      id: webhookId,
      userId,
      url,
      events,
      secret,
      createdAt: new Date()
    });
    
    return { webhookId, secret };
  }

  // Send webhook notification
  async send(userId, event, data) {
    const userWebhooks = Array.from(this.webhooks.values())
      .filter(wh => wh.userId === userId && wh.events.includes(event));
    
    const results = [];
    
    for (const webhook of userWebhooks) {
      try {
        const payload = {
          event,
          data,
          timestamp: new Date().toISOString(),
          webhookId: webhook.id
        };
        
        const signature = this.generateSignature(payload, webhook.secret);
        
        const response = await axios.post(webhook.url, payload, {
          headers: {
            'Content-Type': 'application/json',
            'X-McPDF-Signature': signature,
            'X-McPDF-Event': event
          },
          timeout: 5000
        });
        
        results.push({
          webhookId: webhook.id,
          success: true,
          status: response.status
        });
      } catch (error) {
        console.error(`Webhook ${webhook.id} failed:`, error.message);
        results.push({
          webhookId: webhook.id,
          success: false,
          error: error.message
        });
      }
    }
    
    return results;
  }

  // Generate HMAC signature
  generateSignature(payload, secret) {
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(JSON.stringify(payload));
    return hmac.digest('hex');
  }

  // Verify webhook signature
  verifySignature(payload, signature, secret) {
    const expectedSignature = this.generateSignature(payload, secret);
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  }

  // Remove webhook
  remove(webhookId) {
    return this.webhooks.delete(webhookId);
  }

  // Get user webhooks
  getUserWebhooks(userId) {
    return Array.from(this.webhooks.values())
      .filter(wh => wh.userId === userId);
  }
}

module.exports = new WebhookService();
