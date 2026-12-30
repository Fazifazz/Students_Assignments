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

async function loginAs(email, password) {
  const { status, data } = await request('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  assert.equal(status, 200);
  return data.token;
}

describe('PATCH /api/users/:id/role', () => {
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

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request('/api/users/2/role', {
      method: 'PATCH',
      body: { role: 'moderator' },
    });
    assert.equal(res.status, 401);
  });

  it('rejects non-admin users with 403', async () => {
    const userToken = await loginAs('bob@example.com', 'User@123');
    const res = await request('/api/users/3/role', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${userToken}` },
      body: { role: 'admin' },
    });
    assert.equal(res.status, 403);
  });

  it('allows admin to update another user role', async () => {
    const adminToken = await loginAs('admin@example.com', 'Admin@123');
    const res = await request('/api/users/2/role', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { role: 'moderator' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.data.user.id, 2);
    assert.equal(res.data.user.role, 'moderator');
    assert.equal(res.data.user.passwordHash, undefined);
  });

  it('rejects invalid user ID format with 400', async () => {
    const adminToken = await loginAs('admin@example.com', 'Admin@123');
    const res = await request('/api/users/abc/role', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { role: 'moderator' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.error, /Invalid user ID/i);
  });

  it('rejects missing or non-string role with 400', async () => {
    const adminToken = await loginAs('admin@example.com', 'Admin@123');
    const missing = await request('/api/users/2/role', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {},
    });
    assert.equal(missing.status, 400);

    const nonString = await request('/api/users/2/role', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { role: 123 },
    });
    assert.equal(nonString.status, 400);
  });

  it('rejects unsupported role values with 400', async () => {
    const adminToken = await loginAs('admin@example.com', 'Admin@123');
    const res = await request('/api/users/2/role', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { role: 'superadmin' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.error, /Allowed roles/i);
  });

  it('rejects unexpected body fields with 400', async () => {
    const adminToken = await loginAs('admin@example.com', 'Admin@123');
    const res = await request('/api/users/2/role', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { role: 'moderator', email: 'hijack@example.com' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.error, /Unexpected field/i);
  });

  it('returns 404 when target user does not exist', async () => {
    const adminToken = await loginAs('admin@example.com', 'Admin@123');
    const res = await request('/api/users/999/role', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { role: 'moderator' },
    });
    assert.equal(res.status, 404);
  });

  it('prevents admin from changing their own role', async () => {
    const adminToken = await loginAs('admin@example.com', 'Admin@123');
    const res = await request('/api/users/1/role', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { role: 'user' },
    });
    assert.equal(res.status, 400);
    assert.match(res.data.error, /own role/i);
  });
});
