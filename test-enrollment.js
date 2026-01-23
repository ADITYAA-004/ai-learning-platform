async function testEnrollment() {
  try {
    console.log('🔍 Testing Enrollment System...');
    
    // Create student and instructor
    const studentResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'TestPassword123!'
      })
    });
    
    const studentData = await studentResponse.json();
    const studentToken = studentData.token;
    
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
    
    if (studentData.success && instructorData.success) {
      console.log('✅ Both users logged in');
      
      // Create a course to enroll in
      console.log('Creating test course...');
      const courseResponse = await fetch('http://localhost:5000/api/courses', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${instructorToken}`
        },
        body: JSON.stringify({
          title: 'Test Course for Enrollment',
          description: 'Course for testing enrollment functionality.',
          videoUrl: 'https://example.com/video.mp4'
        })
      });
      
      const courseData = await courseResponse.json();
      
      if (courseData.success) {
        console.log('✅ Course created');
        const courseId = courseData.course._id;
        
        // Test course enrollment
        console.log('Testing course enrollment...');
        const enrollResponse = await fetch(`http://localhost:5000/api/enroll/${courseId}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${studentToken}` }
        });
        
        const enrollData = await enrollResponse.json();
        
        if (enrollData.success) {
          console.log('✅ Course enrollment successful');
          
          // Test duplicate enrollment prevention
          console.log('Testing duplicate enrollment prevention...');
          const duplicateEnrollResponse = await fetch(`http://localhost:5000/api/enroll/${courseId}`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${studentToken}` }
          });
          
          const duplicateData = await duplicateEnrollResponse.json();
          
          if (!duplicateData.success && duplicateEnrollResponse.status === 400) {
            console.log('✅ Duplicate enrollment properly prevented');
          } else {
            console.log('❌ Duplicate enrollment not prevented');
          }
          
          // Test my courses retrieval
          console.log('Testing my courses retrieval...');
          const myCoursesResponse = await fetch('http://localhost:5000/api/enroll/my-courses', {
            headers: { Authorization: `Bearer ${studentToken}` }
          });
          
          const myCoursesData = await myCoursesResponse.json();
          
          if (myCoursesData.success) {
            console.log('✅ My courses retrieval successful');
            console.log('Enrolled courses:', myCoursesData.enrollments);
          } else {
            console.log('❌ My courses retrieval failed:', myCoursesData.message);
          }
        } else {
          console.log('❌ Course enrollment failed:', enrollData.message);
        }
      } else {
        console.log('❌ Course creation failed:', courseData.message);
      }
    } else {
      console.log('❌ User login failed');
    }
    
  } catch (error) {
    console.error('❌ Enrollment test error:', error.message);
  }
}

testEnrollment();
