const mongoose = require('mongoose');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/user');

const getFileUrl = (file) => {
  if (!file) return '';
  return `/uploads/${file.fieldname}s/${file.filename}`;
};

// ==================== PUBLIC ROUTES ====================

// Get all courses
exports.getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (error) {
    console.error('getAllCourses error:', error);
    res.status(500).json({ success: false, message: 'Error fetching courses' });
  }
};

// Get course details (public)
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId)
      .populate('createdBy', 'name email');

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    console.log(`📚 [getCourseById] Returning course ${course._id}:`, {
      title: course.title,
      thumbnail: course.thumbnail,
      lecturesCount: course.lectures?.length || 0,
      resourcesCount: course.resources?.length || 0
    });

    res.status(200).json({ success: true, course });
  } catch (error) {
    console.error('getCourseById error:', error);
    res.status(500).json({ success: false, message: 'Error fetching course' });
  }
};

// ==================== INSTRUCTOR ROUTES ====================

// Create course
exports.createCourse = async (req, res) => {
  try {
    const { title, description, price = 0, category = 'Other' } = req.body;

    if (!title || !description) {
      console.log('❌ createCourse: Missing required fields (title/description)');
      return res.status(400).json({
        success: false,
        message: 'Title and description are required',
        code: 'VALIDATION_ERROR'
      });
    }

    console.log(`✅ Creating course for instructor: ${req.user.email} (ID: ${req.user.id})`);

    const course = new Course({
      title,
      description,
      price,
      category,
      createdBy: req.user.id,
      lectures: [],
      resources: [],
    });

    await course.save();
    await course.populate('createdBy', 'name email');

    console.log(`✅ Course created successfully: ${course._id}`);

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      course,
    });
  } catch (error) {
    console.error('❌ createCourse error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Error creating course',
      code: 'CREATE_COURSE_ERROR'
    });
  }
};

// ==================== STUDENT ROUTES ====================

// Enroll in course
exports.enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    console.log(`📚 Student enrollment attempt: ${req.user.email} (${userId}) -> Course ${courseId}`);

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course ID',
        code: 'COURSE_ID_INVALID'
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      console.log(`❌ Course not found: ${courseId}`);
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found',
        code: 'COURSE_NOT_FOUND'
      });
    }

    const user = await User.findById(userId).select('enrolledCourses email name role');
    if (!user) {
      console.log('❌ enrollCourse: User not found in database');
      return res.status(401).json({
        success: false,
        message: 'Not authorized',
        code: 'USER_NOT_FOUND'
      });
    }

    const alreadyInUser = Array.isArray(user.enrolledCourses) && user.enrolledCourses.some(
      (id) => id.toString() === courseId
    );
    if (alreadyInUser) {
      console.log(`⚠️  ${user.email} already has course ${courseId} in enrolledCourses`);
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course',
        code: 'ALREADY_ENROLLED'
      });
    }

    let enrollment = await Enrollment.findOne({ user: userId, course: courseId });
    if (enrollment) {
      console.log(`⚠️  Student ${req.user.email} already enrolled in ${course.title}`);
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course',
        code: 'ALREADY_ENROLLED'
      });
    }

    enrollment = new Enrollment({
      user: userId,
      course: courseId,
      enrolledAt: new Date(),
    });

    await enrollment.save();

    // Ensure user document tracks enrollment for fast lookups
    await User.findByIdAndUpdate(userId, {
      $addToSet: { enrolledCourses: course._id }
    });

    console.log(`✅ ${req.user.email} successfully enrolled in ${course.title}`);

    res.status(200).json({
      success: true,
      message: 'Enrolled successfully',
      enrollment,
      course: {
        _id: course._id,
        title: course.title,
        description: course.description,
        thumbnail: course.thumbnail,
        createdBy: course.createdBy,
        price: course.price,
        category: course.category,
        createdAt: course.createdAt
      }
    });
  } catch (error) {
    console.error('❌ enrollCourse error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Error enrolling in course',
      code: 'ENROLL_ERROR'
    });
  }
};

// Get my enrolled courses
exports.getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user.id })
      .populate({
        path: 'course',
        populate: { path: 'createdBy', select: 'name email' },
      });

    const courses = enrollments.map((e) => e.course);

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (error) {
    console.error('getMyEnrollments error:', error);
    res.status(500).json({ success: false, message: 'Error fetching enrollments' });
  }
};

// Get course content (lectures + resources if enrolled)
exports.getCourseContent = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    // Check if user is enrolled
    const enrollment = await Enrollment.findOne({ user: userId, course: courseId });
    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'Not enrolled in this course',
      });
    }

    const course = await Course.findById(courseId)
      .populate('createdBy', 'name email');

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    console.log('📚 [getCourseContent] Returning course content:', {
      courseId: course._id,
      title: course.title,
      thumbnail: course.thumbnail,
      lecturesCount: course.lectures?.length || 0,
      resourcesCount: course.resources?.length || 0,
    });

    res.status(200).json({
      success: true,
      course: {
        _id: course._id,
        title: course.title,
        description: course.description,
        createdBy: course.createdBy,
        thumbnail: course.thumbnail,
        lectures: course.lectures,
        resources: course.resources,
        isEnrolled: true, // User is enrolled if they can access this endpoint
      },
    });
  } catch (error) {
    console.error('getCourseContent error:', error);
    res.status(500).json({ success: false, message: 'Error fetching course content' });
  }
};

// ==================== FILE UPLOADS ====================

// Update thumbnail
exports.updateThumbnail = async (req, res) => {
  try {
    const { courseId } = req.params;
    console.log(`🖼️  Thumbnail upload: ${req.user.email} -> Course ${courseId}`);

    const course = await Course.findById(courseId);
    if (!course) {
      console.log(`❌ Course not found: ${courseId}`);
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found',
        code: 'COURSE_NOT_FOUND'
      });
    }

    if (course.createdBy.toString() !== req.user.id) {
      console.log(`❌ ${req.user.email} not authorized to update course ${courseId}`);
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to update this course',
        code: 'NOT_COURSE_OWNER'
      });
    }

    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No file uploaded',
        code: 'NO_FILE'
      });
    }

    course.thumbnail = getFileUrl(req.file);
    await course.save();

    console.log(`✅ Thumbnail updated: ${course.thumbnail}`);

    res.status(200).json({
      success: true,
      message: 'Thumbnail updated',
      course,
    });
  } catch (error) {
    console.error('❌ updateThumbnail error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Error updating thumbnail',
      code: 'UPDATE_THUMBNAIL_ERROR'
    });
  }
};

// Add lecture
exports.addLecture = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title } = req.body;

    console.log(`🎥 Add lecture: ${req.user.email} -> Course ${courseId}, Title: ${title}`);

    if (!title) {
      console.log('❌ Lecture title is required');
      return res.status(400).json({
        success: false,
        message: 'Lecture title is required',
        code: 'MISSING_TITLE'
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      console.log(`❌ Course not found: ${courseId}`);
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found',
        code: 'COURSE_NOT_FOUND'
      });
    }

    if (course.createdBy.toString() !== req.user.id) {
      console.log(`❌ ${req.user.email} not authorized to add lecture to course ${courseId}`);
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to add lectures to this course',
        code: 'NOT_COURSE_OWNER'
      });
    }

    if (!req.file) {
      console.log('❌ No video file uploaded');
      return res.status(400).json({ 
        success: false, 
        message: 'No video file uploaded',
        code: 'NO_FILE'
      });
    }

    const lecture = {
      title,
      videoUrl: getFileUrl(req.file),
      createdAt: new Date(),
    };

    course.lectures.push(lecture);
    await course.save();

    console.log(`✅ Lecture added: ${title} (${req.file.filename})`);

    res.status(200).json({
      success: true,
      message: 'Lecture added',
      course,
    });
  } catch (error) {
    console.error('❌ addLecture error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Error adding lecture',
      code: 'ADD_LECTURE_ERROR'
    });
  }
};

// Delete lecture
exports.deleteLecture = async (req, res) => {
  try {
    const { courseId, lectureId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (course.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    course.lectures = course.lectures.filter(
      (l) => l._id.toString() !== lectureId
    );
    await course.save();

    res.status(200).json({
      success: true,
      message: 'Lecture deleted',
      course,
    });
  } catch (error) {
    console.error('deleteLecture error:', error);
    res.status(500).json({ success: false, message: 'Error deleting lecture' });
  }
};

// Add resource (PDF)
exports.addResource = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title } = req.body;

    console.log(`📄 Add resource: ${req.user.email} -> Course ${courseId}, Title: ${title}`);

    const course = await Course.findById(courseId);
    if (!course) {
      console.log(`❌ Course not found: ${courseId}`);
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found',
        code: 'COURSE_NOT_FOUND'
      });
    }

    if (course.createdBy.toString() !== req.user.id) {
      console.log(`❌ ${req.user.email} not authorized to add resource to course ${courseId}`);
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to add resources to this course',
        code: 'NOT_COURSE_OWNER'
      });
    }

    if (!req.file) {
      console.log('❌ No PDF file uploaded');
      return res.status(400).json({ 
        success: false, 
        message: 'No PDF file uploaded',
        code: 'NO_FILE'
      });
    }

    const resource = {
      title: title || req.file.originalname,
      pdfUrl: getFileUrl(req.file),
      uploadedAt: new Date(),
    };

    course.resources.push(resource);
    await course.save();

    console.log(`✅ Resource added: ${resource.title} (${req.file.filename})`);

    res.status(200).json({
      success: true,
      message: 'Resource added',
      course,
    });
  } catch (error) {
    console.error('❌ addResource error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Error adding resource',
      code: 'ADD_RESOURCE_ERROR'
    });
  }
};

// Delete resource
exports.deleteResource = async (req, res) => {
  try {
    const { courseId, resourceId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (course.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    course.resources = course.resources.filter(
      (r) => r._id.toString() !== resourceId
    );
    await course.save();

    res.status(200).json({
      success: true,
      message: 'Resource deleted',
      course,
    });
  } catch (error) {
    console.error('deleteResource error:', error);
    res.status(500).json({ success: false, message: 'Error deleting resource' });
  }
};

// Get my courses (INSTRUCTOR)
exports.getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({ createdBy: req.user.id })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (error) {
    console.error('getMyCourses error:', error);
    res.status(500).json({ success: false, message: 'Error fetching courses' });
  }
};
