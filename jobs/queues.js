const Queue = require('bull');

// Redis connection config
const redisConfig = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
  enableReadyCheck: false
};

// PDF Processing Queue
const pdfQueue = new Queue('pdf-processing', {
  redis: redisConfig,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: 100,
    removeOnFail: 50
  }
});

// File Upload Queue
const uploadQueue = new Queue('file-upload', {
  redis: redisConfig,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'fixed', delay: 1000 },
    removeOnComplete: 50
  }
});

// Cleanup Queue (scheduled tasks)
const cleanupQueue = new Queue('cleanup', {
  redis: redisConfig,
  defaultJobOptions: {
    attempts: 1,
    removeOnComplete: true
  }
});

// Email Queue
const emailQueue = new Queue('email', {
  redis: redisConfig,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 }
  }
});

module.exports = {
  pdfQueue,
  uploadQueue,
  cleanupQueue,
  emailQueue
};
