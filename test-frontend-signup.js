// Simulate frontend signup call using fetch like the frontend does
const API_URL = 'http://localhost:5000/api';

async function testFrontendSignup() {
  console.log('Simulating frontend signup call...\n');
  
  const signupData = {
    name: 'Frontend Test User',
    email: 'frontend' + Date.now() + '@example.com',
    password: 'Test@123456',
    role: 'student'
  };
  
  console.log('Request URL:', `${API_URL}/auth/register`);
  console.log('Request Body:', JSON.stringify(signupData, null, 2));
  console.log('---');
  
  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(signupData)
    });
    
    console.log('Response Status:', response.status);
    console.log('Response OK:', response.ok);
    
    const responseData = await response.json();
    console.log('Response Data:', JSON.stringify(responseData, null, 2));
    
    if (!response.ok) {
      console.log('❌ Request failed with status', response.status);
      console.log('Error:', responseData.message || responseData.error);
    } else if (responseData.success && responseData.token && responseData.user) {
      console.log('✅ Signup successful!');
      console.log('Token:', responseData.token.substring(0, 30) + '...');
      console.log('User ID:', responseData.user.id);
      console.log('User Email:', responseData.user.email);
    } else {
      console.log('⚠️  Unexpected response format');
    }
  } catch (error) {
    console.error('❌ Fetch Error:', error.message);
    console.error('Error Type:', error.constructor.name);
  }
  
  console.log('---\nDone.');
}

testFrontendSignup();
