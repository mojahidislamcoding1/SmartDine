import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_for_smartdine_phase2';

const { createApp } = await import('../src/app.js');
const { User } = await import('../src/modules/staff/user.model.js');

let mongod;
let server;
let baseUrl;

async function apiRequest(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, data };
}

test.before(async () => {
  mongod = await MongoMemoryServer.create({
    binary: { version: process.env.MONGOMS_VERSION || '6.0.15' },
  });
  await mongoose.connect(mongod.getUri());
  await User.syncIndexes();

  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

test('Phase 2: Registration, validation, login, and /auth/me', async () => {
  // Invalid registration input returns 400 with field errors
  const invalidReg = await apiRequest('/api/v1/auth/register', {
    method: 'POST',
    body: {
      restaurantName: 'A',
      ownerName: 'O',
      email: 'not-an-email',
      password: 'short',
    },
  });
  assert.equal(invalidReg.status, 400);
  assert.equal(invalidReg.data.code, 'VALIDATION_ERROR');
  assert.ok(Array.isArray(invalidReg.data.errors) && invalidReg.data.errors.length >= 3);

  // Register Restaurant A + Owner
  const regA = await apiRequest('/api/v1/auth/register', {
    method: 'POST',
    body: {
      restaurantName: 'Urban Bistro',
      ownerName: 'Alice Owner',
      email: 'alice@urbanbistro.com',
      password: 'Password123',
      currency: 'usd',
    },
  });

  assert.equal(regA.status, 201);
  assert.equal(regA.data.success, true);
  assert.ok(regA.data.data.token);
  assert.equal(regA.data.data.user.role, 'owner');
  assert.equal(regA.data.data.user.passwordHash, undefined);
  assert.equal(regA.data.data.restaurant.slug, 'urban-bistro');
  assert.equal(regA.data.data.restaurant.currency, 'USD');

  // Protected /auth/me fails without token
  const unauthMe = await apiRequest('/api/v1/auth/me');
  assert.equal(unauthMe.status, 401);

  // Protected /auth/me fails with invalid token
  const badTokenMe = await apiRequest('/api/v1/auth/me', { token: 'invalid.jwt.token' });
  assert.equal(badTokenMe.status, 401);

  // Protected /auth/me succeeds with valid token
  const me = await apiRequest('/api/v1/auth/me', { token: regA.data.data.token });
  assert.equal(me.status, 200);
  assert.equal(me.data.data.user.email, 'alice@urbanbistro.com');
  assert.equal(me.data.data.restaurant.slug, 'urban-bistro');

  // Wrong password rejected
  const badLogin = await apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: { email: 'alice@urbanbistro.com', password: 'WrongPassword1' },
  });
  assert.equal(badLogin.status, 401);

  // Valid login succeeds
  const goodLogin = await apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: { email: 'alice@urbanbistro.com', password: 'Password123' },
  });
  assert.equal(goodLogin.status, 200);
  assert.ok(goodLogin.data.data.token);
});

test('Phase 2: RBAC enforcement across Owner, Admin, Kitchen Staff, Waiter, Cashier', async () => {
  const reg = await apiRequest('/api/v1/auth/register', {
    method: 'POST',
    body: {
      restaurantName: 'Spice Garden',
      ownerName: 'Owner Sam',
      email: 'sam@spicegarden.com',
      password: 'Password123',
    },
  });
  assert.equal(reg.status, 201);
  const ownerToken = reg.data.data.token;

  // Owner creates Admin, Kitchen Staff, Waiter, and Cashier
  const rolesToCreate = [
    { name: 'Admin Rita', email: 'rita@spicegarden.com', role: 'admin' },
    { name: 'Chef Ken', email: 'ken@spicegarden.com', role: 'kitchen_staff' },
    { name: 'Waiter Will', email: 'will@spicegarden.com', role: 'waiter' },
    { name: 'Cashier Cara', email: 'cara@spicegarden.com', role: 'cashier' },
  ];

  const tokens = { owner: ownerToken };
  const ids = {};

  for (const member of rolesToCreate) {
    const created = await apiRequest('/api/v1/staff', {
      method: 'POST',
      token: ownerToken,
      body: { ...member, password: 'Password123' },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.data.member.role, member.role);
    ids[member.role] = created.data.data.member.id;

    const loggedIn = await apiRequest('/api/v1/auth/login', {
      method: 'POST',
      body: { email: member.email, password: 'Password123' },
    });
    assert.equal(loggedIn.status, 200);
    tokens[member.role] = loggedIn.data.data.token;
  }

  // Non-managerial roles (kitchen_staff, waiter, cashier) cannot access /staff or update restaurant
  for (const role of ['kitchen_staff', 'waiter', 'cashier']) {
    const staffRead = await apiRequest('/api/v1/staff', { token: tokens[role] });
    assert.equal(staffRead.status, 403, `${role} must not list staff`);

    const staffCreate = await apiRequest('/api/v1/staff', {
      method: 'POST',
      token: tokens[role],
      body: {
        name: 'Unauthorized',
        email: `unauth-${role}@spicegarden.com`,
        password: 'Password123',
        role: 'waiter',
      },
    });
    assert.equal(staffCreate.status, 403, `${role} must not create staff`);

    const restPatch = await apiRequest('/api/v1/restaurants/current', {
      method: 'PATCH',
      token: tokens[role],
      body: { name: 'Hacked Name' },
    });
    assert.equal(restPatch.status, 403, `${role} must not update restaurant`);

    // Can read current restaurant profile
    const restGet = await apiRequest('/api/v1/restaurants/current', { token: tokens[role] });
    assert.equal(restGet.status, 200);
  }

  // Admin can list staff and create operational staff (e.g. waiter), but CANNOT create another admin
  const adminList = await apiRequest('/api/v1/staff', { token: tokens.admin });
  assert.equal(adminList.status, 200);
  assert.equal(adminList.data.data.staff.length, 5);

  const adminCreateAdmin = await apiRequest('/api/v1/staff', {
    method: 'POST',
    token: tokens.admin,
    body: {
      name: 'Second Admin',
      email: 'admin2@spicegarden.com',
      password: 'Password123',
      role: 'admin',
    },
  });
  assert.equal(adminCreateAdmin.status, 403);

  // Admin cannot deactivate Owner
  const ownerDoc = adminList.data.data.staff.find((s) => s.role === 'owner');
  const deactivateOwner = await apiRequest(`/api/v1/staff/${ownerDoc.id}`, {
    method: 'PATCH',
    token: tokens.admin,
    body: { isActive: false },
  });
  assert.equal(deactivateOwner.status, 403);

  // Deactivated user cannot log in or use existing token
  const deactivateWaiter = await apiRequest(`/api/v1/staff/${ids.waiter}`, {
    method: 'PATCH',
    token: tokens.admin,
    body: { isActive: false },
  });
  assert.equal(deactivateWaiter.status, 200);

  const blockedWaiterCall = await apiRequest('/api/v1/auth/me', { token: tokens.waiter });
  assert.equal(blockedWaiterCall.status, 401);
});

test('Phase 2: Strict multi-tenant isolation using restaurantId', async () => {
  // Register two independent tenants with the same restaurant name to test slug uniqueness too
  const tenantA = await apiRequest('/api/v1/auth/register', {
    method: 'POST',
    body: {
      restaurantName: 'Harbor Grill',
      ownerName: 'Owner A',
      email: 'owner@harbor-a.com',
      password: 'Password123',
    },
  });
  const tenantB = await apiRequest('/api/v1/auth/register', {
    method: 'POST',
    body: {
      restaurantName: 'Harbor Grill',
      ownerName: 'Owner B',
      email: 'owner@harbor-b.com',
      password: 'Password123',
    },
  });

  assert.equal(tenantA.status, 201);
  assert.equal(tenantB.status, 201);
  assert.notEqual(tenantA.data.data.restaurant.id, tenantB.data.data.restaurant.id);
  assert.notEqual(tenantA.data.data.restaurant.slug, tenantB.data.data.restaurant.slug);

  const tokenA = tenantA.data.data.token;
  const tokenB = tenantB.data.data.token;
  const restaurantBId = tenantB.data.data.restaurant.id;

  // Create staff with the SAME email in both tenants (allowed per-tenant, isolated)
  const staffA = await apiRequest('/api/v1/staff', {
    method: 'POST',
    token: tokenA,
    body: {
      name: 'Shared Email User A',
      email: 'shared@staff.com',
      password: 'Password123',
      role: 'waiter',
    },
  });
  const staffB = await apiRequest('/api/v1/staff', {
    method: 'POST',
    token: tokenB,
    body: {
      name: 'Shared Email User B',
      email: 'shared@staff.com',
      password: 'Password123',
      role: 'cashier',
    },
  });
  assert.equal(staffA.status, 201);
  assert.equal(staffB.status, 201);

  // Duplicate email inside the SAME restaurant is rejected with 409
  const dupSameTenant = await apiRequest('/api/v1/staff', {
    method: 'POST',
    token: tokenA,
    body: {
      name: 'Duplicate',
      email: 'shared@staff.com',
      password: 'Password123',
      role: 'kitchen_staff',
    },
  });
  assert.equal(dupSameTenant.status, 409);

  // Multi-restaurant shared email login requires restaurantSlug, then resolves exact tenant
  const ambiguousLogin = await apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: { email: 'shared@staff.com', password: 'Password123' },
  });
  assert.equal(ambiguousLogin.status, 409);
  assert.equal(ambiguousLogin.data.code, 'RESTAURANT_SLUG_REQUIRED');

  const scopedLoginB = await apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: {
      email: 'shared@staff.com',
      password: 'Password123',
      restaurantSlug: tenantB.data.data.restaurant.slug,
    },
  });
  assert.equal(scopedLoginB.status, 200);
  assert.equal(scopedLoginB.data.data.user.role, 'cashier');
  assert.equal(scopedLoginB.data.data.restaurant.id, restaurantBId);

  // Tenant A cannot list, update, or delete Tenant B's staff
  const listA = await apiRequest('/api/v1/staff', { token: tokenA });
  assert.equal(listA.status, 200);
  assert.ok(listA.data.data.staff.every((u) => u.restaurantId === tenantA.data.data.restaurant.id));
  assert.equal(
    listA.data.data.staff.some((u) => u.id === staffB.data.data.member.id),
    false
  );

  const crossUpdate = await apiRequest(`/api/v1/staff/${staffB.data.data.member.id}`, {
    method: 'PATCH',
    token: tokenA,
    body: { name: 'Cross Tenant Tamper' },
  });
  assert.equal(crossUpdate.status, 404);

  const crossDelete = await apiRequest(`/api/v1/staff/${staffB.data.data.member.id}`, {
    method: 'DELETE',
    token: tokenA,
  });
  assert.equal(crossDelete.status, 404);

  // Spoofing restaurantId in body or query is blocked by requireTenantContext
  const spoofBody = await apiRequest('/api/v1/staff', {
    method: 'POST',
    token: tokenA,
    body: {
      restaurantId: restaurantBId,
      name: 'Spoofed',
      email: 'spoof@staff.com',
      password: 'Password123',
      role: 'waiter',
    },
  });
  assert.equal(spoofBody.status, 403);
  assert.equal(spoofBody.data.code, 'TENANT_ISOLATION_VIOLATION');

  const spoofQuery = await apiRequest(`/api/v1/staff?restaurantId=${restaurantBId}`, {
    token: tokenA,
  });
  assert.equal(spoofQuery.status, 403);
  assert.equal(spoofQuery.data.code, 'TENANT_ISOLATION_VIOLATION');
});
