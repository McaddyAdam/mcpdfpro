const cron = require('node-cron');
const fs = require('fs').promises;
const path = require('path');
const { cleanupQueue } = require('../jobs/queues');
const s3Service = require('../services/s3Service');

class Scheduler {
  constructor() {
    this.jobs = [];
  }

  // Clean up old files every hour
  scheduleFileCleanup() {
    const job = cron.schedule('0 * * * *', async () => {
      console.log('Running file cleanup task...');
      await cleanupQueue.add('cleanup-files', {
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });
    });
    
    this.jobs.push(job);
    console.log('File cleanup scheduled: Every hour');
  }

  // Clean up temp uploads every 30 minutes
  scheduleTempCleanup() {
    const job = cron.schedule('*/30 * * * *', async () => {
      console.log('Running temp cleanup task...');
      const uploadsDir = path.join(__dirname, '../uploads');
      
      try {
        const files = await fs.readdir(uploadsDir);
        const now = Date.now();
        
        for (const file of files) {
          const filePath = path.join(uploadsDir, file);
          const stats = await fs.stat(filePath);
          const age = now - stats.mtimeMs;
          
          // Delete files older than 2 hours
          if (age > 2 * 60 * 60 * 1000) {
            await fs.unlink(filePath);
            console.log(`Deleted old file: ${file}`);
          }
        }
      } catch (error) {
        console.error('Temp cleanup error:', error);
      }
    });
    
    this.jobs.push(job);
    console.log('Temp cleanup scheduled: Every 30 minutes');
  }

  // Database backup daily at 2 AM
  scheduleDatabaseBackup() {
    const job = cron.schedule('0 2 * * *', async () => {
      console.log('Running database backup task...');
      await cleanupQueue.add('backup-database', {
        timestamp: new Date().toISOString()
      });
    });
    
    this.jobs.push(job);
    console.log('Database backup scheduled: Daily at 2 AM');
  }

  // Health check every 5 minutes
  scheduleHealthCheck() {
    const job = cron.schedule('*/5 * * * *', async () => {
      const health = {
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        cpu: process.cpuUsage()
      };
      
      console.log('Health check:', health);
    });
    
    this.jobs.push(job);
    console.log('Health check scheduled: Every 5 minutes');
  }

  // Clean up old S3 files weekly
  scheduleS3Cleanup() {
    const job = cron.schedule('0 3 * * 0', async () => {
      console.log('Running S3 cleanup task...');
      try {
        const files = await s3Service.listFiles('processed/');
        const now = Date.now();
        
        for (const file of files) {
          const age = now - new Date(file.LastModified).getTime();
          
          // Delete files older than 7 days
          if (age > 7 * 24 * 60 * 60 * 1000) {
            await s3Service.deleteFile(file.Key);
            console.log(`Deleted old S3 file: ${file.Key}`);
          }
        }
      } catch (error) {
        console.error('S3 cleanup error:', error);
      }
    });
    
    this.jobs.push(job);
    console.log('S3 cleanup scheduled: Weekly on Sunday at 3 AM');
  }

  // Start all scheduled jobs
  startAll() {
    this.scheduleFileCleanup();
    this.scheduleTempCleanup();
    this.scheduleDatabaseBackup();
    this.scheduleHealthCheck();
    this.scheduleS3Cleanup();
    
    console.log(`\n✓ Scheduler started with ${this.jobs.length} jobs\n`);
  }

  // Stop all scheduled jobs
  stopAll() {
    this.jobs.forEach(job => job.stop());
    console.log('All scheduled jobs stopped');
  }
}

module.exports = new Scheduler();
