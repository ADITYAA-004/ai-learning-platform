// Direct test of signup API without frontend
const API_URL = 'http://localhost:5000/api';

async function testSignup() {
  try {
    console.log('Testing signup API at:', `${API_URL}/auth/register`);
    
    const signupData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'testpassword123',
      role: 'student'
    };
    
    console.log('Sending request with data:', signupData);
    
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(signupData)
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    
    const data = await response.json();
    console.log('Response data:', data);
    
    if (response.ok) {
      console.log('✅ Signup successful!');
      console.log('Token:', data.token);
      console.log('User:', data.user);
    } else {
      console.log('❌ Signup failed!');
      console.log('Error:', data);
    }
    
  } catch (error) {
    console.error('❌ Network Error:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
  }
}

testSignup();
