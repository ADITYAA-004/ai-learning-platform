async function testCourses() {
  try {
    console.log('🔍 Testing Course Management...');
    
    // Create instructor
    console.log('Creating instructor...');
    const instructorResponse = await fetch('http://localhost:5000/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Instructor',
        email: 'instructor@example.com',
        password: 'InstructorPass123!',
        role: 'instructor'
      })
    });
    
    const instructorData = await instructorResponse.json();
    
    if (instructorData.success) {
      console.log('✅ Instructor created');
      const instructorToken = instructorData.token;
      
      // Test course creation
      console.log('Testing course creation...');
      const courseResponse = await fetch('http://localhost:5000/api/courses', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${instructorToken}`
        },
        body: JSON.stringify({
          title: 'Test Course for Verification',
          description: 'This is a comprehensive test course to verify all functionality is working correctly after fixes applied.',
          videoUrl: 'https://example.com/video.mp4'
        })
      });
      
      const courseData = await courseResponse.json();
      
      if (courseData.success) {
        console.log('✅ Course creation successful');
        console.log('Course:', courseData.course);
        const courseId = courseData.course._id;
        
        // Test course retrieval
        console.log('Testing course retrieval...');
        const getCourseResponse = await fetch(`http://localhost:5000/api/courses/${courseId}`, {
          headers: { Authorization: `Bearer ${instructorToken}` }
        });
        
        const getCourseData = await getCourseResponse.json();
        
        if (getCourseData.success) {
          console.log('✅ Course retrieval successful');
        } else {
          console.log('❌ Course retrieval failed:', getCourseData.message);
        }
        
        // Test course update
        console.log('Testing course update...');
        const updateResponse = await fetch(`http://localhost:5000/api/courses/${courseId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${instructorToken}`
          },
          body: JSON.stringify({
            title: 'Updated Test Course',
            description: 'Updated description for testing'
          })
        });
        
        const updateData = await updateResponse.json();
        
        if (updateData.success) {
          console.log('✅ Course update successful');
        } else {
          console.log('❌ Course update failed:', updateData.message);
        }
        
        // Test course deletion
        console.log('Testing course deletion...');
        const deleteResponse = await fetch(`http://localhost:5000/api/courses/${courseId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${instructorToken}` }
        });
        
        const deleteData = await deleteResponse.json();
        
        if (deleteData.success) {
          console.log('✅ Course deletion successful');
        } else {
          console.log('❌ Course deletion failed:', deleteData.message);
        }
      } else {
        console.log('❌ Course creation failed:', courseData.message);
      }
    } else {
      console.log('❌ Instructor creation failed:', instructorData.message);
    }
    
  } catch (error) {
    console.error('❌ Course test error:', error.message);
  }
}

testCourses();
