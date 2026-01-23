const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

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
      return res.status(400).json({
        success: false,
        message: 'Title and description are required',
      });
    }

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

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      course,
    });
  } catch (error) {
    console.error('createCourse error:', error);
    res.status(500).json({ success: false, message: 'Error creating course' });
  }
};

// ==================== STUDENT ROUTES ====================

// Enroll in course
exports.enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    let enrollment = await Enrollment.findOne({ user: userId, course: courseId });
    if (enrollment) {
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course',
      });
    }

    enrollment = new Enrollment({
      user: userId,
      course: courseId,
      enrolledAt: new Date(),
    });

    await enrollment.save();

    res.status(200).json({
      success: true,
      message: 'Enrolled successfully',
      enrollment,
    });
  } catch (error) {
    console.error('enrollCourse error:', error);
    res.status(500).json({ success: false, message: 'Error enrolling in course' });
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
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (course.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    course.thumbnail = getFileUrl(req.file);
    await course.save();

    res.status(200).json({
      success: true,
      message: 'Thumbnail updated',
      course,
    });
  } catch (error) {
    console.error('updateThumbnail error:', error);
    res.status(500).json({ success: false, message: 'Error updating thumbnail' });
  }
};

// Add lecture
exports.addLecture = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Lecture title is required',
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (course.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No video file uploaded' });
    }

    const lecture = {
      title,
      videoUrl: getFileUrl(req.file),
      createdAt: new Date(),
    };

    course.lectures.push(lecture);
    await course.save();

    res.status(200).json({
      success: true,
      message: 'Lecture added',
      course,
    });
  } catch (error) {
    console.error('addLecture error:', error);
    res.status(500).json({ success: false, message: 'Error adding lecture' });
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

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (course.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No PDF file uploaded' });
    }

    const resource = {
      title: title || req.file.originalname,
      pdfUrl: getFileUrl(req.file),
      uploadedAt: new Date(),
    };

    course.resources.push(resource);
    await course.save();

    res.status(200).json({
      success: true,
      message: 'Resource added',
      course,
    });
  } catch (error) {
    console.error('addResource error:', error);
    res.status(500).json({ success: false, message: 'Error adding resource' });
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
