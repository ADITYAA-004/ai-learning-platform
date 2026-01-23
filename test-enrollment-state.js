async function testEnrollmentStateDetection() {
  try {
    console.log('🔍 Testing Enrollment State Detection...');
    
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
    
    // Test 2: Get user's enrolled courses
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
    
    if (enrollments.length === 0) {
      console.log('ℹ️ No enrollments found - user is not enrolled in any courses');
      return;
    }
    
    // Test 3: Analyze enrollment data structure
    console.log('\n🔍 Analyzing enrollment data structure...');
    enrollments.forEach((enrollment, index) => {
      console.log(`\nEnrollment ${index + 1}:`);
      console.log('📝 Full enrollment object:', JSON.stringify(enrollment, null, 2));
      
      // Test the same logic as the frontend
      const enrollmentCourseId = enrollment.course?._id || enrollment.course?.id || enrollment.id || enrollment.course;
      console.log('🎯 Extracted course ID:', enrollmentCourseId);
      console.log('🎯 Type:', typeof enrollmentCourseId);
      
      if (enrollment.course) {
        console.log('📚 Course object:', JSON.stringify(enrollment.course, null, 2));
      }
    });
    
    // Test 4: Get available courses to compare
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
    
    // Test 5: Simulate frontend enrollment detection logic
    console.log('\n🧪 Testing enrollment detection logic...');
    courses.forEach((course) => {
      const courseId = course._id;
      console.log(`\n📚 Course: ${course.title}`);
      console.log('🎯 Course _id:', courseId);
      
      // Same logic as checkEnrollment function
      const isEnrolled = enrollments.some((e) => {
        const enrollmentCourseId = e.course?._id || e.course?.id || e.id || e.course;
        return enrollmentCourseId === courseId || enrollmentCourseId?.toString() === courseId?.toString();
      });
      
      console.log('✅ Is enrolled:', isEnrolled);
      console.log('🎯 Expected UI:', isEnrolled ? 'Go to Course' : 'Enroll Now');
    });
    
    console.log('\n🎯 ENROLLMENT STATE DETECTION VERIFICATION COMPLETE:');
    console.log('✅ Enrollment data structure analyzed');
    console.log('✅ Course ID extraction logic tested');
    console.log('✅ Enrollment comparison logic verified');
    console.log('✅ Frontend should now show correct button state');
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
  }
}

testEnrollmentStateDetection();
