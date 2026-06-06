const { pdfQueue } = require('../jobs/queues');
const { PDFDocument } = require('pdf-lib');
const fs = require('fs').promises;
const path = require('path');
const s3Service = require('../services/s3Service');

// Process PDF jobs
pdfQueue.process(5, async (job) => {
  const { operation, files, options, userId } = job.data;
  
  console.log(`Processing ${operation} job ${job.id} for user ${userId}`);
  
  try {
    let result;
    
    switch (operation) {
      case 'merge':
        result = await mergePDFs(files, options);
        break;
      case 'split':
        result = await splitPDF(files[0], options);
        break;
      case 'compress':
        result = await compressPDF(files[0], options);
        break;
      case 'watermark':
        result = await watermarkPDF(files[0], options);
        break;
      default:
        throw new Error(`Unknown operation: ${operation}`);
    }
    
    // Upload result to S3
    const s3Key = `processed/${userId}/${Date.now()}_${path.basename(result)}`;
    const s3Url = await s3Service.uploadFile(result, s3Key);
    
    // Clean up local file
    await fs.unlink(result);
    
    // Update job progress
    await job.progress(100);
    
    return { success: true, url: s3Url, s3Key };
  } catch (error) {
    console.error(`Job ${job.id} failed:`, error);
    throw error;
  }
});

// Merge PDFs
async function mergePDFs(files, options) {
  const mergedPdf = await PDFDocument.create();
  
  for (const file of files) {
    const pdfBytes = await fs.readFile(file);
    const pdf = await PDFDocument.load(pdfBytes);
    const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    pages.forEach(page => mergedPdf.addPage(page));
  }
  
  const outputPath = path.join(__dirname, '../uploads', `merged_${Date.now()}.pdf`);
  const pdfBytes = await mergedPdf.save();
  await fs.writeFile(outputPath, pdfBytes);
  
  return outputPath;
}

// Split PDF
async function splitPDF(file, options) {
  const pdfBytes = await fs.readFile(file);
  const pdf = await PDFDocument.load(pdfBytes);
  const { startPage, endPage } = options;
  
  const newPdf = await PDFDocument.create();
  const pages = await newPdf.copyPages(pdf, Array.from(
    { length: endPage - startPage + 1 },
    (_, i) => startPage + i - 1
  ));
  
  pages.forEach(page => newPdf.addPage(page));
  
  const outputPath = path.join(__dirname, '../uploads', `split_${Date.now()}.pdf`);
  const newPdfBytes = await newPdf.save();
  await fs.writeFile(outputPath, newPdfBytes);
  
  return outputPath;
}

// Compress PDF (placeholder - implement actual compression)
async function compressPDF(file, options) {
  // Implement compression logic
  return file;
}

// Watermark PDF (placeholder)
async function watermarkPDF(file, options) {
  // Implement watermark logic
  return file;
}

// Event listeners
pdfQueue.on('completed', (job, result) => {
  console.log(`Job ${job.id} completed:`, result);
});

pdfQueue.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed:`, err.message);
});

pdfQueue.on('progress', (job, progress) => {
  console.log(`Job ${job.id} progress: ${progress}%`);
});

console.log('PDF Worker started and listening for jobs...');
