const { emailQueue } = require('../jobs/queues');
const nodemailer = require('nodemailer');

// Configure email transporter (use your SMTP settings)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Process email jobs
emailQueue.process(async (job) => {
  const { type, data } = job.data;
  
  console.log(`Processing email job ${job.id}: ${type}`);
  
  try {
    let mailOptions;
    
    switch (type) {
      case 'contact-form':
        mailOptions = {
          from: process.env.SMTP_FROM || 'noreply@mcpdf.pro',
          to: process.env.CONTACT_EMAIL || 'contact@mcaddytech.com',
          subject: `New Contact Request: ${data.requestType}`,
          html: `
            <h2>New Contact Form Submission</h2>
            <p><strong>Request ID:</strong> ${data.id}</p>
            <p><strong>Name:</strong> ${data.fullName}</p>
            <p><strong>Email:</strong> ${data.email}</p>
            <p><strong>Company:</strong> ${data.company || 'N/A'}</p>
            <p><strong>Phone:</strong> ${data.phone || 'N/A'}</p>
            <p><strong>Request Type:</strong> ${data.requestType}</p>
            <p><strong>Summary:</strong> ${data.workflowSummary || 'N/A'}</p>
            <hr>
            <p><strong>Message:</strong></p>
            <p>${data.message}</p>
            <hr>
            <p><small>Submitted: ${data.createdAt}</small></p>
          `
        };
        break;
        
      case 'welcome':
        mailOptions = {
          from: process.env.SMTP_FROM || 'noreply@mcpdf.pro',
          to: data.email,
          subject: 'Welcome to McPDF Pro!',
          html: `
            <h2>Welcome to McPDF Pro!</h2>
            <p>Hi ${data.name},</p>
            <p>Thank you for signing up. You now have access to all our PDF tools.</p>
            <p>Get started: <a href="${process.env.APP_URL || 'http://localhost:8080'}">Visit McPDF Pro</a></p>
          `
        };
        break;
        
      case 'job-completed':
        mailOptions = {
          from: process.env.SMTP_FROM || 'noreply@mcpdf.pro',
          to: data.email,
          subject: 'Your PDF is Ready!',
          html: `
            <h2>PDF Processing Complete</h2>
            <p>Your ${data.operation} job has finished successfully.</p>
            <p><a href="${data.downloadUrl}">Download your file</a></p>
            <p><small>Link expires in 24 hours</small></p>
          `
        };
        break;
        
      default:
        throw new Error(`Unknown email type: ${type}`);
    }
    
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.messageId}`);
    
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Email job ${job.id} failed:`, error);
    throw error;
  }
});

// Event listeners
emailQueue.on('completed', (job, result) => {
  console.log(`Email job ${job.id} completed:`, result);
});

emailQueue.on('failed', (job, err) => {
  console.error(`Email job ${job.id} failed:`, err.message);
});

console.log('Email Worker started and listening for jobs...');
