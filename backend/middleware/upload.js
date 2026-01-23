const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const ensureDirectoryExists = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Create upload directories
ensureDirectoryExists('uploads/thumbnails');
ensureDirectoryExists('uploads/videos');
ensureDirectoryExists('uploads/pdfs');
ensureDirectoryExists('uploads/notes');

// Storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let uploadPath = 'uploads/';
    
    if (file.fieldname === 'thumbnail') {
      uploadPath += 'thumbnails/';
    } else if (file.fieldname === 'video') {
      uploadPath += 'videos/';
    } else if (file.fieldname === 'pdf') {
      uploadPath += 'pdfs/';
    } else if (file.fieldname === 'note') {
      uploadPath += 'notes/';
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'thumbnail') {
    // Allow image files for thumbnails
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for thumbnails'), false);
    }
  } else if (file.fieldname === 'video') {
    // Allow video files
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'), false);
    }
  } else if (file.fieldname === 'pdf') {
    // Allow PDF files
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  } else if (file.fieldname === 'note') {
    // Allow various file types for notes
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/png',
      'application/zip'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type for notes. Allowed: PDF, DOC, DOCX, TXT, JPG, PNG, ZIP'), false);
    }
  } else {
    cb(new Error('Unknown file field'), false);
  }
};

// Upload configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: function (req, file, cb) {
      let sizeLimit = 10 * 1024 * 1024; // 10MB default
      
      if (file.fieldname === 'video') {
        sizeLimit = 100 * 1024 * 1024; // 100MB for videos
      } else if (file.fieldname === 'pdf') {
        sizeLimit = 20 * 1024 * 1024; // 20MB for PDFs
      } else if (file.fieldname === 'note') {
        sizeLimit = 50 * 1024 * 1024; // 50MB for notes
      }
      
      cb(null, sizeLimit);
    }
  }
});

// Single file upload
const uploadSingle = (fieldName) => upload.single(fieldName);

// Multiple file upload
const uploadMultiple = (fieldName, maxCount = 5) => upload.array(fieldName, maxCount);

// Get file URL helper
const getFileUrl = (filename, type) => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  return `${baseUrl}/uploads/${type}/${filename}`;
};

// Delete file helper
const deleteFile = (filePath) => {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  getFileUrl,
  deleteFile,
  ensureDirectoryExists
};
