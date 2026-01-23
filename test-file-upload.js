const fs = require('fs');
const path = require('path');
const http = require('http');
const FormData = require('form-data');

// Test configuration
const API_URL = 'http://localhost:5000';
const TEST_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY3MjQwZjk5ZmZiNzI4MjE0ZTg0ZGQ4MCIsImVtYWlsIjoiaW5zdHJ1Y3RvckB0ZXN0LmNvbSIsInJvbGUiOiJpbnN0cnVjdG9yIiwiaWF0IjoxNzMwNzIzMDU1fQ.kWLCLxZY-d0d_RGVPt1bqKM1CL2_WJCQvQ_4xW8fJ9c';

// Create test files
const createTestFile = (name, size = 1024) => {
  const buffer = Buffer.alloc(size, 'test content');
  fs.writeFileSync(name, buffer);
};

// Make HTTP request
const makeRequest = (method, pathname, data = null, headers = {}) => {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: pathname,
      method: method,
      headers: {
        'Authorization': `Bearer ${TEST_TOKEN}`,
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(body)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: body
          });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(data);
    }
    req.end();
  });
};

// Upload file with FormData
const uploadFile = (method, pathname, files) => {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    
    // Add files to form
    Object.entries(files).forEach(([fieldName, filePath]) => {
      form.append(fieldName, fs.createReadStream(filePath));
    });

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: pathname,
      method: method,
      headers: {
        'Authorization': `Bearer ${TEST_TOKEN}`,
        ...form.getHeaders()
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(body)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: body
          });
        }
      });
    });

    req.on('error', reject);
    form.pipe(req);
  });
};

// Run tests
const runTests = async () => {
  try {
    console.log('🧪 Testing File Upload System\n');
    
    // Get existing course ID or create one
    let courseId = null;
    
    // Try to get first course
    const coursesRes = await makeRequest('GET', '/api/courses');
    if (coursesRes.data.courses && coursesRes.data.courses.length > 0) {
      courseId = coursesRes.data.courses[0]._id;
      console.log(`✅ Using existing course: ${courseId}`);
    } else {
      // Create a new course
      console.log('📝 Creating test course...');
      const createRes = await makeRequest('POST', '/api/courses', JSON.stringify({
        title: 'File Upload Test Course',
        description: 'Testing file uploads',
        price: 49.99,
        category: 'Web Development'
      }), { 'Content-Type': 'application/json' });
      
      if (createRes.status === 201 || createRes.status === 200) {
        courseId = createRes.data.course._id;
        console.log(`✅ Course created: ${courseId}`);
      } else {
        console.error(`❌ Failed to create course: ${createRes.status}`);
        console.error(createRes.data);
        return;
      }
    }

    // Create test files
    console.log('\n📄 Creating test files...');
    createTestFile('/tmp/test-thumbnail.jpg', 5000);
    createTestFile('/tmp/test-video.mp4', 10000);
    createTestFile('/tmp/test-document.pdf', 3000);
    console.log('✅ Test files created');

    // Test thumbnail upload
    console.log('\n📸 Testing thumbnail upload...');
    try {
      const thumbRes = await uploadFile('PUT', `/api/courses/${courseId}/thumbnail`, {
        thumbnail: '/tmp/test-thumbnail.jpg'
      });
      if (thumbRes.status === 200) {
        console.log('✅ Thumbnail uploaded successfully');
        console.log(`   URL: ${thumbRes.data.thumbnail}`);
      } else {
        console.log(`❌ Thumbnail upload failed: ${thumbRes.status}`);
        console.log(thumbRes.data);
      }
    } catch (e) {
      console.error('❌ Thumbnail upload error:', e.message);
    }

    // Test lecture upload
    console.log('\n🎬 Testing lecture upload...');
    try {
      const lectureRes = await uploadFile('POST', `/api/courses/${courseId}/lectures`, {
        video: '/tmp/test-video.mp4'
      });
      
      if (lectureRes.status === 201 || lectureRes.status === 200) {
        console.log('✅ Lecture uploaded successfully');
        if (lectureRes.data.course?.lectures?.length > 0) {
          console.log(`   Title: ${lectureRes.data.course.lectures[lectureRes.data.course.lectures.length - 1].title}`);
        }
      } else {
        console.log(`❌ Lecture upload failed: ${lectureRes.status}`);
        console.log(lectureRes.data);
      }
    } catch (e) {
      console.error('❌ Lecture upload error:', e.message);
    }

    // Test resource (PDF) upload
    console.log('\n📕 Testing resource (PDF) upload...');
    try {
      const resourceRes = await uploadFile('POST', `/api/courses/${courseId}/resources`, {
        pdf: '/tmp/test-document.pdf'
      });
      
      if (resourceRes.status === 201 || resourceRes.status === 200) {
        console.log('✅ Resource uploaded successfully');
        if (resourceRes.data.course?.resources?.length > 0) {
          console.log(`   Title: ${resourceRes.data.course.resources[resourceRes.data.course.resources.length - 1].title}`);
        }
      } else {
        console.log(`❌ Resource upload failed: ${resourceRes.status}`);
        console.log(resourceRes.data);
      }
    } catch (e) {
      console.error('❌ Resource upload error:', e.message);
    }

    // Fetch updated course
    console.log('\n📊 Fetching updated course...');
    const finalRes = await makeRequest('GET', `/api/courses/${courseId}`);
    if (finalRes.status === 200) {
      console.log('✅ Course fetched successfully');
      console.log(`   Thumbnail: ${finalRes.data.course.thumbnail ? '✅' : '❌'}`);
      console.log(`   Lectures: ${finalRes.data.course.lectures?.length || 0}`);
      console.log(`   Resources: ${finalRes.data.course.resources?.length || 0}`);
    } else {
      console.log(`❌ Failed to fetch course: ${finalRes.status}`);
    }

    // Cleanup
    console.log('\n🧹 Cleaning up test files...');
    fs.unlinkSync('/tmp/test-thumbnail.jpg');
    fs.unlinkSync('/tmp/test-video.mp4');
    fs.unlinkSync('/tmp/test-document.pdf');
    console.log('✅ Cleanup complete');

  } catch (error) {
    console.error('Error:', error);
  }
};

runTests();
