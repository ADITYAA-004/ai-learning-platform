const Course = require('../models/Course');
const { getFileUrl, deleteFile } = require('../middleware/upload');
const path = require('path');

// Helper function to check if user is course instructor
const isInstructor = (course, userId) => {
  return course.instructor.toString() === userId.toString();
};

// ==================== LECTURES ====================

// Add lecture to course
exports.addLecture = async (req, res) => {
  try {
    console.log('🎥 Adding lecture to course:', req.params.courseId);
    
    const { title } = req.body;
    const courseId = req.params.courseId;
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Video file is required' });
    }
    
    if (!title) {
      return res.status(400).json({ success: false, message: 'Lecture title is required' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (!isInstructor(course, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only course instructor can add lectures' });
    }

    const videoUrl = getFileUrl(req.file.filename, 'videos');
    
    const newLecture = {
      title,
      videoUrl,
      duration: req.body.duration || '0:00',
      order: course.lectures.length || 0,
      createdAt: new Date()
    };

    course.lectures.push(newLecture);
    await course.save();

    console.log('✅ Lecture added successfully:', newLecture.title);
    res.status(201).json({
      success: true,
      message: 'Lecture added successfully',
      lecture: course.lectures[course.lectures.length - 1]
    });
  } catch (error) {
    console.error('❌ Error adding lecture:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Update lecture
exports.updateLecture = async (req, res) => {
  try {
    console.log('🔄 Updating lecture:', req.params.lectureId);
    
    const { title, order, duration } = req.body;
    const { courseId, lectureId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (!isInstructor(course, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only course instructor can update lectures' });
    }

    const lecture = course.lectures.id(lectureId);
    if (!lecture) {
      return res.status(404).json({ success: false, message: 'Lecture not found' });
    }

    if (title) lecture.title = title;
    if (order !== undefined) lecture.order = order;
    if (duration) lecture.duration = duration;

    await course.save();

    console.log('✅ Lecture updated successfully:', lecture.title);
    res.status(200).json({
      success: true,
      message: 'Lecture updated successfully',
      lecture
    });
  } catch (error) {
    console.error('❌ Error updating lecture:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Delete lecture
exports.deleteLecture = async (req, res) => {
  try {
    console.log('🗑️ Deleting lecture:', req.params.lectureId);
    
    const { courseId, lectureId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (!isInstructor(course, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only course instructor can delete lectures' });
    }

    const lecture = course.lectures.id(lectureId);
    if (!lecture) {
      return res.status(404).json({ success: false, message: 'Lecture not found' });
    }

    // Delete video file
    const videoPath = path.join('uploads/videos', path.basename(lecture.videoUrl));
    deleteFile(videoPath);

    course.lectures.pull(lectureId);
    await course.save();

    console.log('✅ Lecture deleted successfully:', lecture.title);
    res.status(200).json({
      success: true,
      message: 'Lecture deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting lecture:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Get all lectures of a course
exports.getLectures = async (req, res) => {
  try {
    console.log('📚 Getting lectures for course:', req.params.courseId);
    
    const course = await Course.findById(req.params.courseId)
      .select('lectures instructor')
      .populate('instructor', 'name');

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check if user is instructor or enrolled student
    const isInstructor = course.instructor._id.toString() === req.user._id.toString();
    const isStudent = req.user.role === 'student';
    
    if (!isInstructor && !isStudent) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Sort lectures by order
    const sortedLectures = course.lectures.sort((a, b) => a.order - b.order);

    res.status(200).json({
      success: true,
      lectures: sortedLectures,
      count: sortedLectures.length
    });
  } catch (error) {
    console.error('❌ Error getting lectures:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// ==================== RESOURCES (PDFs) ====================

// Add PDF resource
exports.addResource = async (req, res) => {
  try {
    console.log('📄 Adding PDF resource to course:', req.params.courseId);
    
    const { title } = req.body;
    const courseId = req.params.courseId;
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'PDF file is required' });
    }
    
    if (!title) {
      return res.status(400).json({ success: false, message: 'Resource title is required' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (!isInstructor(course, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only course instructor can add resources' });
    }

    const pdfUrl = getFileUrl(req.file.filename, 'pdfs');
    
    const newResource = {
      title,
      pdfUrl,
      uploadedAt: new Date()
    };

    course.resources.push(newResource);
    await course.save();

    console.log('✅ PDF resource added successfully:', newResource.title);
    res.status(201).json({
      success: true,
      message: 'PDF resource added successfully',
      resource: course.resources[course.resources.length - 1]
    });
  } catch (error) {
    console.error('❌ Error adding PDF resource:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Delete PDF resource
exports.deleteResource = async (req, res) => {
  try {
    console.log('🗑️ Deleting PDF resource:', req.params.resourceId);
    
    const { courseId, resourceId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (!isInstructor(course, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only course instructor can delete resources' });
    }

    const resource = course.resources.id(resourceId);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    // Delete PDF file
    const pdfPath = path.join('uploads/pdfs', path.basename(resource.pdfUrl));
    deleteFile(pdfPath);

    course.resources.pull(resourceId);
    await course.save();

    console.log('✅ PDF resource deleted successfully:', resource.title);
    res.status(200).json({
      success: true,
      message: 'PDF resource deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting PDF resource:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Get all PDFs of a course
exports.getResources = async (req, res) => {
  try {
    console.log('📄 Getting PDF resources for course:', req.params.courseId);
    
    const course = await Course.findById(req.params.courseId)
      .select('resources instructor')
      .populate('instructor', 'name');

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check if user is instructor or enrolled student
    const isInstructor = course.instructor._id.toString() === req.user._id.toString();
    const isStudent = req.user.role === 'student';
    
    if (!isInstructor && !isStudent) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({
      success: true,
      resources: course.resources,
      count: course.resources.length
    });
  } catch (error) {
    console.error('❌ Error getting PDF resources:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// ==================== NOTES ====================

// Add notes file
exports.addNote = async (req, res) => {
  try {
    console.log('📝 Adding notes to course:', req.params.courseId);
    
    const { title } = req.body;
    const courseId = req.params.courseId;
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Notes file is required' });
    }
    
    if (!title) {
      return res.status(400).json({ success: false, message: 'Note title is required' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (!isInstructor(course, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only course instructor can add notes' });
    }

    const fileUrl = getFileUrl(req.file.filename, 'notes');
    
    const newNote = {
      title,
      fileUrl,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      uploadedAt: new Date()
    };

    course.notes.push(newNote);
    await course.save();

    console.log('✅ Notes added successfully:', newNote.title);
    res.status(201).json({
      success: true,
      message: 'Notes added successfully',
      note: course.notes[course.notes.length - 1]
    });
  } catch (error) {
    console.error('❌ Error adding notes:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Delete note
exports.deleteNote = async (req, res) => {
  try {
    console.log('🗑️ Deleting note:', req.params.noteId);
    
    const { courseId, noteId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (!isInstructor(course, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only course instructor can delete notes' });
    }

    const note = course.notes.id(noteId);
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    // Delete notes file
    const notesPath = path.join('uploads/notes', path.basename(note.fileUrl));
    deleteFile(notesPath);

    course.notes.pull(noteId);
    await course.save();

    console.log('✅ Note deleted successfully:', note.title);
    res.status(200).json({
      success: true,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting note:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Get all notes of a course
exports.getNotes = async (req, res) => {
  try {
    console.log('📝 Getting notes for course:', req.params.courseId);
    
    const course = await Course.findById(req.params.courseId)
      .select('notes instructor')
      .populate('instructor', 'name');

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check if user is instructor or enrolled student
    const isInstructor = course.instructor._id.toString() === req.user._id.toString();
    const isStudent = req.user.role === 'student';
    
    if (!isInstructor && !isStudent) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({
      success: true,
      notes: course.notes,
      count: course.notes.length
    });
  } catch (error) {
    console.error('❌ Error getting notes:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// ==================== THUMBNAIL ====================

// Upload course thumbnail
exports.uploadThumbnail = async (req, res) => {
  try {
    console.log('🖼️ Uploading thumbnail for course:', req.params.courseId);
    
    const courseId = req.params.courseId;
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Thumbnail file is required' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (!isInstructor(course, req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only course instructor can upload thumbnail' });
    }

    // Delete old thumbnail if exists
    if (course.thumbnail && course.thumbnail !== 'https://via.placeholder.com/400x300?text=Course+Thumbnail') {
      const oldThumbnailPath = path.join('uploads/thumbnails', path.basename(course.thumbnail));
      deleteFile(oldThumbnailPath);
    }

    const thumbnailUrl = getFileUrl(req.file.filename, 'thumbnails');
    course.thumbnail = thumbnailUrl;
    await course.save();

    console.log('✅ Thumbnail uploaded successfully');
    res.status(200).json({
      success: true,
      message: 'Thumbnail uploaded successfully',
      thumbnail: thumbnailUrl
    });
  } catch (error) {
    console.error('❌ Error uploading thumbnail:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};
