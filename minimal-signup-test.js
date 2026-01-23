/**
 * MINIMAL SIGNUP TEST
 * This tests the exact same flow as the frontend
 */

// Simulating the apiRequest function behavior
async function apiRequest(endpoint, options = {}) {
  const API_BASE_URL = 'http://localhost:5000/api';
  
  console.log('📤 Making API request');
  console.log('  Endpoint:', endpoint);
  console.log('  URL:', `${API_BASE_URL}${endpoint}`);
  console.log('  Method:', options.method || 'GET');
  
  try {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    
    const fullUrl = `${API_BASE_URL}${endpoint}`;
    console.log('  Request headers:', headers);
    
    const response = await fetch(fullUrl, {
      ...options,
      headers,
    });
    
    console.log('📥 Response received');
    console.log('  Status:', response.status);
    console.log('  OK:', response.ok);
    
    const responseData = await response.json().catch(() => {
      console.log('  ⚠️  Could not parse JSON');
      return null;
    });
    
    console.log('  Data:', responseData ? Object.keys(responseData) : 'null');
    
    if (!response.ok) {
      console.log('❌ Response not OK');
      return {
        error: responseData?.message || responseData?.error || 'An error occurred',
        status: response.status,
      };
    }
    
    // Check for token
    let data;
    if (responseData && responseData.success) {
      if (responseData.token) {
        data = responseData;
      } else if (responseData.data) {
        data = responseData.data;
      }
    }
    
    console.log('✅ Returning data');
    return { data, status: response.status };
    
  } catch (error) {
    console.error('❌ Fetch error caught');
    console.error('  Error:', error.message);
    console.error('  Type:', error.constructor.name);
    
    return {
      error: error.message || 'Network error',
      status: 500,
    };
  }
}

// Test signup
async function testSignup() {
  console.log('\n' + '='.repeat(60));
  console.log('TESTING SIGNUP FLOW');
  console.log('='.repeat(60) + '\n');
  
  const signupData = {
    name: 'Test User',
    email: 'test' + Date.now() + '@example.com',
    password: 'Test@123456',
    role: 'student'
  };
  
  console.log('Signup data:', signupData);
  console.log('\n--- Making request ---\n');
  
  const result = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(signupData)
  });
  
  console.log('\n--- Result ---\n');
  if (result.error) {
    console.log('❌ ERROR:', result.error);
  } else if (result.data) {
    console.log('✅ SUCCESS!');
    console.log('Token:', result.data.token ? 'Present' : 'Missing');
    console.log('User:', result.data.user ? 'Present' : 'Missing');
    if (result.data.user) {
      console.log('  - ID:', result.data.user.id);
      console.log('  - Email:', result.data.user.email);
      console.log('  - Role:', result.data.user.role);
    }
  }
  
  console.log('\n' + '='.repeat(60) + '\n');
}

testSignup();
