#!/usr/bin/env node

/**
 * Check available test users and courses
 */

const http = require('http');

const API_BASE = 'http://localhost:5000/api';

// Test credentials to try
const testCredentials = [
  { email: 'student@test.com', password: 'password123' },
  { email: 'instructor@test.com', password: 'password123' },
  { email: 'admin@test.com', password: 'password123' },
  { email: 'test@example.com', password: 'password123' },
  { email: 'user@test.com', password: 'password' },
  { email: 'teacher@test.com', password: 'password' }
];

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

async function findValidCredentials() {
  console.log('🔍 Searching for valid test credentials...\n');

  for (const cred of testCredentials) {
    try {
      const res = await request('POST', '/auth/login', {}, cred);
      if (res.status === 200 && res.data.token) {
        console.log(`✅ Valid credentials found:`);
        console.log(`   Email: ${cred.email}`);
        console.log(`   Password: ${cred.password}`);
        console.log(`   Token: ${res.data.token.substring(0, 20)}...`);
        console.log(`   Role: ${res.data.user?.role || 'unknown'}\n`);

        // Try to get courses
        const coursesRes = await request('GET', '/courses', {
          'Authorization': `Bearer ${res.data.token}`
        });

        if (coursesRes.status === 200) {
          console.log(`📚 Available courses: ${coursesRes.data.courses?.length || 0}`);
          if (coursesRes.data.courses && coursesRes.data.courses.length > 0) {
            const course = coursesRes.data.courses[0];
            console.log(`   First course: ${course.title} (ID: ${course._id})`);
            console.log(`   Instructor: ${course.instructor?.email || 'unknown'}`);
          }
        }
        return true;
      }
    } catch (e) {
      // Continue
    }
  }

  console.log('❌ No valid credentials found');
  console.log('\n💡 Suggestion: Create a new user via signup page');
  return false;
}

findValidCredentials();
