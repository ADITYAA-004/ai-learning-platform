async function testSecurityValidation() {
  try {
    console.log('🔍 Testing Security Validation...');
    
    // Test weak password rejection
    console.log('Testing weak password rejection...');
    const weakPasswordResponse = await fetch('http://localhost:5000/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'weak@test.com',
        password: '123' // Weak password
      })
    });
    
    const weakPasswordData = await weakPasswordResponse.json();
    
    if (!weakPasswordData.success && weakPasswordResponse.status === 400) {
      console.log('✅ Weak passwords properly rejected');
    } else {
      console.log('❌ Weak passwords were accepted (security issue)');
    }

    // Test invalid email rejection
    console.log('Testing invalid email rejection...');
    const invalidEmailResponse = await fetch('http://localhost:5000/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'invalid-email',
        password: 'ValidPassword123!'
      })
    });
    
    const invalidEmailData = await invalidEmailResponse.json();
    
    if (!invalidEmailData.success && invalidEmailResponse.status === 400) {
      console.log('✅ Invalid emails properly rejected');
    } else {
      console.log('❌ Invalid emails were accepted (security issue)');
    }

    // Test SQL injection protection
    console.log('Testing SQL injection protection...');
    const sqlInjectionResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: "'; DROP TABLE users; --",
        password: 'anything'
      })
    });
    
    const sqlInjectionData = await sqlInjectionResponse.json();
    
    if (!sqlInjectionData.success && sqlInjectionResponse.status === 401) {
      console.log('✅ SQL injection properly handled');
    } else {
      console.log('❌ SQL injection vulnerability detected');
    }

    // Test unauthorized access
    console.log('Testing unauthorized access...');
    const unauthorizedResponse = await fetch('http://localhost:5000/api/courses', {
      method: 'GET'
      // No authorization header
    });
    
    const unauthorizedData = await unauthorizedResponse.json();
    
    if (!unauthorizedData.success && unauthorizedResponse.status === 401) {
      console.log('✅ Unauthorized access properly blocked');
    } else {
      console.log('❌ Unauthorized access allowed (security issue)');
    }

    // Test role-based access
    console.log('Testing role-based access...');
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
    
    // Try to create course as student
    const studentCourseResponse = await fetch('http://localhost:5000/api/courses', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        title: 'Unauthorized Course',
        description: 'This should not be allowed'
      })
    });
    
    const studentCourseData = await studentCourseResponse.json();
    
    if (!studentCourseData.success && studentCourseResponse.status === 403) {
      console.log('✅ Role-based access properly enforced');
    } else {
      console.log('❌ Role-based access not enforced (security issue)');
    }
    
  } catch (error) {
    console.error('❌ Security test error:', error.message);
  }
}

testSecurityValidation();
