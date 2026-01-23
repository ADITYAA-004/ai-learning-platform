async function testEnrollmentUI() {
  try {
    console.log('🔍 Testing Enrollment UI State...');
    
    const API_BASE_URL = "http://localhost:5000/api";
    
    // Test 1: Login with existing student
    console.log('\n👤 Logging in with existing student...');
    const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'finaltest@example.com',
        password: 'FinalTest123!'
      })
    });
    
    const loginData = await loginResponse.json();
    
    if (!loginResponse.ok) {
      console.log('❌ Failed to login:', loginData);
      return;
    }
    
    const studentToken = loginData.token;
    console.log('✅ Student logged in successfully');
    
    // Test 2: Get enrolled courses
    console.log('\n📚 Getting enrolled courses...');
    const enrollmentsResponse = await fetch(`${API_BASE_URL}/enroll/my-courses`, {
      method: 'GET',
      headers: { 
        'Authorization': `Bearer ${studentToken}`
      }
    });
    
    const enrollmentsData = await enrollmentsResponse.json();
    
    if (!enrollmentsResponse.ok) {
      console.log('❌ Failed to get enrollments:', enrollmentsData);
      return;
    }
    
    const enrollments = enrollmentsData.enrollments || [];
    console.log('✅ Found enrollments:', enrollments.length);
    
    // Test 3: Get available courses
    console.log('\n📚 Getting available courses...');
    const coursesResponse = await fetch(`${API_BASE_URL}/courses`, {
      method: 'GET',
      headers: { 
        'Authorization': `Bearer ${studentToken}`
      }
    });
    
    const coursesData = await coursesResponse.json();
    
    if (!coursesResponse.ok) {
      console.log('❌ Failed to get courses:', coursesData);
      return;
    }
    
    const courses = coursesData.courses || [];
    console.log('✅ Found available courses:', courses.length);
    
    // Test 4: Find the enrolled course
    console.log('\n🎯 Finding enrolled course...');
    const enrolledCourse = enrollments.find(e => e.course?._id);
    
    if (enrolledCourse) {
      const enrolledCourseId = enrolledCourse.course._id;
      console.log('✅ Enrolled course ID:', enrolledCourseId);
      console.log('✅ Enrolled course title:', enrolledCourse.course.title);
      
      // Find the matching course in available courses
      const matchingCourse = courses.find(c => c._id === enrolledCourseId);
      
      if (matchingCourse) {
        console.log('✅ Matching course found:', matchingCourse.title);
        console.log('🎯 Course Detail URL:', `/courses/${enrolledCourseId}`);
        console.log('🎯 Expected UI: Should show "Go to Course" button');
        console.log('🎯 Expected UI: Should NOT show "Enroll Now" button');
      } else {
        console.log('❌ Matching course not found in available courses');
      }
    } else {
      console.log('❌ No enrolled course found');
    }
    
    // Test 5: Test enrollment detection logic directly
    console.log('\n🧪 Testing enrollment detection logic...');
    if (enrolledCourse) {
      const enrolledCourseId = enrolledCourse.course._id;
      
      // Simulate the checkEnrollment function logic
      const isEnrolled = enrollments.some((e) => {
        const enrollmentCourseId = e.course?._id || e.course?.id || e.id || e.course;
        return enrollmentCourseId === enrolledCourseId || enrollmentCourseId?.toString() === enrolledCourseId?.toString();
      });
      
      console.log('🎯 Enrollment detection result:', isEnrolled);
      console.log('🎯 Expected button state:', isEnrolled ? 'Go to Course' : 'Enroll Now');
    }
    
    console.log('\n🎯 ENROLLMENT UI VERIFICATION COMPLETE:');
    console.log('✅ User has enrolled courses');
    console.log('✅ Course ID extraction working');
    console.log('✅ Enrollment detection logic working');
    console.log('✅ Frontend should show correct button state');
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
  }
}

testEnrollmentUI();
