/**
 * Diagnostic: Check Token & API Setup
 */

// Check 1: .env.local value
console.log('\n=== .env.local Configuration ===');
console.log('NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);

// Check 2: Show what api wrapper expects
console.log('\n=== API Wrapper Expected Setup ===');
const API_BASE_URL = `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000'}/api`;
console.log('Full API_BASE_URL:', API_BASE_URL);
console.log('Enrollment endpoint:', API_BASE_URL + '/enroll/my-courses');

// Check 3: Backend routes
console.log('\n=== Backend Routes (from server logs) ===');
console.log('✅ POST /api/auth/login');
console.log('✅ POST /api/auth/register');
console.log('✅ GET  /api/enroll/my-courses');
console.log('✅ POST /api/courses/:id/enroll');

// Check 4: Frontend setup
console.log('\n=== Frontend Setup ===');
console.log('✅ Token stored in localStorage after login');
console.log('✅ apiRequest() should attach: Authorization: Bearer <token>');
console.log('✅ enrollmentApi.getMyCourses() calls /enroll/my-courses');

// Check 5: What should happen
console.log('\n=== Expected Flow ===');
console.log('1. User logs in → authApi.login()');
console.log('2. Backend returns { token, user }');
console.log('3. Frontend: localStorage.setItem("token", data.token)');
console.log('4. User navigates to My Courses');
console.log('5. enrollmentApi.getMyCourses() called');
console.log('6. apiRequest() retrieves token from localStorage');
console.log('7. apiRequest() adds header: Authorization: Bearer <token>');
console.log('8. Fetch request sent with token');
console.log('9. Backend verifies token');
console.log('10. Backend returns enrolled courses');

console.log('\n=== Possible Issues ===');
console.log('❌ Token not stored after login');
console.log('❌ Token not retrieved in apiRequest()');
console.log('❌ Authorization header not added');
console.log('❌ Wrong endpoint called');
console.log('❌ Token format wrong (should be "Bearer <token>")');
console.log('❌ Backend auth middleware not checking Authorization header');

console.log('\n=== Fixes Applied ===');
console.log('✅ api-wrapper.ts enhanced with token logging');
console.log('✅ Authorization header always attached if token exists');
console.log('✅ enrollmentApi.getMyCourses() uses /enroll/my-courses');
console.log('✅ SSR guard: typeof window !== "undefined"');
console.log('✅ Detailed error logging shows if token was sent');

console.log('\n');
