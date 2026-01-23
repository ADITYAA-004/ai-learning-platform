// Keep server and test running in same terminal
const http = require('http');

setTimeout(async () => {
  try {
    console.log('\n=== Testing Signup API ===');
    
    const signupData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'testpassword123',
      role: 'student'
    };
    
    const postData = JSON.stringify(signupData);
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/register',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    
    console.log('Sending POST to:', `http://${options.hostname}:${options.port}${options.path}`);
    console.log('Data:', signupData);
    
    const req = http.request(options, (res) => {
      let data = '';
      
      console.log('Status:', res.statusCode);
      console.log('Headers:', res.headers);
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        console.log('Response body:', data);
        try {
          const json = JSON.parse(data);
          console.log('✅ SUCCESS:', json);
        } catch (e) {
          console.log('❌ Failed to parse JSON response');
        }
        process.exit(0);
      });
    });
    
    req.on('error', (error) => {
      console.error('❌ Request error:', error.message);
      process.exit(1);
    });
    
    req.write(postData);
    req.end();
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}, 1000);
