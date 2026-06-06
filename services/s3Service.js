const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const fs = require('fs');
const path = require('path');

// Configure AWS S3 Client (v3)
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME || 'mcpdf-pro-files';

class S3Service {
  // Upload file to S3
  async uploadFile(filePath, key, contentType = 'application/pdf') {
    try {
      const fileContent = fs.readFileSync(filePath);
      const command = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        Body: fileContent,
        ContentType: contentType,
        ServerSideEncryption: 'AES256'
      });

      await s3Client.send(command);
      return `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${key}`;
    } catch (error) {
      console.error('S3 Upload Error:', error);
      throw error;
    }
  }

  // Download file from S3
  async downloadFile(key, destinationPath) {
    try {
      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key
      });
      
      const response = await s3Client.send(command);
      const stream = response.Body;
      
      // Convert stream to buffer
      const chunks = [];
      for await (const chunk of stream) {
        chunks.push(chunk);
      }
      const buffer = Buffer.concat(chunks);
      
      fs.writeFileSync(destinationPath, buffer);
      return destinationPath;
    } catch (error) {
      console.error('S3 Download Error:', error);
      throw error;
    }
  }

  // Delete file from S3
  async deleteFile(key) {
    try {
      const command = new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key
      });
      
      await s3Client.send(command);
      return true;
    } catch (error) {
      console.error('S3 Delete Error:', error);
      throw error;
    }
  }

  // Generate presigned URL for temporary access
  async getSignedUrl(key, expiresIn = 3600) {
    try {
      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key
      });
      
      return await getSignedUrl(s3Client, command, { expiresIn });
    } catch (error) {
      console.error('S3 Signed URL Error:', error);
      throw error;
    }
  }

  // List files in bucket
  async listFiles(prefix = '') {
    try {
      const command = new ListObjectsV2Command({
        Bucket: BUCKET_NAME,
        Prefix: prefix
      });
      
      const response = await s3Client.send(command);
      return response.Contents || [];
    } catch (error) {
      console.error('S3 List Error:', error);
      throw error;
    }
  }
}

module.exports = new S3Service();
