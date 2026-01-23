const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const protect = require('../middleware/authMiddleware');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads');
    
    // Create uploads directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    // Create subdirectories for different file types
    let subDir = 'other';
    if (file.mimetype.startsWith('video/')) {
      subDir = 'videos';
    } else if (file.mimetype === 'application/pdf') {
      subDir = 'pdfs';
    }
    
    const finalDir = path.join(uploadDir, subDir);
    if (!fs.existsSync(finalDir)) {
      fs.mkdirSync(finalDir, { recursive: true });
    }
    
    cb(null, finalDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename: timestamp-randomstring-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const nameWithoutExt = path.basename(file.originalname, ext);
    cb(null, `${nameWithoutExt}-${uniqueSuffix}${ext}`);
  }
});

// File filter for validation
const fileFilter = (req, file, cb) => {
  // Allowed video types
  const videoTypes = ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/x-ms-wmv'];
  // Allowed document types
  const pdfType = 'application/pdf';
  
  if (videoTypes.includes(file.mimetype) || file.mimetype === pdfType) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only videos (MP4, MOV, AVI, etc.) and PDFs are allowed.'), false);
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB max file size
  }
});

// ==================== VIDEO UPLOAD ====================

// Upload single video file
router.post('/video',
  protect,
  upload.single('video'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No video file uploaded' });
      }
      
      // Return file information
      const fileUrl = `/uploads/videos/${req.file.filename}`;
      
      res.json({
        message: 'Video uploaded successfully',
        url: fileUrl,
        fileName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype
      });
    } catch (error) {
      console.error('Error uploading video:', error);
      res.status(500).json({ message: 'Failed to upload video', error: error.message });
    }
  }
);

// ==================== PDF UPLOAD ====================

// Upload multiple PDF files
router.post('/pdfs',
  protect,
  upload.array('pdfs', 10), // Max 10 PDFs at once
  async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: 'No PDF files uploaded' });
      }
      
      // Return array of file information
      const uploadedFiles = req.files.map(file => ({
        url: `/uploads/pdfs/${file.filename}`,
        title: path.basename(file.originalname, '.pdf'),
        fileName: file.originalname,
        size: file.size
      }));
      
      res.json({
        message: `${uploadedFiles.length} PDF(s) uploaded successfully`,
        files: uploadedFiles
      });
    } catch (error) {
      console.error('Error uploading PDFs:', error);
      res.status(500).json({ message: 'Failed to upload PDFs', error: error.message });
    }
  }
);

// ==================== DELETE FILE ====================

// Delete uploaded file
router.delete('/:type/:filename',
  protect,
  async (req, res) => {
    try {
      const { type, filename } = req.params;
      
      // Validate type
      if (!['videos', 'pdfs'].includes(type)) {
        return res.status(400).json({ message: 'Invalid file type' });
      }
      
      const filePath = path.join(__dirname, '../uploads', type, filename);
      
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'File not found' });
      }
      
      // Delete file
      fs.unlinkSync(filePath);
      
      res.json({ message: 'File deleted successfully' });
    } catch (error) {
      console.error('Error deleting file:', error);
      res.status(500).json({ message: 'Failed to delete file', error: error.message });
    }
  }
);

module.exports = router;
