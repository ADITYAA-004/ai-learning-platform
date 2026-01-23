async function testSignupFix() {
  try {
    console.log('🔍 Testing Signup Fix...');
    
    // Test the fixed signup endpoint
    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User Fix',
        email: 'testfix@example.com',
        password: 'TestPassword123!',
        role: 'student'
      })
    });
    
    const data = await response.json();
    
    if (response.ok && data.success) {
      console.log('✅ SUCCESS: Signup API is working!');
      console.log('Response:', data);
      console.log('Status:', response.status);
    } else {
      console.log('❌ FAILED: Signup API not working');
      console.log('Response:', data);
      console.log('Status:', response.status);
      console.log('Status Text:', response.statusText);
    }
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
  }
}

testSignupFix();
