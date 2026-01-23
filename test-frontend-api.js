// This simulates what the frontend should be doing
async function testFrontendAPI() {
  try {
    console.log('🔍 Testing Frontend API Call...');
    
    // This should match what the frontend does
    const API_BASE_URL = "http://localhost:5000/api";
    
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Note: Frontend should add Authorization header for logged in users
      },
      body: JSON.stringify({
        name: 'Frontend Test User',
        email: 'frontendtest@example.com',
        password: 'FrontendTest123!',
        role: 'student'
      })
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ SUCCESS: Frontend API call working!');
      console.log('Status:', response.status);
      console.log('Response:', data);
    } else {
      console.log('❌ FAILED: Frontend API call not working');
      console.log('Status:', response.status);
      console.log('Status Text:', response.statusText);
      
      const errorText = await response.text();
      console.log('Error Response:', errorText);
    }
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
  }
}

testFrontendAPI();
