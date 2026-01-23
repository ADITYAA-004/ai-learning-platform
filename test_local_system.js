// Local System Test Script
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

console.log('🧪 Testing Local Production System\n');
console.log('='.repeat(60));

// Test 1: Health Check
await test('Backend Health Check (localhost:5000)', async () => {
  const data = await fetchJson('/api/health');
  if (!data.status || data.status !== 'OK') {
    throw new Error('Health check failed');
  }
  console.log(`   Response: ${JSON.stringify(data)}`);
});

// Test 2: Register User
let testUser = {
  name: `Local Test User ${Date.now()}`,
  email: `localtest${Date.now()}@example.com`,
  password: 'Test123456',
  role: 'student'
};

let authToken = null;
let userId = null;

await test('User Registration', async () => {
  const data = await fetchJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(testUser),
  });
  
  if (!data.success || !data.token || !data.user) {
    throw new Error('Registration failed - missing token or user');
  }
  
  authToken = data.token;
  userId = data.user.id;
  console.log(`   User ID: ${userId}`);
  console.log(`   Token: ${authToken.substring(0, 20)}...`);
});

// Test 3: Login
await test('User Login', async () => {
  const data = await fetchJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: testUser.email,
      password: testUser.password,
    }),
  });
  
  if (!data.success || !data.token || !data.user) {
    throw new Error('Login failed - missing token or user');
  }
  
  if (data.user.id !== userId) {
    throw new Error('Login returned different user ID');
  }
  
  authToken = data.token;
  console.log(`   User: ${data.user.name} (${data.user.email})`);
});

// Test 4: Get Current User
await test('Get Current User (JWT)', async () => {
  const data = await fetchJson('/api/auth/me', {
    headers: {
      'Authorization': `Bearer ${authToken}`,
    },
  });
  
  if (!data.success || !data.user) {
    throw new Error('Failed to get current user');
  }
  
  if (data.user.id !== userId) {
    throw new Error('Returned user ID mismatch');
  }
  
  console.log(`   User: ${data.user.name} (${data.user.email}, ${data.user.role})`);
});

// Test 5: Get Courses
let courses = [];
await test('Get Course List', async () => {
  const data = await fetchJson('/api/courses', {
    headers: {
      'Authorization': `Bearer ${authToken}`,
    },
  });
  
  if (!data.success || !Array.isArray(data.courses)) {
    throw new Error('Failed to get courses');
  }
  
  courses = data.courses;
  console.log(`   Found ${courses.length} courses`);
});

// Test 6: Get Course by ID
if (courses.length > 0) {
  await test('Get Course by ID', async () => {
    const courseId = courses[0]._id || courses[0].id;
    const data = await fetchJson(`/api/courses/${courseId}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
      },
    });
    
    if (!data.success || !data.course) {
      throw new Error('Failed to get course details');
    }
    
    console.log(`   Course: ${data.course.title}`);
    if (data.course.pdfUrl) {
      console.log(`   PDF URL: ${data.course.pdfUrl}`);
    }
    if (data.course.videoUrl) {
      console.log(`   Video URL: ${data.course.videoUrl}`);
    }
  });
} else {
  tests.warnings.push('No courses available to test course detail');
}

// Test 7: CORS Check
await test('CORS Configuration', async () => {
  const response = await fetch(`${API_URL}/api/health`, {
    method: 'OPTIONS',
  });
  
  const corsHeader = response.headers.get('access-control-allow-origin');
  if (!corsHeader) {
    tests.warnings.push('CORS header not found');
  } else {
    console.log(`   CORS header: ${corsHeader}`);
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
  console.log('🎉 LOCAL SYSTEM STATUS: READY');
} else {
  console.log('⚠️  LOCAL SYSTEM STATUS: HAS ISSUES');
}
console.log('='.repeat(60));

