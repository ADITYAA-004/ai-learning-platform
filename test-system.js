/**
 * Comprehensive End-to-End System Verification Script
 * Tests all critical functionality after fixes
 */

const axios = require('axios');

// Configuration
const API_BASE = 'http://localhost:5000';
const FRONTEND_BASE = 'http://localhost:3000';

// Test data
const testUser = {
  email: 'test@example.com',
  password: 'TestPassword123!',
  name: 'Test User',
  role: 'student'
};

const testInstructor = {
  email: 'instructor@example.com',
  password: 'InstructorPass123!',
  name: 'Test Instructor',
  role: 'instructor'
};

const testCourse = {
  title: 'Test Course for Verification',
  description: 'This is a comprehensive test course to verify all functionality is working correctly after the fixes applied.',
  videoUrl: 'https://example.com/video.mp4'
};

// Test results tracker
const results = {
  auth: { passed: false, details: [] },
  courses: { passed: false, details: [] },
  enrollment: { passed: false, details: [] },
  progress: { passed: false, details: [] },
  ai: { passed: false, details: [] },
  fileUpload: { passed: false, details: [] },
  security: { passed: false, details: [] }
};

// Utility functions
const logResult = (category, test, passed, details) => {
  results[category].passed = results[category].passed && passed;
  results[category].details.push(`${test}: ${passed ? '✅ PASS' : '❌ FAIL'} - ${details}`);
  console.log(`${passed ? '✅' : '❌'} ${category} - ${test}: ${details}`);
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Test 1: Authentication System
async function testAuthentication() {
  console.log('\n🔍 Testing Authentication System...');
  
  try {
    // Test user registration
    console.log('Testing user registration...');
    const registerResponse = await axios.post(`${API_BASE}/api/auth/signup`, testUser);
    if (registerResponse.data.success) {
      logResult('auth', 'User Registration', true, 'Student registration successful');
      results.auth.token = registerResponse.data.token;
    } else {
      logResult('auth', 'User Registration', false, registerResponse.data.message || 'Registration failed');
    }

    // Test instructor registration
    console.log('Testing instructor registration...');
    const instructorRegisterResponse = await axios.post(`${API_BASE}/api/auth/signup`, testInstructor);
    if (instructorRegisterResponse.data.success) {
      logResult('auth', 'Instructor Registration', true, 'Instructor registration successful');
    } else {
      logResult('auth', 'Instructor Registration', false, instructorRegisterResponse.data.message || 'Instructor registration failed');
    }

    // Test login with valid credentials
    console.log('Testing login...');
    const loginResponse = await axios.post(`${API_BASE}/api/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });
    if (loginResponse.data.success) {
      logResult('auth', 'User Login', true, 'Student login successful');
      const studentToken = loginResponse.data.token;
      
      // Test protected route access
      console.log('Testing protected route access...');
      const profileResponse = await axios.get(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${studentToken}` }
      });
      if (profileResponse.data.success) {
        logResult('auth', 'Protected Route Access', true, 'Protected route accessible with valid token');
      } else {
        logResult('auth', 'Protected Route Access', false, 'Protected route not accessible');
      }
    } else {
      logResult('auth', 'User Login', false, loginResponse.data.message || 'Login failed');
    }

    // Test login with invalid credentials
    console.log('Testing invalid login...');
    try {
      const invalidLoginResponse = await axios.post(`${API_BASE}/api/auth/login`, {
        email: 'invalid@test.com',
        password: 'wrongpassword'
      });
      if (!invalidLoginResponse.data.success) {
        logResult('auth', 'Invalid Login Rejection', true, 'Invalid credentials properly rejected');
      } else {
        logResult('auth', 'Invalid Login Rejection', false, 'Invalid credentials were accepted');
      }
    } catch (error) {
      if (error.response && error.response.status === 401) {
        logResult('auth', 'Invalid Login Rejection', true, 'Invalid credentials properly rejected');
      } else {
        logResult('auth', 'Invalid Login Rejection', false, 'Unexpected error');
      }
    }

    results.auth.passed = results.auth.details.every(detail => detail.includes('✅ PASS'));
  } catch (error) {
    logResult('auth', 'Authentication System', false, `Error: ${error.message}`);
  }
}

// Test 2: Course Management
async function testCourseManagement() {
  console.log('\n🔍 Testing Course Management...');
  
  try {
    // Get instructor token
    const loginResponse = await axios.post(`${API_BASE}/api/auth/login`, testInstructor);
    const instructorToken = loginResponse.data.token;

    // Test course creation
    console.log('Testing course creation...');
    const courseResponse = await axios.post(`${API_BASE}/api/courses`, testCourse, {
      headers: { Authorization: `Bearer ${instructorToken}` }
    });
    if (courseResponse.data.success) {
      logResult('courses', 'Course Creation', true, 'Course created successfully');
      const courseId = courseResponse.data.course._id;
      
      // Test course retrieval
      console.log('Testing course retrieval...');
      const getCourseResponse = await axios.get(`${API_BASE}/api/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${instructorToken}` }
      });
      if (getCourseResponse.data.success) {
        logResult('courses', 'Course Retrieval', true, 'Course retrieved successfully');
      } else {
        logResult('courses', 'Course Retrieval', false, 'Course retrieval failed');
      }
      
      // Test course update
      console.log('Testing course update...');
      const updateResponse = await axios.put(`${API_BASE}/api/courses/${courseId}`, {
        title: 'Updated Test Course',
        description: 'Updated description for testing'
      }, {
        headers: { Authorization: `Bearer ${instructorToken}` }
      });
      if (updateResponse.data.success) {
        logResult('courses', 'Course Update', true, 'Course updated successfully');
      } else {
        logResult('courses', 'Course Update', false, 'Course update failed');
      }
      
      // Test course deletion
      console.log('Testing course deletion...');
      const deleteResponse = await axios.delete(`${API_BASE}/api/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${instructorToken}` }
      });
      if (deleteResponse.data.success) {
        logResult('courses', 'Course Deletion', true, 'Course deleted successfully');
      } else {
        logResult('courses', 'Course Deletion', false, 'Course deletion failed');
      }
    } else {
      logResult('courses', 'Course Creation', false, courseResponse.data.message || 'Course creation failed');
    }

    // Test student cannot create courses
    console.log('Testing student course creation restrictions...');
    try {
      const studentLoginResponse = await axios.post(`${API_BASE}/api/auth/login`, testUser);
      const studentToken = studentLoginResponse.data.token;
      
      const studentCourseResponse = await axios.post(`${API_BASE}/api/courses`, testCourse, {
        headers: { Authorization: `Bearer ${studentToken}` }
      });
      if (!studentCourseResponse.data.success && studentCourseResponse.status === 403) {
        logResult('courses', 'Student Restrictions', true, 'Students properly restricted from creating courses');
      } else {
        logResult('courses', 'Student Restrictions', false, 'Students can create courses (security issue)');
      }
    } catch (error) {
      if (error.response && error.response.status === 403) {
        logResult('courses', 'Student Restrictions', true, 'Students properly restricted from creating courses');
      } else {
        logResult('courses', 'Student Restrictions', false, 'Unexpected error in student restrictions');
      }
    }

    results.courses.passed = results.courses.details.every(detail => detail.includes('✅ PASS'));
  } catch (error) {
    logResult('courses', 'Course Management', false, `Error: ${error.message}`);
  }
}

// Test 3: Enrollment System
async function testEnrollment() {
  console.log('\n🔍 Testing Enrollment System...');
  
  try {
    // Get student token
    const loginResponse = await axios.post(`${API_BASE}/api/auth/login`, testUser);
    const studentToken = loginResponse.data.token;

    // First create a test course to enroll in
    const instructorLoginResponse = await axios.post(`${API_BASE}/api/auth/login`, testInstructor);
    const instructorToken = instructorLoginResponse.data.token;
    
    const courseResponse = await axios.post(`${API_BASE}/api/courses`, testCourse, {
      headers: { Authorization: `Bearer ${instructorToken}` }
    });
    const courseId = courseResponse.data.course._id;

    // Test course enrollment
    console.log('Testing course enrollment...');
    const enrollResponse = await axios.post(`${API_BASE}/api/enroll/${courseId}`, {}, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    if (enrollResponse.data.success) {
      logResult('enrollment', 'Course Enrollment', true, 'Student enrolled successfully');
      
      // Test duplicate enrollment prevention
      console.log('Testing duplicate enrollment prevention...');
      const duplicateEnrollResponse = await axios.post(`${API_BASE}/api/enroll/${courseId}`, {}, {
        headers: { Authorization: `Bearer ${studentToken}` }
      });
      if (!duplicateEnrollResponse.data.success && duplicateEnrollResponse.status === 400) {
        logResult('enrollment', 'Duplicate Prevention', true, 'Duplicate enrollment properly prevented');
      } else {
        logResult('enrollment', 'Duplicate Prevention', false, 'Duplicate enrollment not prevented');
      }
      
      // Test my courses retrieval
      console.log('Testing my courses retrieval...');
      const myCoursesResponse = await axios.get(`${API_BASE}/api/enroll/my-courses`, {
        headers: { Authorization: `Bearer ${studentToken}` }
      });
      if (myCoursesResponse.data.success) {
        logResult('enrollment', 'My Courses Retrieval', true, 'My courses retrieved successfully');
      } else {
        logResult('enrollment', 'My Courses Retrieval', false, 'My courses retrieval failed');
      }
    } else {
      logResult('enrollment', 'Course Enrollment', false, enrollResponse.data.message || 'Enrollment failed');
    }

    results.enrollment.passed = results.enrollment.details.every(detail => detail.includes('✅ PASS'));
  } catch (error) {
    logResult('enrollment', 'Enrollment System', false, `Error: ${error.message}`);
  }
}

// Test 4: Progress Tracking
async function testProgressTracking() {
  console.log('\n🔍 Testing Progress Tracking...');
  
  try {
    // Get student token and enroll in course
    const loginResponse = await axios.post(`${API_BASE}/api/auth/login`, testUser);
    const studentToken = loginResponse.data.token;
    
    const instructorLoginResponse = await axios.post(`${API_BASE}/api/auth/login`, testInstructor);
    const instructorToken = instructorLoginResponse.data.token;
    
    const courseResponse = await axios.post(`${API_BASE}/api/courses`, testCourse, {
      headers: { Authorization: `Bearer ${instructorToken}` }
    });
    const courseId = courseResponse.data.course._id;

    await axios.post(`${API_BASE}/api/enroll/${courseId}`, {}, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });

    // Test progress marking
    console.log('Testing progress marking...');
    const progressResponse = await axios.post(`${API_BASE}/api/progress/mark`, {
      courseId,
      videoId: 'test-video-1'
    }, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    if (progressResponse.data.success) {
      logResult('progress', 'Progress Marking', true, 'Progress marked successfully');
      
      // Test progress retrieval
      console.log('Testing progress retrieval...');
      const getProgressResponse = await axios.get(`${API_BASE}/api/progress/${courseId}`, {
        headers: { Authorization: `Bearer ${studentToken}` }
      });
      if (getProgressResponse.data.success) {
        logResult('progress', 'Progress Retrieval', true, 'Progress retrieved successfully');
      } else {
        logResult('progress', 'Progress Retrieval', false, 'Progress retrieval failed');
      }
    } else {
      logResult('progress', 'Progress Marking', false, 'Progress marking failed');
    }

    results.progress.passed = results.progress.details.every(detail => detail.includes('✅ PASS'));
  } catch (error) {
    logResult('progress', 'Progress Tracking', false, `Error: ${error.message}`);
  }
}

// Test 5: AI Tutor System
async function testAITutor() {
  console.log('\n🔍 Testing AI Tutor System...');
  
  try {
    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-your-openai-api-key-here') {
      logResult('ai', 'OpenAI Configuration', false, 'OpenAI API key not properly configured');
      return;
    } else {
      logResult('ai', 'OpenAI Configuration', true, 'OpenAI API key is configured');
    }

    // Get student token and enroll in course
    const loginResponse = await axios.post(`${API_BASE}/api/auth/login`, testUser);
    const studentToken = loginResponse.data.token;
    
    const instructorLoginResponse = await axios.post(`${API_BASE}/api/auth/login`, testInstructor);
    const instructorToken = instructorLoginResponse.data.token;
    
    const courseResponse = await axios.post(`${API_BASE}/api/courses`, testCourse, {
      headers: { Authorization: `Bearer ${instructorToken}` }
    });
    const courseId = courseResponse.data.course._id;

    await axios.post(`${API_BASE}/api/enroll/${courseId}`, {}, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });

    // Test AI chat
    console.log('Testing AI chat functionality...');
    const aiResponse = await axios.post(`${API_BASE}/api/ai/ask`, {
      courseId,
      question: 'What is this course about?'
    }, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    if (aiResponse.data.success) {
      logResult('ai', 'AI Chat', true, 'AI chat responded successfully');
      
      // Test chat history
      console.log('Testing chat history...');
      const historyResponse = await axios.get(`${API_BASE}/api/ai/history/${courseId}`, {
        headers: { Authorization: `Bearer ${studentToken}` }
      });
      if (historyResponse.data.success) {
        logResult('ai', 'Chat History', true, 'Chat history retrieved successfully');
      } else {
        logResult('ai', 'Chat History', false, 'Chat history retrieval failed');
      }
    } else {
      logResult('ai', 'AI Chat', false, aiResponse.data.message || 'AI chat failed');
    }

    // Test instructor cannot use AI
    console.log('Testing instructor AI restrictions...');
    try {
      const instructorAIResponse = await axios.post(`${API_BASE}/api/ai/ask`, {
        courseId,
        question: 'Test question'
      }, {
        headers: { Authorization: `Bearer ${instructorToken}` }
      });
      if (!instructorAIResponse.data.success && instructorAIResponse.status === 403) {
        logResult('ai', 'Instructor Restrictions', true, 'Instructors properly restricted from AI');
      } else {
        logResult('ai', 'Instructor Restrictions', false, 'Instructors can use AI (security issue)');
      }
    } catch (error) {
      if (error.response && error.response.status === 403) {
        logResult('ai', 'Instructor Restrictions', true, 'Instructors properly restricted from AI');
      } else {
        logResult('ai', 'Instructor Restrictions', false, 'Unexpected error in instructor restrictions');
      }
    }

    results.ai.passed = results.ai.details.every(detail => detail.includes('✅ PASS'));
  } catch (error) {
    logResult('ai', 'AI Tutor System', false, `Error: ${error.message}`);
  }
}

// Test 6: File Upload Security
async function testFileUploadSecurity() {
  console.log('\n🔍 Testing File Upload Security...');
  
  try {
    const instructorLoginResponse = await axios.post(`${API_BASE}/api/auth/login`, testInstructor);
    const instructorToken = instructorLoginResponse.data.token;

    // Test file size limit
    console.log('Testing file size limits...');
    const FormData = require('form-data');
    const fs = require('fs');
    
    // Create a large file (over 10MB) to test size limit
    const largeBuffer = Buffer.alloc(11 * 1024 * 1024); // 11MB
    const formData = new FormData();
    formData.append('title', 'Test Course');
    formData.append('description', 'Test Description');
    formData.append('pdf', largeBuffer, { filename: 'large-file.pdf', contentType: 'application/pdf' });

    try {
      const largeFileResponse = await axios.post(`${API_BASE}/api/courses`, formData, {
        headers: { 
          Authorization: `Bearer ${instructorToken}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      if (largeFileResponse.status === 400) {
        logResult('fileUpload', 'File Size Limit', true, 'Large files properly rejected');
      } else {
        logResult('fileUpload', 'File Size Limit', false, 'Large files were accepted (security issue)');
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        logResult('fileUpload', 'File Size Limit', true, 'Large files properly rejected');
      } else {
        logResult('fileUpload', 'File Size Limit', false, 'Unexpected error');
      }
    }

    // Test file type validation
    console.log('Testing file type validation...');
    const executableBuffer = Buffer.from('fake executable content');
    const maliciousFormData = new FormData();
    maliciousFormData.append('title', 'Test Course');
    maliciousFormData.append('pdf', executableBuffer, { filename: 'malicious.exe', contentType: 'application/octet-stream' });

    try {
      const maliciousFileResponse = await axios.post(`${API_BASE}/api/courses`, maliciousFormData, {
        headers: { 
          Authorization: `Bearer ${instructorToken}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      if (maliciousFileResponse.status === 400) {
        logResult('fileUpload', 'File Type Validation', true, 'Malicious files properly rejected');
      } else {
        logResult('fileUpload', 'File Type Validation', false, 'Malicious files were accepted (security issue)');
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        logResult('fileUpload', 'File Type Validation', true, 'Malicious files properly rejected');
      } else {
        logResult('fileUpload', 'File Type Validation', false, 'Unexpected error');
      }
    }

    results.fileUpload.passed = results.fileUpload.details.every(detail => detail.includes('✅ PASS'));
  } catch (error) {
    logResult('fileUpload', 'File Upload Security', false, `Error: ${error.message}`);
  }
}

// Test 7: Security Validation
async function testSecurityValidation() {
  console.log('\n🔍 Testing Security Validation...');
  
  try {
    // Test input validation
    console.log('Testing input validation...');
    
    // Test weak password rejection
    const weakPasswordResponse = await axios.post(`${API_BASE}/api/auth/signup`, {
      name: 'Test User',
      email: 'weak@test.com',
      password: '123' // Weak password
    });
    if (!weakPasswordResponse.data.success && weakPasswordResponse.status === 400) {
      logResult('security', 'Password Validation', true, 'Weak passwords properly rejected');
    } else {
      logResult('security', 'Password Validation', false, 'Weak passwords were accepted (security issue)');
    }

    // Test invalid email rejection
    const invalidEmailResponse = await axios.post(`${API_BASE}/api/auth/signup`, {
      name: 'Test User',
      email: 'invalid-email',
      password: 'ValidPassword123!'
    });
    if (!invalidEmailResponse.data.success && invalidEmailResponse.status === 400) {
      logResult('security', 'Email Validation', true, 'Invalid emails properly rejected');
    } else {
      logResult('security', 'Email Validation', false, 'Invalid emails were accepted (security issue)');
    }

    // Test SQL injection protection
    console.log('Testing SQL injection protection...');
    const sqlInjectionResponse = await axios.post(`${API_BASE}/api/auth/login`, {
      email: "'; DROP TABLE users; --",
      password: 'anything'
    });
    if (!sqlInjectionResponse.data.success && sqlInjectionResponse.status === 401) {
      logResult('security', 'SQL Injection Protection', true, 'SQL injection properly handled');
    } else {
      logResult('security', 'SQL Injection Protection', false, 'SQL injection vulnerability detected');
    }

    results.security.passed = results.security.details.every(detail => detail.includes('✅ PASS'));
  } catch (error) {
    logResult('security', 'Security Validation', false, `Error: ${error.message}`);
  }
}

// Main test runner
async function runAllTests() {
  console.log('🚀 Starting Comprehensive System Verification...\n');
  
  await testAuthentication();
  await testCourseManagement();
  await testEnrollment();
  await testProgressTracking();
  await testAITutor();
  await testFileUploadSecurity();
  await testSecurityValidation();
  
  // Generate final report
  console.log('\n📊 FINAL VERIFICATION REPORT');
  console.log('=====================================');
  
  const categories = ['auth', 'courses', 'enrollment', 'progress', 'ai', 'fileUpload', 'security'];
  let totalPassed = 0;
  let totalTests = 0;
  
  categories.forEach(category => {
    const passed = results[category].passed;
    const testCount = results[category].details.length;
    totalTests += testCount;
    if (passed) totalPassed += testCount;
    
    console.log(`\n${category.toUpperCase()}: ${passed ? '✅ PASS' : '❌ FAIL'} (${testCount} tests)`);
    results[category].details.forEach(detail => console.log(`  ${detail}`));
  });
  
  const overallScore = Math.round((totalPassed / totalTests) * 100);
  const status = overallScore >= 80 ? '🟢 PRODUCTION READY' : 
                  overallScore >= 60 ? '🟡 HACKATHON READY' : '🔴 NEEDS FIXES';
  
  console.log(`\n📈 OVERALL SCORE: ${overallScore}% (${totalPassed}/${totalTests} tests passed)`);
  console.log(`🏁 STATUS: ${status}`);
  
  console.log('\n📋 DETAILED BREAKDOWN:');
  categories.forEach(category => {
    const passed = results[category].passed;
    console.log(`${category}: ${passed ? '✅' : '❌'} - ${results[category].details.length} tests`);
  });
  
  return {
    overallScore,
    status,
    results
  };
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = { runAllTests, results };
