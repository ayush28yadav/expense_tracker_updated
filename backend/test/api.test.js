import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import app from '../server.js';
import { initializeDatabase } from '../database.js';

let server;
let globalCookies = [];

// Helper function to make requests
async function request(method, path, body = null, useCookies = false, extraHeaders = {}) {
  const options = {
    hostname: 'localhost',
    port: 5000,
    path,
    method,
    headers: {
      'Content-Type': 'application/json',
      ...extraHeaders
    }
  };

  if (useCookies && globalCookies.length > 0) {
    options.headers['Cookie'] = globalCookies.join('; ');
  }

  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      // Capture cookies
      const setCookie = res.headers['set-cookie'];
      if (setCookie) {
        globalCookies = setCookie.map(c => c.split(';')[0]);
      }

      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          body: data ? JSON.parse(data) : null,
        });
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

describe('Expense Tracker API', () => {
  let userId;

  before(async () => {
    await initializeDatabase();
    return new Promise((resolve) => {
      server = app.listen(5000, () => {
        console.log('Test server running on port 5000');
        resolve();
      });
    });
  });

  after(() => {
    server.close();
  });

  it('should register a user', async () => {
    const res = await request('POST', '/api/auth/register', {
      username: `testuser_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      password: 'password123',
    });

    assert.strictEqual(res.status, 201);
    assert(globalCookies.some(c => c.startsWith('token=')));
    userId = res.body.userId;
  });

  it('should create an expense', async () => {
    const res = await request('POST', '/api/expenses', {
      amount: 50.5,
      category: 'Food',
      description: 'Lunch',
      date: '2024-01-19',
    }, true);

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.amount, 5050); // 50.5 * 100
    assert.strictEqual(res.body.category, 'Food');
  });

  it('should reject negative amounts', async () => {
    const res = await request('POST', '/api/expenses', {
      amount: -10,
      category: 'Food',
      description: 'Invalid',
      date: '2024-01-19',
    }, true);

    assert.strictEqual(res.status, 400);
  });

  it('should get expenses', async () => {
    const res = await request('GET', '/api/expenses', null, true);

    assert.strictEqual(res.status, 200);
    assert(Array.isArray(res.body));
  });

  it('should filter expenses by category', async () => {
    const res = await request('GET', '/api/expenses?category=Food', null, true);

    assert.strictEqual(res.status, 200);
    assert(Array.isArray(res.body));
  });

  it('should handle idempotent requests', async () => {
    const idempotencyKey = `key_${Date.now()}`;
    const body = {
      amount: 25.0,
      category: 'Transport',
      description: 'Taxi',
      date: '2024-01-19',
    };

    const res1 = await request('POST', '/api/expenses', body, true, { 'X-Idempotency-Key': idempotencyKey });
    const res1Body = { ...res1.body };

    // Simulate retry with same idempotency key
    const res2 = await request('POST', '/api/expenses', body, true, { 'X-Idempotency-Key': idempotencyKey });

    assert.strictEqual(res1.status, 201);
    assert.strictEqual(res2.status, 200);
    assert.strictEqual(res2.body.id, res1Body.id);
  });
});

