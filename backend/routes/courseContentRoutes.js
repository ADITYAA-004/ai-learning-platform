const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { uploadSingle } = require('../middleware/upload');
const courseContentController = require('../controllers/courseContentController');

// Apply auth middleware to all routes
router.use(protect);

// ==================== LECTURES ====================

// Add lecture to course
router.post('/:courseId/lecture/add', 
  uploadSingle('video'), 
  courseContentController.addLecture
);

// Update lecture
router.put('/:courseId/lecture/:lectureId/update', 
  courseContentController.updateLecture
);

// Delete lecture
router.delete('/:courseId/lecture/:lectureId/delete', 
  courseContentController.deleteLecture
);

// Get all lectures of a course
router.get('/:courseId/lectures', 
  courseContentController.getLectures
);

// ==================== RESOURCES (PDFs) ====================

// Add PDF resource
router.post('/:courseId/resource/add', 
  uploadSingle('pdf'), 
  courseContentController.addResource
);

// Delete PDF resource
router.delete('/:courseId/resource/:resourceId/delete', 
  courseContentController.deleteResource
);

// Get all PDFs of a course
router.get('/:courseId/resources', 
  courseContentController.getResources
);

// ==================== NOTES ====================

// Add notes file
router.post('/:courseId/notes/add', 
  uploadSingle('note'), 
  courseContentController.addNote
);

// Delete note
router.delete('/:courseId/notes/:noteId/delete', 
  courseContentController.deleteNote
);

// Get all notes of a course
router.get('/:courseId/notes', 
  courseContentController.getNotes
);

// ==================== THUMBNAIL ====================

// Upload course thumbnail
router.put('/:courseId/thumbnail', 
  uploadSingle('thumbnail'), 
  courseContentController.uploadThumbnail
);

module.exports = router;
