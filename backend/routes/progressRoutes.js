const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const {
  markLessonComplete,
  getMyProgress,
  getCourseProgress,
} = require('../controllers/progressController');

router.post('/mark', protect, markLessonComplete);
router.get('/my', protect, getMyProgress);
router.get('/:courseId', protect, getCourseProgress);

module.exports = router;
