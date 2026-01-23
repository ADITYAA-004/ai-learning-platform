const http = require('http');

console.log('Testing /api/courses from frontend perspective...\n');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/courses',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Origin': 'http://localhost:3000'
  }
};

const req = http.request(options, (res) => {
  let data = '';
  
  console.log(`Status Code: ${res.statusCode}`);
  console.log(`CORS Headers:`);
  console.log(`  Access-Control-Allow-Origin: ${res.headers['access-control-allow-origin']}`);
  console.log(`  Access-Control-Allow-Credentials: ${res.headers['access-control-allow-credentials']}`);
  console.log('');
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const parsed = JSON.parse(data);
      console.log('Response Structure:');
      console.log(`  success: ${parsed.success}`);
      console.log(`  count: ${parsed.count}`);
      console.log(`  courses array length: ${parsed.courses?.length || 0}`);
      console.log('');
      
      if (parsed.success && parsed.courses) {
        console.log('✅ SUCCESS: API is returning data correctly');
        console.log('Sample course:', JSON.stringify(parsed.courses[0], null, 2).substring(0, 500));
      } else {
        console.log('❌ FAILED: Unexpected response format');
      }
    } catch (e) {
      console.log('❌ Error parsing JSON:', e.message);
      console.log('Raw response:', data.substring(0, 200));
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request failed:', error.message);
});

req.end();
