const http = require('http');

console.log('Testing /api/courses endpoint (should be public)...\n');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/courses',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json'
  }
};

const req = http.request(options, (res) => {
  let data = '';
  
  console.log(`Status Code: ${res.statusCode}`);
  console.log(`Headers:`, res.headers);
  console.log('');
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Response Body:');
    try {
      const parsed = JSON.parse(data);
      console.log(JSON.stringify(parsed, null, 2));
      
      if (res.statusCode === 200) {
        console.log('\n✅ SUCCESS: Route is public and working!');
      } else if (res.statusCode === 401) {
        console.log('\n❌ FAILED: Route is protected (requires authentication)');
        console.log('This means the protect middleware is still being applied.');
      } else {
        console.log(`\n⚠️  WARNING: Unexpected status code ${res.statusCode}`);
      }
    } catch (e) {
      console.log(data);
      console.log('\n❌ Error parsing JSON response');
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request failed:', error.message);
  console.log('\nMake sure the backend server is running on port 5000');
});

req.end();
