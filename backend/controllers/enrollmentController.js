const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const User = require('../models/user');
const mongoose = require('mongoose');

// Enroll a student in a course
exports.enrollInCourse = async (req, res) => {
  try {
    console.log('\n🎓 ========== ENROLLMENT REQUEST ==========');
    console.log('👤 User ID:', req.user?._id);
    console.log('👤 User Email:', req.user?.email);
    console.log('👤 User Role:', req.user?.role);
    console.log('📚 Course ID:', req.params.courseId);
    console.log('🔑 Has Token:', !!req.headers.authorization);
    console.log('==========================================\n');

    // Validate req.user exists (should already be handled by auth middleware)
    if (!req.user) {
      console.log('❌ Enrollment failed: No user in request');
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    // Validate user role (should already be handled by authorize middleware)
    if (req.user.role !== 'student') {
      console.log(`❌ Enrollment failed: User role is "${req.user.role}", not "student"`);
      return res.status(403).json({ 
        success: false, 
        message: `Only students can enroll. Your role: ${req.user.role}` 
      });
    }

    // Validate courseId parameter
    const { courseId } = req.params;
    if (!courseId) {
      return res.status(400).json({ success: false, message: 'Course ID is required' });
    }

    // Validate courseId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ success: false, message: 'Invalid course ID format' });
    }

    // Ensure course exists before enrollment
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check for duplicate enrollment gracefully
    try {
      const existing = await Enrollment.findOne({ user: req.user._id, course: course._id });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Already enrolled' });
      }
    } catch (findError) {
      console.error('Error checking existing enrollment:', findError);
      return res.status(500).json({ success: false, message: 'Error checking enrollment status' });
    }

    // Create enrollment with error handling
    let enrollment;
    try {
      enrollment = await Enrollment.create({ user: req.user._id, course: course._id });
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { enrolledCourses: course._id } });
    } catch (createError) {
      console.error('Error creating enrollment:', createError);
      if (createError.code === 11000) {
        return res.status(400).json({ success: false, message: 'Already enrolled' });
      }
      return res.status(500).json({ success: false, message: 'Failed to create enrollment' });
    }

    // Populate course details with error handling
    try {
      enrollment = await enrollment
        .populate({ path: 'course', select: 'title', populate: { path: 'instructor', select: 'name' } });
    } catch (populateError) {
      console.error('Error populating enrollment:', populateError);
      // Still return success even if population fails
      return res.status(201).json({ 
        success: true, 
        message: 'Enrolled successfully', 
        enrollment 
      });
    }

    return res.status(201).json({ 
      success: true, 
      message: 'Enrolled successfully', 
      enrollment 
    });
    console.log('✅ ENROLLMENT SUCCESSFUL');

  } catch (error) {
    console.error('enrollInCourse Error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get current user's enrollments
exports.getMyEnrollments = async (req, res) => {
  try {
    // Log the request
    console.log('\n📚 ========== GET MY ENROLLMENTS ==========');
    console.log('👤 User ID:', req.user?._id);
    console.log('👤 User Email:', req.user?.email);
    console.log('👤 User Role:', req.user?.role);
    console.log('🔑 Has Token:', !!req.headers.authorization);
    
    // Validate req.user exists (should already be handled by auth middleware)
    if (!req.user) {
      console.log('❌ Not authorized: No user in request');
      return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }

    // Validate user ID is available and valid
    const userId = req.user._id;
    if (!userId) {
      console.log('❌ Not authorized: No user ID found');
      return res.status(401).json({ success: false, message: 'Not authorized, no user ID' });
    }

    console.log('📍 Fetching enrollments for userId:', userId);

    // Get enrollments with comprehensive error handling
    let enrollments;
    try {
      enrollments = await Enrollment.find({ user: userId })
        .populate({ 
          path: 'course', 
          select: 'title description thumbnail instructor price isFree category level duration enrolledCount rating createdAt _id',
          populate: { path: 'instructor', select: 'name _id' } 
        })
        .sort({ enrolledAt: -1 })
        .lean(); // Use lean() for better performance
    } catch (findError) {
      console.error('❌ Database error finding enrollments:', findError.message);
      return res.status(500).json({ success: false, message: 'Error retrieving enrollments' });
    }

    // Handle empty enrollments gracefully - return empty array, not an error
    if (!enrollments || enrollments.length === 0) {
      console.log('ℹ️  No enrollments found for user:', userId);
      return res.status(200).json({ 
        success: true, 
        count: 0, 
        courses: []
      });
    }

    // Extract and transform course data
    let courses;
    try {
      courses = enrollments.map(enrollment => {
        // Handle both Mongoose objects and lean() plain objects
        const course = enrollment.course;
        
        if (!course) {
          console.warn('⚠️  Enrollment has no course data:', enrollment._id);
          return null;
        }

        // Transform course object
        const transformedCourse = {
          _id: course._id,
          id: course._id?.toString(),
          title: course.title || 'Untitled',
          description: course.description || '',
          thumbnail: course.thumbnail || '',
          instructor: course.instructor || null,
          price: Number(course.price) || 0,
          isFree: (Number(course.price) || 0) === 0 || course.isFree === true,
          category: course.category || '',
          level: course.level || 'beginner',
          duration: course.duration || 0,
          enrolledCount: course.enrolledCount || 0,
          rating: course.rating || 0,
          createdAt: course.createdAt,
          // Enrollment metadata
          enrolledAt: enrollment.enrolledAt,
          status: enrollment.status || 'active',
          progress: 0, // Default progress (can be enhanced with progress tracking)
          lastAccessed: enrollment.enrolledAt
        };

        return transformedCourse;
      }).filter(course => course !== null); // Remove any null entries
    } catch (transformError) {
      console.error('❌ Error transforming course data:', transformError.message);
      return res.status(500).json({ success: false, message: 'Error processing course data' });
    }

    console.log('✅ Successfully retrieved', courses.length, 'enrolled courses for user:', userId);
    console.log('==========================================\n');

    return res.status(200).json({ 
      success: true, 
      count: courses.length, 
      courses 
    });

  } catch (error) {
    console.error('❌ getMyEnrollments Error:', error.message);
    console.log('==========================================\n');
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Reset all enrollments for logged-in user (for testing)
exports.resetMyEnrollments = async (req, res) => {
  try {
    console.log('🔄 resetMyEnrollments: Resetting enrollments for user:', req.user._id);
    
    // Validate req.user exists
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    // Delete all enrollments for this user
    const result = await Enrollment.deleteMany({ user: req.user._id });
    await User.findByIdAndUpdate(req.user._id, { $set: { enrolledCourses: [] } });
    
    console.log('🔄 resetMyEnrollments: Deleted', result.deletedCount, 'enrollments');
    return res.status(200).json({ 
      success: true, 
      message: 'All enrollments reset successfully',
      deletedCount: result.deletedCount 
    });
  } catch (error) {
    console.error('resetMyEnrollments Error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Reset ALL enrollments (admin only, for full testing)
exports.resetAllEnrollments = async (req, res) => {
  try {
    console.log('🔄 resetAllEnrollments: Admin resetting ALL enrollments');
    
    // Validate admin role
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    // Delete all enrollments
    const result = await Enrollment.deleteMany({});
    await User.updateMany({}, { $set: { enrolledCourses: [] } });
    
    console.log('🔄 resetAllEnrollments: Deleted', result.deletedCount, 'total enrollments');
    return res.status(200).json({ 
      success: true, 
      message: 'All enrollments reset successfully',
      deletedCount: result.deletedCount 
    });
  } catch (error) {
    console.error('resetAllEnrollments Error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Unenroll a student from a course
exports.unenrollCourse = async (req, res) => {
  try {
    // Validate req.user exists
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    // Validate user role
    if (req.user.role !== 'student') {
      return res.status(403).json({ success: false, message: 'Only students can unenroll' });
    }

    // Validate courseId parameter
    const { courseId } = req.params;
    if (!courseId) {
      return res.status(400).json({ success: false, message: 'Course ID is required' });
    }

    // Validate courseId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ success: false, message: 'Invalid course ID format' });
    }

    // Find enrollment with error handling
    let enrollment;
    try {
      enrollment = await Enrollment.findOne({ user: req.user._id, course: courseId });
    } catch (findError) {
      console.error('Error finding enrollment:', findError);
      return res.status(500).json({ success: false, message: 'Error finding enrollment' });
    }

    if (!enrollment) {
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }

    // Delete enrollment with error handling
    try {
      await Enrollment.deleteOne({ _id: enrollment._id });
      await User.findByIdAndUpdate(req.user._id, { $pull: { enrolledCourses: courseId } });
    } catch (deleteError) {
      console.error('Error deleting enrollment:', deleteError);
      return res.status(500).json({ success: false, message: 'Failed to unenroll' });
    }

    return res.status(200).json({ success: true, message: 'Unenrolled successfully' });
  } catch (error) {
    console.error('unenrollCourse Error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};
