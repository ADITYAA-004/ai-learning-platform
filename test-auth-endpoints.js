#!/usr/bin/env node

/**
 * Test auth endpoints directly
 */

const http = require('http');

const API_BASE = 'http://localhost:5000/api';

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: { 'Content-Type': 'application/json' }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: data ? JSON.parse(data) : null
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: data
          });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function testAuthEndpoints() {
  console.log('Testing Auth Endpoints:\n');

  const testData = {
    email: 'testuser@example.com',
    password: 'TestPass123!',
    name: 'Test User'
  };

  // Test /register
  console.log('1. Testing /auth/register...');
  let res = await request('POST', '/auth/register', testData);
  console.log(`   Status: ${res.status}`);
  console.log(`   Response: ${JSON.stringify(res.data)}\n`);

  // Test /signup
  console.log('2. Testing /auth/signup...');
  res = await request('POST', '/auth/signup', { ...testData, email: 'testuser2@example.com' });
  console.log(`   Status: ${res.status}`);
  console.log(`   Response: ${JSON.stringify(res.data)}\n`);

  // Test /login
  console.log('3. Testing /auth/login...');
  res = await request('POST', '/auth/login', {
    email: 'testuser@example.com',
    password: 'TestPass123!'
  });
  console.log(`   Status: ${res.status}`);
  console.log(`   Response: ${JSON.stringify(res.data)}\n`);
}

testAuthEndpoints().catch(e => console.error('Error:', e.message));
