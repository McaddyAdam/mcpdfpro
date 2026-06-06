# McPDF Pro - Professional Infrastructure

## 🚀 New Features

### Background Job Processing
- **Bull Queue**: Handles PDF processing asynchronously
- **Redis**: Fast in-memory data store for job queue
- **Worker Processes**: Separate workers for heavy PDF operations
- **Job Priority**: Admin users get priority processing

### Cloud Storage (AWS S3)
- **Automatic Upload**: Processed files uploaded to S3
- **Presigned URLs**: Secure temporary file access
- **Auto Cleanup**: Old files deleted after 7 days
- **Encryption**: Server-side AES256 encryption

### Scheduler & Automation
- **File Cleanup**: Removes temp files every 30 minutes
- **S3 Cleanup**: Weekly cleanup of old cloud files
- **Database Backup**: Daily backups at 2 AM
- **Health Checks**: System monitoring every 5 minutes

### Security & Performance
- **Rate Limiting**: Prevents abuse (100 req/15min)
- **Auth Rate Limiting**: Stricter limits on login (5 attempts/15min)
- **Upload Limits**: 50 uploads per hour per user
- **Helmet.js**: Security headers (CSP, HSTS, etc.)
- **Compression**: Gzip compression for faster responses

### Webhooks
- **Real-time Notifications**: Get notified when jobs complete
- **HMAC Signatures**: Secure webhook verification
- **Event Filtering**: Subscribe to specific events
- **Retry Logic**: Automatic retries on failure

## 📦 Installation

### Prerequisites
1. **Redis** - Download from https://redis.io/download
   ```bash
   # Windows: Use Redis for Windows or WSL
   # Mac: brew install redis
   # Linux: sudo apt-get install redis-server
   ```

2. **AWS Account** (optional for S3)
   - Create S3 bucket
   - Get access keys from IAM

### Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env`:
   ```env
   # Redis
   REDIS_HOST=127.0.0.1
   REDIS_PORT=6379
   
   # AWS S3 (optional)
   AWS_ACCESS_KEY_ID=your-key
   AWS_SECRET_ACCESS_KEY=your-secret
   S3_BUCKET_NAME=mcpdf-pro-files
   ```

3. Start Redis:
   ```bash
   redis-server
   ```

4. Start PDF Worker (in separate terminal):
   ```bash
   node workers/pdfWorker.js
   ```

5. Start main server:
   ```bash
   npm start
   ```

**OR** use the batch script (Windows):
```bash
start-services.bat
```

## 🔧 API Endpoints

### Job Management
```
POST   /api/jobs/process    - Submit PDF processing job
GET    /api/jobs/:jobId     - Get job status
GET    /api/stats           - Get queue statistics
```

### Webhooks
```
POST   /api/webhooks        - Register webhook
GET    /api/webhooks        - List user webhooks
DELETE /api/webhooks/:id    - Remove webhook
```

## 📊 Queue Dashboard

Access Bull Board dashboard (optional):
```bash
npm install @bull-board/express
```

Then visit: `http://localhost:8080/admin/queues`

## 🔐 Security Features

- **Helmet.js**: Sets secure HTTP headers
- **Rate Limiting**: Prevents DDoS and brute force
- **CORS**: Configured for Firebase domains
- **CSP**: Content Security Policy enabled
- **HSTS**: HTTP Strict Transport Security

## ⚡ Performance Optimizations

- **Compression**: Gzip/Deflate for responses
- **Job Queue**: Non-blocking PDF processing
- **Redis Caching**: Fast data retrieval
- **S3 CDN**: Global file distribution
- **Worker Threads**: Parallel processing

## 📅 Scheduled Tasks

| Task | Frequency | Description |
|------|-----------|-------------|
| Temp Cleanup | 30 min | Delete old upload files |
| File Cleanup | 1 hour | Remove processed files |
| S3 Cleanup | Weekly | Delete old S3 objects |
| DB Backup | Daily 2 AM | Backup database |
| Health Check | 5 min | System monitoring |

## 🎯 Usage Example

### Submit Job via API
```javascript
const response = await fetch('/api/jobs/process', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    operation: 'merge',
    files: ['/path/file1.pdf', '/path/file2.pdf'],
    options: {}
  })
});

const { jobId } = await response.json();

// Check status
const status = await fetch(`/api/jobs/${jobId}`);
const job = await status.json();
console.log(job.state, job.progress);
```

### Register Webhook
```javascript
await fetch('/api/webhooks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    url: 'https://your-domain.com/webhook',
    events: ['job.completed', 'job.failed']
  })
});
```

## 🐛 Troubleshooting

### Redis Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:6379
```
**Solution**: Start Redis server first

### S3 Upload Error
```
Error: Missing credentials in config
```
**Solution**: Set AWS credentials in `.env`

### Worker Not Processing
**Solution**: Ensure worker is running in separate process

## 📈 Monitoring

Check queue health:
```bash
curl http://localhost:8080/api/stats
```

Response:
```json
{
  "pdf": {
    "waiting": 5,
    "active": 2,
    "completed": 150,
    "failed": 3
  },
  "upload": { ... }
}
```

## 🔄 Scaling

For production:
1. Use Redis Cluster for high availability
2. Run multiple worker instances
3. Use AWS ECS/Kubernetes for orchestration
4. Enable CloudFront CDN for S3
5. Add database connection pooling

## 📝 License

ISC - Mcaddy Tech Solutions
