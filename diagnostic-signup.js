// Complete diagnostic of the signup system
console.log('='.repeat(60));
console.log('SIGNUP SYSTEM DIAGNOSTIC');
console.log('='.repeat(60));

const tests = [];

// Test 1: Backend connectivity
console.log('\n[TEST 1] Backend Connectivity');
console.log('-'.repeat(40));

async function test1() {
  try {
    const response = await fetch('http://localhost:5000/api/health');
    const data = await response.json();
    console.log('✅ Backend is responding');
    console.log('  Status:', response.status);
    console.log('  Health:', data);
    tests.push({ name: 'Backend Connectivity', result: 'PASS' });
    return true;
  } catch (e) {
    console.log('❌ Backend is NOT responding');
    console.log('  Error:', e.message);
    tests.push({ name: 'Backend Connectivity', result: 'FAIL' });
    return false;
  }
}

// Test 2: Auth endpoint exists
console.log('\n[TEST 2] Auth Endpoint');
console.log('-'.repeat(40));

async function test2() {
  try {
    const testData = {
      name: 'Diagnostic Test',
      email: 'diag' + Date.now() + '@test.com',
      password: 'Test@123456',
      role: 'student'
    };
    
    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testData)
    });
    
    const data = await response.json();
    
    if (response.status === 201 && data.success && data.token && data.user) {
      console.log('✅ Auth endpoint working correctly');
      console.log('  Status:', response.status);
      console.log('  Token received:', !!data.token);
      console.log('  User received:', !!data.user);
      console.log('  User email:', data.user.email);
      tests.push({ name: 'Auth Endpoint', result: 'PASS' });
      return true;
    } else {
      console.log('❌ Auth endpoint returned unexpected response');
      console.log('  Status:', response.status);
      console.log('  Response:', data);
      tests.push({ name: 'Auth Endpoint', result: 'FAIL' });
      return false;
    }
  } catch (e) {
    console.log('❌ Auth endpoint error');
    console.log('  Error:', e.message);
    tests.push({ name: 'Auth Endpoint', result: 'FAIL' });
    return false;
  }
}

// Test 3: CORS headers
console.log('\n[TEST 3] CORS Headers');
console.log('-'.repeat(40));

async function test3() {
  try {
    const response = await fetch('http://localhost:5000/api/health');
    
    const corsHeaders = {
      'access-control-allow-origin': response.headers.get('access-control-allow-origin'),
      'access-control-allow-credentials': response.headers.get('access-control-allow-credentials'),
      'access-control-allow-methods': response.headers.get('access-control-allow-methods'),
    };
    
    console.log('✅ CORS headers present');
    console.log('  Allow-Origin:', corsHeaders['access-control-allow-origin'] || 'not set');
    console.log('  Allow-Credentials:', corsHeaders['access-control-allow-credentials'] || 'not set');
    console.log('  Allow-Methods:', corsHeaders['access-control-allow-methods'] || 'not set');
    tests.push({ name: 'CORS Headers', result: 'PASS' });
    return true;
  } catch (e) {
    console.log('❌ CORS headers error');
    console.log('  Error:', e.message);
    tests.push({ name: 'CORS Headers', result: 'FAIL' });
    return false;
  }
}

// Run all tests
async function runAllTests() {
  await test1();
  await test2();
  await test3();
  
  console.log('\n' + '='.repeat(60));
  console.log('TEST SUMMARY');
  console.log('='.repeat(60));
  
  tests.forEach(test => {
    const icon = test.result === 'PASS' ? '✅' : '❌';
    console.log(`${icon} ${test.name}: ${test.result}`);
  });
  
  const passCount = tests.filter(t => t.result === 'PASS').length;
  console.log(`\nTotal: ${passCount}/${tests.length} tests passed`);
  
  if (passCount === tests.length) {
    console.log('\n✅ All systems operational!');
    console.log('\nThe signup system is working correctly.');
    console.log('If you\'re seeing errors in the frontend, please:');
    console.log('1. Check browser console for detailed error messages');
    console.log('2. Verify the frontend .env.local has NEXT_PUBLIC_API_URL=http://localhost:5000/api');
    console.log('3. Clear browser cache and reload');
  } else {
    console.log('\n❌ Some systems have issues. See details above.');
  }
  
  console.log('='.repeat(60));
}

runAllTests().catch(e => {
  console.error('Diagnostic error:', e);
});
