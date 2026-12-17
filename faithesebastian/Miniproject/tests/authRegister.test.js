const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../src/app');
const { resetUsers } = require('../src/data/userStore');

let server;
let baseUrl;

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

describe('POST /api/auth/register', () => {
  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  beforeEach(() => {
    resetUsers();
  });

  it('rejects missing email with 400 JSON instead of crashing with 500', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Test User', password: 'Password123' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.error, /valid email/i);
  });

  it('rejects non-string or malformed email with 400', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Test User', email: 'not-an-email', password: 'Password123' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.error, /valid email/i);
  });

  it('registers a valid user with 201 and defaults role to user', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Dana Dev', email: 'dana@example.com', password: 'Password123' },
    });
    assert.equal(res.status, 201);
    assert.equal(res.data.user.email, 'dana@example.com');
    assert.equal(res.data.user.role, 'user');
    assert.ok(res.data.token);
  });
});
