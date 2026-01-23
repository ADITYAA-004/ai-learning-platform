const User = require('../models/user');
const Enrollment = require('../models/Enrollment');

// GET /api/users/my-courses
// Returns the authenticated user's enrolled courses with populate()
exports.getMyCourses = async (req, res) => {
  try {
    console.log('\n📚 ========== GET /api/users/my-courses ==========');
    console.log('✅ Route handler called');
    console.log('👤 req.user:', req.user ? { id: req.user._id || req.user.id, email: req.user.email } : 'NOT FOUND');
    console.log('🔑 Auth token present:', !!req.headers.authorization);

    if (!req.user) {
      console.log('❌ No user in request object');
      return res.status(401).json({
        success: false,
        message: 'Not authorized, no token'
      });
    }

    const userId = req.user._id || req.user.id;
    console.log('🔍 Looking up user:', userId);

    const user = await User.findById(userId)
      .populate({
        path: 'enrolledCourses',
        select: 'title description thumbnail createdBy price category level duration createdAt _id',
        populate: { path: 'createdBy', select: 'name email' }
      })
      .lean();

    if (!user) {
      console.log('❌ User not found in database:', userId);
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    console.log('✅ User found:', { id: user._id, enrolledCoursesCount: user.enrolledCourses?.length || 0 });

    let courses = Array.isArray(user.enrolledCourses) ? user.enrolledCourses : [];

    if (courses.length === 0) {
      console.log('📋 No enrolledCourses in user record, checking Enrollment collection');
      const enrollments = await Enrollment.find({ user: userId })
        .populate({
          path: 'course',
          select: 'title description thumbnail createdBy price category level duration createdAt _id',
          populate: { path: 'createdBy', select: 'name email' }
        })
        .lean();

      const enrollmentCourses = Array.isArray(enrollments)
        ? enrollments.map((enrollment) => enrollment.course).filter(Boolean)
        : [];

      console.log('📋 Found', enrollmentCourses.length, 'enrollments');

      if (enrollmentCourses.length > 0) {
        courses = enrollmentCourses;
        await User.findByIdAndUpdate(userId, {
          $addToSet: { enrolledCourses: { $each: enrollmentCourses.map((course) => course._id) } }
        });
        console.log('✅ Synced enrolledCourses to user record');
      }
    }

    console.log('✅ Returning', courses.length, 'courses');
    console.log('==========================================\n');

    return res.status(200).json({
      success: true,
      count: courses.length,
      courses
    });
  } catch (error) {
    console.error('❌ getMyCourses error:', error.message);
    console.error('Stack:', error.stack);
    return res.status(500).json({
      success: false,
      message: 'Error fetching enrolled courses'
    });
  }
};
