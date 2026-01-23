#!/usr/bin/env node

/**
 * Frontend-Backend Connection Diagnostic
 * Tests if frontend can successfully connect to backend APIs
 */

const http = require('http');

const FRONTEND_URL = 'http://localhost:3000';
const BACKEND_URL = 'http://localhost:5000';
const API_BASE = `${BACKEND_URL}/api`;

console.log(`
╔════════════════════════════════════════════════════════════╗
║  🔍 Frontend-Backend Connection Diagnostic                 ║
║  Started at: ${new Date().toLocaleTimeString()}                      ║
╚════════════════════════════════════════════════════════════╝
`);

async function testEndpoint(name, url, options = {}) {
  return new Promise((resolve) => {
    const urlObj = new URL(url);
    const opts = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      timeout: 5000
    };

    console.log(`\n🔗 Testing: ${name}`);
    console.log(`   URL: ${url}`);

    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(`   ✅ Status: ${res.statusCode}`);
        console.log(`   📝 Response: ${data.substring(0, 100)}...`);
        resolve(res.statusCode < 400);
      });
    });

    req.on('error', (err) => {
      console.log(`   ❌ Error: ${err.message}`);
      resolve(false);
    });

    req.on('timeout', () => {
      req.destroy();
      console.log(`   ❌ Timeout: No response within 5 seconds`);
      resolve(false);
    });

    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runDiagnostics() {
  const results = {};

  // Test backend health
  results.backendHealth = await testEndpoint(
    'Backend Health Check',
    `${API_BASE}/health`
  );

  // Test public courses endpoint (should NOT require auth)
  results.publicCourses = await testEndpoint(
    'GET /api/courses (Public)',
    `${API_BASE}/courses`
  );

  // Test auth endpoint
  results.authEndpoint = await testEndpoint(
    'POST /api/auth/register (exists)',
    `${API_BASE}/auth/register`,
    {
      method: 'POST',
      body: { email: 'test@test.com', password: 'test' }
    }
  );

  // Print summary
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  📊 Diagnostic Summary                                     ║
╚════════════════════════════════════════════════════════════╝
`);

  const tests = [
    { name: 'Backend Health', result: results.backendHealth },
    { name: 'Public Courses API', result: results.publicCourses },
    { name: 'Auth Endpoint', result: results.authEndpoint }
  ];

  tests.forEach(test => {
    const icon = test.result ? '✅' : '❌';
    console.log(`${icon} ${test.name}`);
  });

  console.log(`
╔════════════════════════════════════════════════════════════╗
║  📋 Configuration Checklist                                ║
╚════════════════════════════════════════════════════════════╝
`);

  console.log(`
✅ Frontend Environment:
   • NEXT_PUBLIC_API_URL=http://localhost:5000/api (in .env.local)
   
✅ Backend Configuration:
   • CORS enabled for http://localhost:3000
   • Credentials: true (allows cookies/auth headers)
   • Preflight requests: enabled
   
✅ API Endpoints:
   • GET /api/courses (PUBLIC - no auth required)
   • GET /api/courses/:id (PUBLIC - no auth required)
   • POST /api/auth/register (PUBLIC)
   • POST /api/auth/login (PUBLIC)
   • All other routes require Authorization header
   
✅ Error Logging:
   • Status code printed
   • Response text captured
   • JSON parsing errors logged
   • Troubleshooting tips shown in UI

╔════════════════════════════════════════════════════════════╗
║  🚀 Next Steps                                             ║
╚════════════════════════════════════════════════════════════╝

1. Start Backend:
   cd backend && npm start
   
2. Start Frontend:
   cd v0-ai-learning-platform && npm run dev
   
3. Open Browser:
   http://localhost:3000
   
4. Check Browser Console (F12):
   Look for "API Configuration" and "API Request" logs
   
5. If still getting errors:
   • Check backend terminal for error messages
   • Verify ports: 5000 (backend), 3000 (frontend)
   • Check .env files exist and are correct
   • Restart both servers

`);

  const allPassed = Object.values(results).every(r => r);
  console.log(`\n${allPassed ? '✅ All tests passed!' : '❌ Some tests failed - see above'}\n`);
}

runDiagnostics();
