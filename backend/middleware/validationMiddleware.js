/**
 * Input validation middleware for enhanced security
 */

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password strength validation
const validatePassword = (password) => {
  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'Password is required' };
  }
  
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long' };
  }
  
  if (password.length > 128) {
    return { valid: false, message: 'Password must be less than 128 characters' };
  }
  
  // Check for at least one uppercase letter
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }
  
  // Check for at least one lowercase letter
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }
  
  // Check for at least one number
  if (!/\d/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  
  return { valid: true, message: 'Password is valid' };
};

// Course validation
const validateCourse = (data) => {
  const errors = [];
  
  // Title validation
  if (!data.title || typeof data.title !== 'string') {
    errors.push('Course title is required');
  } else if (data.title.trim().length < 3) {
    errors.push('Course title must be at least 3 characters long');
  } else if (data.title.trim().length > 100) {
    errors.push('Course title cannot exceed 100 characters');
  }
  
  // Description validation
  if (!data.description || typeof data.description !== 'string') {
    errors.push('Course description is required');
  } else if (data.description.trim().length < 10) {
    errors.push('Course description must be at least 10 characters long');
  } else if (data.description.trim().length > 2000) {
    errors.push('Course description cannot exceed 2000 characters');
  }
  
  // URL validation (optional fields)
  if (data.videoUrl && typeof data.videoUrl === 'string') {
    try {
      new URL(data.videoUrl);
    } catch {
      errors.push('Video URL is not valid');
    }
  }
  
  if (data.pdfUrl && typeof data.pdfUrl === 'string') {
    try {
      new URL(data.pdfUrl);
    } catch {
      errors.push('PDF URL is not valid');
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
    message: errors.length > 0 ? errors.join('; ') : 'Course data is valid'
  };
};

// User registration validation
const validateUserRegistration = (data) => {
  const errors = [];
  
  // Name validation
  if (!data.name || typeof data.name !== 'string') {
    errors.push('Name is required');
  } else if (data.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  } else if (data.name.trim().length > 50) {
    errors.push('Name cannot exceed 50 characters');
  }
  
  // Email validation
  if (!data.email || typeof data.email !== 'string') {
    errors.push('Email is required');
  } else if (!emailRegex.test(data.email)) {
    errors.push('Email format is invalid');
  }
  
  // Password validation
  const passwordValidation = validatePassword(data.password);
  if (!passwordValidation.valid) {
    errors.push(passwordValidation.message);
  }
  
  // Role validation
  if (!data.role || typeof data.role !== 'string') {
    errors.push('Role is required');
  } else if (!['student', 'instructor'].includes(data.role)) {
    errors.push('Role must be either student or instructor');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    message: errors.length > 0 ? errors.join('; ') : 'User data is valid'
  };
};

// AI prompt validation
const validateAIPrompt = (data) => {
  const errors = [];
  
  if (!data.question || typeof data.question !== 'string') {
    errors.push('Question is required');
  } else if (data.question.trim().length < 3) {
    errors.push('Question must be at least 3 characters long');
  } else if (data.question.trim().length > 1000) {
    errors.push('Question cannot exceed 1000 characters');
  }
  
  if (!data.courseId || typeof data.courseId !== 'string') {
    errors.push('Course ID is required');
  } else if (data.courseId.trim().length < 1) {
    errors.push('Course ID is invalid');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    message: errors.length > 0 ? errors.join('; ') : 'AI prompt data is valid'
  };
};

// Validation middleware factory
const createValidationMiddleware = (validator) => {
  return (req, res, next) => {
    try {
      const validation = validator(req.body);
      
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: validation.message,
          errors: validation.errors || []
        });
      }
      
      // If validation passes, attach validated data to request
      req.validatedBody = req.body;
      next();
    } catch (error) {
      console.error('Validation middleware error:', error);
      return res.status(500).json({
        success: false,
        message: 'Validation error occurred'
      });
    }
  };
};

module.exports = {
  validatePassword,
  validateCourse,
  validateUserRegistration,
  validateAIPrompt,
  createValidationMiddleware,
  emailRegex
};
