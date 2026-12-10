import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { getTenantRoom } from '../src/config/socket.js';

function startTestServer() {
  const app = createApp();
  const server = http.createServer(app);
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('GET / returns SmartDine API metadata', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.name, 'SmartDine SaaS API');
    assert.equal(body.health, '/api/v1/health');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/v1/health reports API and DB status accurately', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    assert.ok([200, 503].includes(res.status));
    const body = await res.json();
    assert.equal(body.data.service, 'SmartDine API');
    assert.equal(body.data.architecture, 'modular-monolith-multi-tenant');
    assert.ok(body.data.database);
    assert.ok(['connected', 'disconnected', 'connecting', 'disconnecting'].includes(body.data.database.status));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Unknown route returns structured 404 JSON error', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.code, 'ROUTE_NOT_FOUND');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('getTenantRoom enforces restaurantId and channel', () => {
  assert.equal(getTenantRoom('rest_123', 'kitchen'), 'restaurant:rest_123:kitchen');
  assert.throws(() => getTenantRoom('', 'kitchen'));
  assert.throws(() => getTenantRoom('rest_123', ''));
});
