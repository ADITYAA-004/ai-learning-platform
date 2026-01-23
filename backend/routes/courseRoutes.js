const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { uploadSingle } = require('../middleware/upload');
const {
  createCourse,
  getAllCourses,
  getCourseById,
  getMyCourses,
  addLecture,
  deleteLecture,
  addResource,
  deleteResource,
  updateThumbnail,
  getCourseContent,
  enrollCourse,
  getMyEnrollments,
} = require('../controllers/courseController');

// ==================== PUBLIC ROUTES ====================
// Get all courses (public)
router.get('/', getAllCourses);

// ==================== STUDENT ROUTES (BEFORE :courseId) ====================
// Get my courses (student - enrolled courses) - MUST BE BEFORE /:courseId
router.get('/enrollment/my-courses', protect, getMyEnrollments);

// Get course content (student - if enrolled) - MUST BE BEFORE /:courseId
router.get('/content/:courseId', protect, getCourseContent);

// ==================== PUBLIC ROUTES CONTINUED ====================
// Get specific course (public)
router.get('/:courseId', getCourseById);

// ==================== INSTRUCTOR ROUTES ====================
// Create course (instructor only)
router.post('/', protect, createCourse);

// Enroll in course (student)
router.post('/:courseId/enroll', protect, enrollCourse);

// ==================== INSTRUCTOR FILE UPLOADS ====================
// Upload thumbnail
router.put('/:courseId/thumbnail', protect, uploadSingle('thumbnail'), updateThumbnail);

// Add lecture (video upload)
router.post('/:courseId/lectures', protect, uploadSingle('video'), addLecture);

// Delete lecture
router.delete('/:courseId/lectures/:lectureId', protect, deleteLecture);

// Add resource (PDF upload)
router.post('/:courseId/resources', protect, uploadSingle('pdf'), addResource);

// Delete resource
router.delete('/:courseId/resources/:resourceId', protect, deleteResource);

module.exports = router;
