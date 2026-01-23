#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// Test the API endpoints
const API_BASE = 'http://localhost:5000/api';

// Get valid token from a test user - use basic credentials
const testInstructor = {
  email: 'instructor@test.com',
  password: 'password123'
};

async function login() {
  try {
    console.log('🔐 Logging in as instructor...');
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testInstructor)
    });
    
    const data = await res.json();
    if (data.token) {
      console.log('✅ Login successful');
      return data.token;
    } else {
      console.log('❌ Login failed:', data.message);
      return null;
    }
  } catch (e) {
    console.log('❌ Login error:', e.message);
    return null;
  }
}

async function test() {
  const token = await login();
  if (!token) {
    console.log('\n📝 Note: Try creating an instructor account first');
    console.log('   Email: instructor@test.com');
    console.log('   Password: password123');
    process.exit(0);
  }

  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };

  try {
    // Get courses
    console.log('\n📚 Fetching courses...');
    const coursesRes = await fetch(`${API_BASE}/courses`, { headers });
    const coursesData = await coursesRes.json();
    
    if (!coursesData.courses || coursesData.courses.length === 0) {
      console.log('❌ No courses found');
      return;
    }

    const course = coursesData.courses[0];
    console.log(`✅ Found ${coursesData.courses.length} courses`);
    console.log(`   Using course: ${course.title} (${course._id})`);

    // Create test thumbnail
    console.log('\n📸 Creating test thumbnail...');
    const thumbnailBuffer = Buffer.from('fake image data for testing');
    fs.writeFileSync('/tmp/test-thumbnail.jpg', thumbnailBuffer);

    // Try uploading thumbnail
    console.log('⬆️  Uploading thumbnail...');
    const formData = new FormData();
    formData.append('thumbnail', new File([thumbnailBuffer], 'test.jpg', { type: 'image/jpeg' }));

    const thumbRes = await fetch(`${API_BASE}/courses/${course._id}/thumbnail`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });

    const thumbData = await thumbRes.json();
    console.log(`Status: ${thumbRes.status}`);
    console.log(`Response:`, thumbData);

  } catch (e) {
    console.error('❌ Error:', e.message);
  }
}

test();
