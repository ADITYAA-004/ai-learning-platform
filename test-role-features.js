#!/usr/bin/env node

/**
 * Quick Test Script - Role-Based Features Verification
 * 
 * This script tests:
 * - Backend health
 * - User roles in database
 * - Auth endpoints
 * - Role-based access
 */

const API_BASE = 'http://localhost:5000'

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
}

function log(color, ...args) {
  console.log(color, ...args, colors.reset)
}

async function test(name, fn) {
  try {
    log(colors.cyan, `\n🧪 Testing: ${name}`)
    await fn()
    log(colors.green, `✅ PASSED: ${name}`)
    return true
  } catch (error) {
    log(colors.red, `❌ FAILED: ${name}`)
    log(colors.red, `   Error: ${error.message}`)
    return false
  }
}

async function get(endpoint) {
  const response = await fetch(`${API_BASE}${endpoint}`)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }
  return response.json()
}

async function post(endpoint, body) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`HTTP ${response.status}: ${text}`)
  }
  return response.json()
}

async function main() {
  log(colors.blue, '═══════════════════════════════════════')
  log(colors.blue, '  Role-Based Features Test Suite')
  log(colors.blue, '═══════════════════════════════════════')

  let passed = 0
  let failed = 0

  // Test 1: Backend Health
  if (await test('Backend Health Check', async () => {
    const data = await get('/api/health')
    if (data.status !== 'OK') {
      throw new Error('Health check failed')
    }
    log(colors.green, `   Backend is healthy`)
  })) passed++
  else failed++

  // Test 2: Debug Users Endpoint
  if (await test('Debug Users Endpoint', async () => {
    const data = await get('/api/debug/users')
    if (!data.success) {
      throw new Error('Failed to fetch users')
    }
    log(colors.green, `   Found ${data.count} users`)
    
    // Check if all users have roles
    const usersWithoutRole = data.users.filter(u => !u.hasRole)
    if (usersWithoutRole.length > 0) {
      log(colors.yellow, `   ⚠️  ${usersWithoutRole.length} users without role field:`)
      usersWithoutRole.forEach(u => {
        log(colors.yellow, `      - ${u.email}`)
      })
      log(colors.yellow, `   Run: curl -X POST ${API_BASE}/api/admin/fix-users`)
    } else {
      log(colors.green, `   All users have role field ✓`)
    }
  })) passed++
  else failed++

  // Test 3: Test Student Registration
  if (await test('Student Registration', async () => {
    const testEmail = `test.student.${Date.now()}@example.com`
    const data = await post('/api/auth/register', {
      name: 'Test Student',
      email: testEmail,
      password: 'password123',
      role: 'student'
    })
    
    if (!data.success) {
      throw new Error('Registration failed')
    }
    
    if (data.user.role !== 'student') {
      throw new Error(`Expected role 'student', got '${data.user.role}'`)
    }
    
    log(colors.green, `   Registered: ${testEmail}`)
    log(colors.green, `   Role: ${data.user.role} ✓`)
    log(colors.green, `   Token: ${data.token.substring(0, 20)}...`)
  })) passed++
  else failed++

  // Test 4: Test Instructor Registration
  if (await test('Instructor Registration', async () => {
    const testEmail = `test.instructor.${Date.now()}@example.com`
    const data = await post('/api/auth/register', {
      name: 'Test Instructor',
      email: testEmail,
      password: 'password123',
      role: 'instructor'
    })
    
    if (!data.success) {
      throw new Error('Registration failed')
    }
    
    if (data.user.role !== 'instructor') {
      throw new Error(`Expected role 'instructor', got '${data.user.role}'`)
    }
    
    log(colors.green, `   Registered: ${testEmail}`)
    log(colors.green, `   Role: ${data.user.role} ✓`)
  })) passed++
  else failed++

  // Test 5: Frontend Accessibility
  if (await test('Frontend Accessibility', async () => {
    const response = await fetch('http://localhost:3000')
    if (!response.ok) {
      throw new Error(`Frontend returned ${response.status}`)
    }
    const html = await response.text()
    if (!html.includes('<!DOCTYPE html>') && !html.includes('<html')) {
      throw new Error('Frontend not returning valid HTML')
    }
    log(colors.green, `   Frontend serving at http://localhost:3000 ✓`)
  })) passed++
  else failed++

  // Summary
  log(colors.blue, '\n═══════════════════════════════════════')
  log(colors.blue, '  Test Results')
  log(colors.blue, '═══════════════════════════════════════')
  log(colors.green, `✅ Passed: ${passed}`)
  if (failed > 0) {
    log(colors.red, `❌ Failed: ${failed}`)
  }
  
  const total = passed + failed
  const percentage = Math.round((passed / total) * 100)
  
  if (percentage === 100) {
    log(colors.green, '\n🎉 ALL TESTS PASSED! Platform is ready.')
  } else if (percentage >= 80) {
    log(colors.yellow, `\n⚠️  ${percentage}% tests passed. Check failed tests above.`)
  } else {
    log(colors.red, `\n❌ Only ${percentage}% tests passed. Platform needs fixes.`)
  }
  
  log(colors.cyan, '\n📋 Next Steps:')
  log(colors.cyan, '   1. Visit http://localhost:3000')
  log(colors.cyan, '   2. Register as student (select "Learn")')
  log(colors.cyan, '   3. Browse courses and enroll')
  log(colors.cyan, '   4. Logout and register as instructor (select "Teach")')
  log(colors.cyan, '   5. Click "Create Course" button')
  log(colors.cyan, '   6. Create and manage courses')
  log(colors.cyan, '\n📚 Full testing guide: ROLE_BASED_FEATURES_FIXED.md')
}

main().catch(error => {
  log(colors.red, '\n💥 Test suite crashed:', error.message)
  process.exit(1)
})
