async function testFixedSignup() {
  try {
    console.log('🔍 Testing Fixed Signup...');
    
    // Test the corrected endpoint
    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Fixed Test User',
        email: 'fixedtest@example.com',
        password: 'FixedTest123!',
        role: 'student'
      })
    });
    
    const data = await response.json();
    
    if (response.ok && data.success) {
      console.log('✅ SUCCESS: Fixed signup working!');
      console.log('Status:', response.status);
      console.log('Response:', data);
    } else {
      console.log('❌ FAILED: Fixed signup not working');
      console.log('Status:', response.status);
      console.log('Response:', data);
    }
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
  }
}

testFixedSignup();
