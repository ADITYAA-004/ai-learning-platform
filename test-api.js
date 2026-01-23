async function testAuth() {
  try {
    console.log('🔍 Testing Authentication...');
    
    // Test user registration
    console.log('Testing user registration...');
    const registerResponse = await fetch('http://localhost:5000/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'test@example.com',
        password: 'TestPassword123!',
        role: 'student'
      })
    });
    
    const registerData = await registerResponse.json();
    
    if (registerData.success) {
      console.log('✅ User registration successful');
      console.log('Token:', registerData.token);
      
      // Test login
      console.log('Testing login...');
      const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'TestPassword123!'
        })
      });
      
      const loginData = await loginResponse.json();
      
      if (loginData.success) {
        console.log('✅ Login successful');
        console.log('User:', loginData.user);
        
        // Test protected route
        console.log('Testing protected route...');
        const profileResponse = await fetch('http://localhost:5000/api/auth/me', {
          headers: { Authorization: `Bearer ${loginData.token}` }
        });
        
        const profileData = await profileResponse.json();
        
        if (profileData.success) {
          console.log('✅ Protected route access successful');
        } else {
          console.log('❌ Protected route access failed');
        }
      } else {
        console.log('❌ Login failed:', loginData.message);
      }
    } else {
      console.log('❌ Registration failed:', registerData.message);
    }
    
  } catch (error) {
    console.error('❌ Auth test error:', error.message);
  }
}

testAuth();
