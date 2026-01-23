const http = require('http');

function testDirectSignup() {
  const data = JSON.stringify({
    name: 'Test User Direct',
    email: 'testdirect@example.com',
    password: 'TestPassword123!',
    role: 'student'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/register',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data)
    }
  };

  const req = http.request(options, (res) => {
    console.log('🔍 Testing Direct Signup...');
    console.log('Status:', res.statusCode);
    
    let body = '';
    res.on('data', chunk => {
      body += chunk;
    });
    
    res.on('end', () => {
      try {
        const response = JSON.parse(body);
        if (res.statusCode === 201 && response.success) {
          console.log('✅ SUCCESS: Direct signup working!');
          console.log('Response:', response);
        } else {
          console.log('❌ FAILED: Direct signup not working');
          console.log('Status:', res.statusCode);
          console.log('Response:', response);
        }
      } catch (e) {
        console.log('❌ PARSE ERROR:', e.message);
      }
    });
  });

  req.on('error', (e) => {
    console.error('❌ REQUEST ERROR:', e.message);
  });

  req.write(data);
  req.end();
}

testDirectSignup();
