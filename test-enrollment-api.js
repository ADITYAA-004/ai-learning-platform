async function testEnrollment() {
  try {
    console.log('🔍 Testing Enrollment API...');
    
    const API_BASE_URL = "http://localhost:5000/api";
    
    // Test enrollment directly
    console.log('\n🎯 Testing enrollment...');
    const enrollResponse = await fetch(`${API_BASE_URL}/enroll/test-course-id`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer test-token`
      }
    });
    
    const enrollData = await enrollResponse.json();
    
    if (enrollResponse.ok && enrollData.success) {
      console.log('✅ SUCCESS: Enrollment API working!');
      console.log('Status:', enrollResponse.status);
      console.log('Response:', enrollData);
    } else {
      console.log('❌ FAILED: Enrollment API not working');
      console.log('Status:', enrollResponse.status);
      console.log('Response:', enrollData);
    }
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
  }
}

testEnrollment();
