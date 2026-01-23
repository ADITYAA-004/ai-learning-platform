async function testProgress() {
  try {
    console.log('🔍 Testing Progress Tracking...');
    
    // Login student and instructor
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
      
      // Create and enroll in course
      const courseResponse = await fetch('http://localhost:5000/api/courses', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${instructorToken}`
        },
        body: JSON.stringify({
          title: 'Test Course for Progress',
          description: 'Course for testing progress functionality.',
          videoUrl: 'https://example.com/video.mp4'
        })
      });
      
      const courseData = await courseResponse.json();
      
      if (courseData.success) {
        console.log('✅ Course created');
        const courseId = courseData.course._id;
        
        // Enroll student
        await fetch(`http://localhost:5000/api/enroll/${courseId}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${studentToken}` }
        });
        
        // Test progress marking
        console.log('Testing progress marking...');
        const progressResponse = await fetch('http://localhost:5000/api/progress/mark', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${studentToken}`
          },
          body: JSON.stringify({
            courseId,
            videoId: 'test-video-1'
          })
        });
        
        const progressData = await progressResponse.json();
        
        if (progressData.success) {
          console.log('✅ Progress marking successful');
          
          // Test progress retrieval
          console.log('Testing progress retrieval...');
          const getProgressResponse = await fetch(`http://localhost:5000/api/progress/${courseId}`, {
            headers: { Authorization: `Bearer ${studentToken}` }
          });
          
          const getProgressData = await getProgressResponse.json();
          
          if (getProgressData.success) {
            console.log('✅ Progress retrieval successful');
            console.log('Progress:', getProgressData.progress);
          } else {
            console.log('❌ Progress retrieval failed:', getProgressData.message);
          }
          
          // Test all progress retrieval
          console.log('Testing all progress retrieval...');
          const allProgressResponse = await fetch('http://localhost:5000/api/progress/my', {
            headers: { Authorization: `Bearer ${studentToken}` }
          });
          
          const allProgressData = await allProgressResponse.json();
          
          if (allProgressData.success) {
            console.log('✅ All progress retrieval successful');
            console.log('All Progress:', allProgressData.progresses);
          } else {
            console.log('❌ All progress retrieval failed:', allProgressData.message);
          }
        } else {
          console.log('❌ Progress marking failed:', progressData.message);
        }
      } else {
        console.log('❌ Course creation failed:', courseData.message);
      }
    } else {
      console.log('❌ User login failed');
    }
    
  } catch (error) {
    console.error('❌ Progress test error:', error.message);
  }
}

testProgress();
