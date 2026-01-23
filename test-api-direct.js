#!/usr/bin/env node

// Test signup flow with better error handling
const http = require('http');

const testData = {
  name: 'Test User',
  email: 'test' + Date.now() + '@example.com',  // Unique email
  password: 'Test@123456',
  role: 'student'
};

const postData = JSON.stringify(testData);

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  },
  timeout: 5000
};

console.log('====================================');
console.log('Testing Signup API');
console.log('====================================');
console.log('Endpoint:', `http://${options.hostname}:${options.port}${options.path}`);
console.log('Request Body:', testData);
console.log('------------------------------------');

const req = http.request(options, (res) => {
  let data = '';
  
  console.log('Response Status:', res.statusCode);
  console.log('Response Headers:', JSON.stringify(res.headers, null, 2));
  console.log('------------------------------------');
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Response Body:', data);
    console.log('------------------------------------');
    
    try {
      const json = JSON.parse(data);
      if (res.statusCode >= 200 && res.statusCode < 300) {
        console.log('✅ SUCCESS!');
        console.log('Token:', json.token ? `${json.token.substring(0, 20)}...` : 'none');
        console.log('User:', json.user);
      } else {
        console.log('❌ ERROR:', json);
      }
    } catch (e) {
      console.log('❌ Failed to parse JSON response');
      console.log('Raw response:', data);
    }
    console.log('====================================');
  });
});

req.on('error', (error) => {
  console.error('❌ Request Error:', error.message);
  console.error('Error Code:', error.code);
  console.log('====================================');
});

req.on('timeout', () => {
  console.error('❌ Request Timeout after 5s');
  req.destroy();
  console.log('====================================');
});

req.write(postData);
req.end();
