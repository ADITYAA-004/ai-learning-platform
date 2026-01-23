const fs = require('fs');
const FormData = require('form-data');

async function testUploadSecurity() {
  try {
    console.log('🔍 Testing File Upload Security...');
    
    // Login instructor
    const instructorResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'instructor@example.com',
        password: 'InstructorPass123!'
      })
    });
    
    const instructorData = await instructorResponse.json();
    const instructorToken = instructorData.token;
    
    if (instructorData.success) {
      console.log('✅ Instructor logged in');
      
      // Test file size limit
      console.log('Testing file size limits...');
      const largeBuffer = Buffer.alloc(11 * 1024 * 1024); // 11MB
      const formData = new FormData();
      formData.append('title', 'Test Course');
      formData.append('description', 'Test Description');
      formData.append('pdf', largeBuffer, { filename: 'large-file.pdf', contentType: 'application/pdf' });
      
      const largeFileResponse = await fetch('http://localhost:5000/api/courses', {
        method: 'POST',
        headers: { 
          Authorization: `Bearer ${instructorToken}`,
          ...formData.getHeaders()
        },
        body: formData
      });
      
      const largeFileData = await largeFileResponse.json();
      
      if (largeFileResponse.status === 400) {
        console.log('✅ Large files properly rejected');
      } else {
        console.log('❌ Large files were accepted (security issue)');
      }
      
      // Test file type validation
      console.log('Testing file type validation...');
      const executableBuffer = Buffer.from('fake executable content');
      const maliciousFormData = new FormData();
      maliciousFormData.append('title', 'Test Course');
      maliciousFormData.append('pdf', executableBuffer, { filename: 'malicious.exe', contentType: 'application/octet-stream' });
      
      const maliciousFileResponse = await fetch('http://localhost:5000/api/courses', {
        method: 'POST',
        headers: { 
          Authorization: `Bearer ${instructorToken}`,
          ...maliciousFormData.getHeaders()
        },
        body: maliciousFormData
      });
      
      const maliciousFileData = await maliciousFileResponse.json();
      
      if (maliciousFileResponse.status === 400) {
        console.log('✅ Malicious files properly rejected');
      } else {
        console.log('❌ Malicious files were accepted (security issue)');
      }
      
      // Test valid file upload
      console.log('Testing valid file upload...');
      const validBuffer = Buffer.from('%PDF-1.4\nvalid pdf content');
      const validFormData = new FormData();
      validFormData.append('title', 'Test Course with Valid PDF');
      validFormData.append('description', 'Test Description with valid PDF');
      validFormData.append('pdf', validBuffer, { filename: 'valid.pdf', contentType: 'application/pdf' });
      
      const validFileResponse = await fetch('http://localhost:5000/api/courses', {
        method: 'POST',
        headers: { 
          Authorization: `Bearer ${instructorToken}`,
          ...validFormData.getHeaders()
        },
        body: validFormData
      });
      
      const validFileData = await validFileResponse.json();
      
      if (validFileResponse.status === 201) {
        console.log('✅ Valid files properly accepted');
      } else {
        console.log('❌ Valid files were rejected:', validFileData.message);
      }
    } else {
      console.log('❌ Instructor login failed');
    }
    
  } catch (error) {
    console.error('❌ Upload test error:', error.message);
  }
}

testUploadSecurity();
