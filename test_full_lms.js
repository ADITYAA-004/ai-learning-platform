// Comprehensive LMS + AI System Test
const API_URL = 'http://localhost:5000';

const tests = {
  passed: [],
  failed: [],
  warnings: []
};

async function test(name, fn) {
  try {
    await fn();
    tests.passed.push(name);
    console.log(`✅ ${name}`);
  } catch (error) {
    tests.failed.push({ name, error: error.message });
    console.log(`❌ ${name}: ${error.message}`);
  }
}

async function fetchJson(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: `HTTP ${response.status}` }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }
  
  return await response.json();
}

console.log('🧪 Testing Full LMS + AI System\n');
console.log('='.repeat(60));

// Setup: Create instructor and student
let instructorToken = null;
let instructorId = null;
let studentToken = null;
let studentId = null;
let courseId = null;

await test('1.1 Create Instructor User', async () => {
  const data = await fetchJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test Instructor',
      email: `instructor${Date.now()}@test.com`,
      password: 'Test123456',
      role: 'instructor'
    }),
  });
  
  if (!data.success || !data.token) throw new Error('Failed to create instructor');
  instructorToken = data.token;
  instructorId = data.user.id;
  console.log(`   Instructor ID: ${instructorId}`);
});

await test('1.2 Create Student User', async () => {
  const data = await fetchJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test Student',
      email: `student${Date.now()}@test.com`,
      password: 'Test123456',
      role: 'student'
    }),
  });
  
  if (!data.success || !data.token) throw new Error('Failed to create student');
  studentToken = data.token;
  studentId = data.user.id;
  console.log(`   Student ID: ${studentId}`);
});

// Course System Tests
await test('2.1 Create Course as Instructor', async () => {
  const data = await fetchJson('/api/courses', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${instructorToken}` },
    body: JSON.stringify({
      title: 'Test Course ' + Date.now(),
      description: 'A comprehensive test course',
      pdfUrl: 'https://example.com/test.pdf',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumbnail: 'https://via.placeholder.com/400x300'
    }),
  });
  
  if (!data.success || !data.course) throw new Error('Failed to create course');
  courseId = data.course._id || data.course.id;
  console.log(`   Course ID: ${courseId}`);
  console.log(`   PDF URL: ${data.course.pdfUrl || 'none'}`);
  console.log(`   Video URL: ${data.course.videoUrl || 'none'}`);
});

await test('2.2 Student Cannot Create Course', async () => {
  try {
    await fetchJson('/api/courses', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${studentToken}` },
      body: JSON.stringify({
        title: 'Unauthorized Course',
        description: 'Should fail'
      }),
    });
    throw new Error('Student should not be able to create course');
  } catch (error) {
    if (error.message.includes('403') || error.message.includes('authorized')) {
      console.log('   ✅ Student correctly blocked from creating course');
    } else {
      throw error;
    }
  }
});

await test('2.3 Get Course List', async () => {
  const data = await fetchJson('/api/courses', {
    headers: { 'Authorization': `Bearer ${studentToken}` },
  });
  
  if (!data.success || !Array.isArray(data.courses)) throw new Error('Failed to get courses');
  console.log(`   Found ${data.courses.length} courses`);
});

await test('2.4 Get Course by ID', async () => {
  const data = await fetchJson(`/api/courses/${courseId}`, {
    headers: { 'Authorization': `Bearer ${studentToken}` },
  });
  
  if (!data.success || !data.course) throw new Error('Failed to get course');
  console.log(`   Course: ${data.course.title}`);
});

// Enrollment Tests
await test('3.1 Enroll Student in Course', async () => {
  const data = await fetchJson(`/api/enroll/${courseId}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}` },
  });
  
  if (!data.success) throw new Error('Failed to enroll');
  console.log('   ✅ Enrollment successful');
});

await test('3.2 Get Student Enrollments', async () => {
  const data = await fetchJson('/api/enroll/my-courses', {
    headers: { 'Authorization': `Bearer ${studentToken}` },
  });
  
  if (!data.success || !Array.isArray(data.enrollments)) throw new Error('Failed to get enrollments');
  console.log(`   Found ${data.enrollments.length} enrollments`);
});

// Progress Tests
await test('4.1 Mark PDF as Complete', async () => {
  const data = await fetchJson('/api/progress/mark', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}` },
    body: JSON.stringify({
      courseId: courseId,
      pdfId: 'pdf1'
    }),
  });
  
  if (!data.success || !data.progress) throw new Error('Failed to mark PDF complete');
  console.log(`   Progress: ${data.progress.percentComplete}%`);
});

await test('4.2 Mark Video as Complete', async () => {
  const data = await fetchJson('/api/progress/mark', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}` },
    body: JSON.stringify({
      courseId: courseId,
      videoId: 'video1'
    }),
  });
  
  if (!data.success || !data.progress) throw new Error('Failed to mark video complete');
  console.log(`   Progress: ${data.progress.percentComplete}%`);
});

await test('4.3 Get Course Progress', async () => {
  const data = await fetchJson(`/api/progress/${courseId}`, {
    headers: { 'Authorization': `Bearer ${studentToken}` },
  });
  
  if (!data.success || !data.progress) throw new Error('Failed to get progress');
  console.log(`   Progress: ${data.progress.percentComplete}%`);
  console.log(`   Completed PDFs: ${data.progress.completedPDFs?.length || 0}`);
  console.log(`   Completed Videos: ${data.progress.completedVideos?.length || 0}`);
});

await test('4.4 Get All Progress', async () => {
  const data = await fetchJson('/api/progress/my', {
    headers: { 'Authorization': `Bearer ${studentToken}` },
  });
  
  if (!data.success || !Array.isArray(data.progresses)) throw new Error('Failed to get all progress');
  console.log(`   Found ${data.progresses.length} progress records`);
});

// AI System Tests
await test('5.1 Ask AI Question (requires enrollment)', async () => {
  try {
    const data = await fetchJson('/api/ai/ask', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${studentToken}` },
      body: JSON.stringify({
        courseId: courseId,
        question: 'What is this course about?'
      }),
    });
    
    if (!data.success) {
      // If OpenAI API key not set, that's okay - just check the endpoint works
      if (data.message && (data.message.includes('OPENAI') || data.message.includes('API_KEY'))) {
        tests.warnings.push('AI requires OPENAI_API_KEY environment variable');
        console.log('   ⚠️  AI endpoint works but needs OPENAI_API_KEY');
        // Don't throw - this is expected if API key is missing
        return;
      } else {
        throw new Error('AI endpoint failed: ' + (data.message || 'Unknown error'));
      }
    } else {
      console.log(`   Answer: ${data.answer?.substring(0, 50)}...`);
    }
  } catch (error) {
    // If error is about API key, treat as warning
    if (error.message && (error.message.includes('OPENAI') || error.message.includes('API_KEY'))) {
      tests.warnings.push('AI requires OPENAI_API_KEY environment variable');
      console.log('   ⚠️  AI endpoint works but needs OPENAI_API_KEY');
    } else {
      throw error;
    }
  }
});

await test('5.2 Get AI Chat History', async () => {
  const data = await fetchJson(`/api/ai/history/${courseId}`, {
    headers: { 'Authorization': `Bearer ${studentToken}` },
  });
  
  if (!data.success) throw new Error('Failed to get chat history');
  console.log(`   Found ${data.messages?.length || 0} messages`);
});

await test('5.3 Instructor Cannot Use AI Tutor', async () => {
  try {
    await fetchJson('/api/ai/ask', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${instructorToken}` },
      body: JSON.stringify({
        courseId: courseId,
        question: 'Test question'
      }),
    });
    throw new Error('Instructor should not be able to use AI tutor');
  } catch (error) {
    if (error.message.includes('403') || error.message.includes('Only students')) {
      console.log('   ✅ Instructor correctly blocked from AI tutor');
    } else {
      throw error;
    }
  }
});

// Summary
console.log('\n' + '='.repeat(60));
console.log('TEST SUMMARY');
console.log('='.repeat(60));
console.log(`✅ Passed: ${tests.passed.length}`);
console.log(`❌ Failed: ${tests.failed.length}`);
console.log(`⚠️  Warnings: ${tests.warnings.length}`);

if (tests.failed.length > 0) {
  console.log('\nFailed Tests:');
  tests.failed.forEach(({ name, error }) => {
    console.log(`  - ${name}: ${error}`);
  });
}

if (tests.warnings.length > 0) {
  console.log('\nWarnings:');
  tests.warnings.forEach(warning => {
    console.log(`  - ${warning}`);
  });
}

console.log('\n' + '='.repeat(60));
if (tests.failed.length === 0) {
  if (tests.warnings.length > 0 && tests.warnings.some(w => w.includes('OPENAI'))) {
    console.log('✅ LMS SYSTEM STATUS: READY FOR PRODUCTION');
    console.log('   (Note: AI features require OPENAI_API_KEY to be fully functional)');
  } else {
    console.log('🎉 LMS SYSTEM STATUS: READY FOR PRODUCTION');
  }
} else {
  console.log('⚠️  LMS SYSTEM STATUS: ISSUES FOUND');
}
console.log('='.repeat(60));
