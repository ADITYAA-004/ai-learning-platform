#!/usr/bin/env node

/**
 * FINAL SYSTEM VERIFICATION
 * Comprehensive test of all signup system components
 */

const http = require('http');
const https = require('https');

console.log('\n' + '═'.repeat(70));
console.log('  🎯 AI ED PLATFORM - SIGNUP SYSTEM VERIFICATION');
console.log('═'.repeat(70) + '\n');

const results = {
  backend: false,
  mongodb: false,
  auth: false,
  cors: false,
  frontend: false,
  all_passed: false
};

async function checkBackendHealth() {
  return new Promise((resolve) => {
    console.log('1️⃣  Checking Backend Health...');
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/health',
      method: 'GET',
      timeout: 3000
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (res.statusCode === 200 && json.status === 'OK') {
            console.log('   ✅ Backend: RUNNING on port 5000\n');
            results.backend = true;
            resolve(true);
          } else {
            console.log('   ❌ Backend: Invalid response\n');
            resolve(false);
          }
        } catch {
          console.log('   ❌ Backend: Cannot parse response\n');
          resolve(false);
        }
      });
    });
    
    req.on('error', () => {
      console.log('   ❌ Backend: NOT RESPONDING (check if running on port 5000)\n');
      resolve(false);
    });
    
    req.end();
  });
}

async function checkAuthEndpoint() {
  return new Promise((resolve) => {
    console.log('2️⃣  Checking Auth Endpoint...');
    
    const data = JSON.stringify({
      name: 'Verification Test',
      email: 'verify_' + Date.now() + '@test.com',
      password: 'Test@12345',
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
      },
      timeout: 5000
    };
    
    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', chunk => responseData += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(responseData);
          
          if (res.statusCode === 201 && json.success && json.token && json.user) {
            console.log('   ✅ Auth: WORKING - User created successfully');
            console.log('      - Token: Generated ✓');
            console.log('      - User: Created ✓\n');
            results.auth = true;
            results.mongodb = true; // If auth works, MongoDB works
            resolve(true);
          } else {
            console.log('   ❌ Auth: Invalid response format\n');
            resolve(false);
          }
        } catch (e) {
          console.log('   ❌ Auth: Cannot parse response -', e.message, '\n');
          resolve(false);
        }
      });
    });
    
    req.on('error', (e) => {
      console.log('   ❌ Auth: Request failed -', e.message, '\n');
      resolve(false);
    });
    
    req.write(data);
    req.end();
  });
}

async function checkCORS() {
  return new Promise((resolve) => {
    console.log('3️⃣  Checking CORS Configuration...');
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/health',
      method: 'GET',
      timeout: 3000
    };
    
    const req = http.request(options, (res) => {
      const corsOrigin = res.headers['access-control-allow-origin'];
      const corsMethods = res.headers['access-control-allow-methods'];
      
      if (corsOrigin && corsMethods) {
        console.log('   ✅ CORS: CONFIGURED');
        console.log('      - Allow-Origin:', corsOrigin);
        console.log('      - Allow-Methods:', corsMethods, '\n');
        results.cors = true;
        resolve(true);
      } else {
        console.log('   ⚠️  CORS: Partially configured\n');
        resolve(false);
      }
    });
    
    req.on('error', () => {
      console.log('   ⚠️  CORS: Cannot verify\n');
      resolve(false);
    });
    
    req.end();
  });
}

async function checkFrontend() {
  return new Promise((resolve) => {
    console.log('4️⃣  Checking Frontend Server...');
    
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/signup',
      method: 'GET',
      timeout: 3000
    };
    
    const req = http.request(options, (res) => {
      if (res.statusCode === 200) {
        console.log('   ✅ Frontend: RUNNING on port 3000');
        console.log('      - Signup page: ACCESSIBLE\n');
        results.frontend = true;
        resolve(true);
      } else {
        console.log('   ❌ Frontend: Invalid response code', res.statusCode, '\n');
        resolve(false);
      }
    });
    
    req.on('error', () => {
      console.log('   ❌ Frontend: NOT RESPONDING (check if running on port 3000)\n');
      resolve(false);
    });
    
    req.end();
  });
}

async function runAllChecks() {
  try {
    await checkBackendHealth();
    
    if (results.backend) {
      await checkAuthEndpoint();
      await checkCORS();
    }
    
    await checkFrontend();
    
    // Summary
    console.log('═'.repeat(70));
    console.log('  📊 VERIFICATION SUMMARY');
    console.log('═'.repeat(70) + '\n');
    
    const checks = [
      { name: 'Backend Server', passed: results.backend, icon: '🖥️' },
      { name: 'MongoDB Connection', passed: results.mongodb, icon: '🗄️' },
      { name: 'Auth Endpoint', passed: results.auth, icon: '🔐' },
      { name: 'CORS Configuration', passed: results.cors, icon: '🌐' },
      { name: 'Frontend Server', passed: results.frontend, icon: '📱' }
    ];
    
    checks.forEach(check => {
      const status = check.passed ? '✅ PASS' : '❌ FAIL';
      console.log(`  ${check.icon} ${check.name.padEnd(25)} ${status}`);
    });
    
    const passCount = checks.filter(c => c.passed).length;
    const totalCount = checks.length;
    
    console.log('\n' + '─'.repeat(70));
    console.log(`  Result: ${passCount}/${totalCount} checks passed\n`);
    
    if (passCount === totalCount) {
      console.log('  🎉 ALL SYSTEMS OPERATIONAL!');
      console.log('  ✅ Signup system is ready to use\n');
      console.log('  📍 Access signup page: http://localhost:3000/signup\n');
    } else if (passCount >= 3) {
      console.log('  ⚠️  Some systems need attention');
      console.log('  Check the failures above and restart if needed\n');
    } else {
      console.log('  ❌ Major issues detected');
      console.log('  Please check:');
      if (!results.backend) console.log('     - Backend: Run `cd backend && npm start` in terminal');
      if (!results.frontend) console.log('     - Frontend: Run `cd v0-ai-learning-platform && npm run dev` in another terminal');
      console.log();
    }
    
    console.log('═'.repeat(70) + '\n');
    
  } catch (error) {
    console.error('\n❌ Verification error:', error.message, '\n');
  }
}

// Run verification
runAllChecks();
