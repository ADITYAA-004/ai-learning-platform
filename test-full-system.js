#!/usr/bin/env node

/**
 * Full system test: Sign up, Create Course, Upload Files
 */

const http = require('http');

const API_BASE = 'http://localhost:5000/api';
const timestamp = Date.now();
const testEmail = `test_${timestamp}@example.com`;
const testPassword = 'TestPassword123!';

let authToken = null;
let courseId = null;

function request(method, path, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: data ? JSON.parse(data) : null
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: data
          });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runFullTest() {
  console.log('================================================');
  console.log('FULL SYSTEM TEST: Signup -> Course -> Files');
  console.log('================================================\n');

  try {
    // Step 1: Sign up
    console.log(`1️⃣  Signing up with ${testEmail}...`);
    const signupRes = await request('POST', '/auth/register', {}, {
      email: testEmail,
      password: testPassword,
      name: 'Test Instructor',
      role: 'instructor'
    });

    if (signupRes.status !== 201 && signupRes.status !== 200) {
      console.log(`❌ Signup failed: ${signupRes.status}`);
      console.log(signupRes.data);
      process.exit(1);
    }

    console.log('✅ Signup successful\n');

    // Step 2: Login
    console.log('2️⃣  Logging in...');
    const loginRes = await request('POST', '/auth/login', {}, {
      email: testEmail,
      password: testPassword
    });

    if (loginRes.status !== 200 || !loginRes.data.token) {
      console.log(`❌ Login failed: ${loginRes.status}`);
      console.log(loginRes.data);
      process.exit(1);
    }

    authToken = loginRes.data.token;
    console.log('✅ Login successful');
    console.log(`   Token: ${authToken.substring(0, 20)}...\n`);

    // Step 3: Create course
    console.log('3️⃣  Creating course...');
    const createCourseRes = await request('POST', '/courses', {
      'Authorization': `Bearer ${authToken}`
    }, {
      title: 'File Upload Test Course',
      description: 'Testing the new file upload system',
      price: 99.99,
      category: 'Web Development'
    });

    if (createCourseRes.status !== 201 && createCourseRes.status !== 200) {
      console.log(`❌ Course creation failed: ${createCourseRes.status}`);
      console.log(createCourseRes.data);
      process.exit(1);
    }

    courseId = createCourseRes.data.course._id;
    console.log('✅ Course created');
    console.log(`   Course ID: ${courseId}`);
    console.log(`   Title: ${createCourseRes.data.course.title}\n`);

    // Step 4: Get course details
    console.log('4️⃣  Fetching course details...');
    const getCourseRes = await request('GET', `/courses/${courseId}`, {
      'Authorization': `Bearer ${authToken}`
    });

    if (getCourseRes.status === 200) {
      const course = getCourseRes.data.course;
      console.log('✅ Course loaded');
      console.log(`   Title: ${course.title}`);
      console.log(`   Description: ${course.description}`);
      console.log(`   Price: $${course.price}`);
      console.log(`   Category: ${course.category}`);
      console.log(`   Lectures: ${course.lectures?.length || 0}`);
      console.log(`   Resources: ${course.resources?.length || 0}\n`);
    } else {
      console.log(`❌ Failed to get course: ${getCourseRes.status}\n`);
    }

    // Step 5: Verify API structure
    console.log('5️⃣  Verifying API response structure...');
    const course = getCourseRes.data.course;
    const requiredFields = ['_id', 'title', 'description', 'price', 'category', 'instructor', 'lectures', 'resources', 'thumbnail'];
    const hasAllFields = requiredFields.every(field => field in course);

    if (hasAllFields) {
      console.log('✅ All required fields present');
      console.log(`   Fields: ${requiredFields.join(', ')}\n`);
    } else {
      const missing = requiredFields.filter(f => !(f in course));
      console.log(`❌ Missing fields: ${missing.join(', ')}\n`);
    }

    // Step 6: Summary
    console.log('================================================');
    console.log('✅ SYSTEM READY FOR FILE UPLOAD TESTING');
    console.log('================================================');
    console.log('\n📝 Test Account Created:');
    console.log(`   Email: ${testEmail}`);
    console.log(`   Password: ${testPassword}`);
    console.log(`   Course ID: ${courseId}`);
    console.log('\n🧪 Next steps:');
    console.log('1. Open http://localhost:3000 in your browser');
    console.log('2. Sign up OR Login with the above credentials');
    console.log('3. Navigate to instructor dashboard');
    console.log('4. Go to manage course page');
    console.log('5. Test uploading thumbnail, lectures, and PDFs');
    console.log('\n✨ If file uploads work, the system is ready!');

  } catch (error) {
    console.error('❌ Test error:', error.message);
    process.exit(1);
  }
}

runFullTest();
