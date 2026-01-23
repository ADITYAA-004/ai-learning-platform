const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const {
  enrollInCourse,
  getMyEnrollments,
  unenrollCourse,
  resetMyEnrollments,
  resetAllEnrollments,
} = require('../controllers/enrollmentController');

// GET    /my-courses  -> list user's enrollments (MUST BE BEFORE /:courseId route)
router.get('/my-courses', protect, protect.authorize('student'), getMyEnrollments);

// POST   /:courseId   -> enroll
router.post('/:courseId', protect, protect.authorize('student'), enrollInCourse);

// DELETE /:courseId   -> unenroll
router.delete('/:courseId', protect, protect.authorize('student'), unenrollCourse);

// DELETE /reset -> reset user's enrollments (for testing)
router.delete('/reset', protect, protect.authorize('student'), resetMyEnrollments);

// DELETE /reset-all -> reset ALL enrollments (admin only)
router.delete('/reset-all', protect, resetAllEnrollments);

module.exports = router;
