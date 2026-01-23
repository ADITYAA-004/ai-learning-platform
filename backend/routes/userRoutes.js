const express = require('express');
const router = express.Router();
const { getMe } = require('../controllers/authController');
const { getMyCourses } = require('../controllers/userController');
const protect = require('../middleware/authMiddleware');

// GET /api/users/me - Get current user (alias for /api/auth/me)
router.get('/me', protect, getMe);

// GET /api/users/my-courses - List enrolled courses for current user
router.get('/my-courses', protect, getMyCourses);

module.exports = router;

