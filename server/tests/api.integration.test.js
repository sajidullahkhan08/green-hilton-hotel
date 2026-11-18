process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'integration-test-secret-0123456789abcdef';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.SMTP_HOST = '';
process.env.SMTP_EMAIL = '';
process.env.SMTP_PASSWORD = '';

const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;
let app;
let room;

const GUEST = { email: 'guest@greenhilton.pk', password: 'GuestDemo!2026' };
const RECEPTION = { email: 'reception@greenhilton.pk', password: 'FrontDeskDemo!2026' };
const MANAGER = { email: 'manager@greenhilton.pk', password: 'ManagerDemo!2026' };
const OWNER = { email: 'owner@greenhilton.pk', password: 'OwnerDemo!2026' };

const futureDate = (days) => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

test.before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();

  await mongoose.connect(process.env.MONGO_URI);
  const { seedDatabase } = require('../seed');
  await seedDatabase();

  app = require('../app');

  const { body } = await request(app).get('/api/rooms');
  [room] = body.data;
});

test.after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('health endpoint reports a connected database', async () => {
  const { status, body } = await request(app).get('/api/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'ok');
  assert.equal(body.database, 'connected');
});

test('guest login sets an httpOnly cookie and never returns the token in JSON', async () => {
  const response = await request(app).post('/api/auth/login').send(GUEST);

  assert.equal(response.status, 200);
  assert.equal(response.body.user.email, GUEST.email);
  assert.equal(response.body.token, undefined);

  const cookies = response.headers['set-cookie'].join(';');
  assert.match(cookies, /gh_token=/);
  assert.match(cookies, /HttpOnly/i);
});

test('staff portals are separated from the guest login', async () => {
  const staffOnGuestPortal = await request(app).post('/api/auth/login').send(RECEPTION);
  assert.equal(staffOnGuestPortal.status, 403);

  const guestOnStaffPortal = await request(app).post('/api/auth/admin-login').send(GUEST);
  assert.equal(guestOnStaffPortal.status, 403);
});

test('guests cannot reach the admin API', async () => {
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send(GUEST).expect(200);

  const response = await agent.get('/api/admin/dashboard');
  assert.equal(response.status, 403);
});

test('booking price is computed on the server, ignoring client-supplied totals', async () => {
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send(GUEST).expect(200);

  const checkIn = futureDate(120);
  const checkOut = futureDate(122);

  const response = await agent.post('/api/bookings').send({
    room: room._id,
    serviceType: 'room',
    checkIn,
    checkOut,
    guests: 2,
    totalPrice: 1,
    depositAmount: 1,
    status: 'Confirmed',
    specialRequests: 'Late arrival',
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.data.totalPrice, room.price * 2);
  assert.equal(response.body.data.depositAmount, Math.ceil(room.price * 2 * 0.25));
  assert.equal(response.body.data.status, 'Pending Confirmation');
  assert.match(response.body.data.code, /^GHH-\d{4}-[A-HJ-NP-Z2-9]{6}$/);

  const stored = await mongoose.connection.db.collection('bookings').findOne({ code: response.body.data.code });
  assert.equal(stored.status, 'Pending Confirmation');
  assert.equal(stored.totalPrice, room.price * 2);

  const conflict = await agent.post('/api/bookings').send({
    room: room._id,
    serviceType: 'room',
    checkIn,
    checkOut,
    guests: 2,
  });

  assert.equal(conflict.status, 409);
});

test('booking requests require contact details for anonymous guests', async () => {
  const response = await request(app).post('/api/bookings').send({
    room: room._id,
    serviceType: 'room',
    checkIn: futureDate(200),
    checkOut: futureDate(202),
    guests: 1,
  });

  assert.equal(response.status, 400);
});

test('reception staff can confirm a booking; guests cannot touch admin endpoints', async () => {
  const guestAgent = request.agent(app);
  await guestAgent.post('/api/auth/login').send(GUEST).expect(200);

  const created = await guestAgent.post('/api/bookings').send({
    room: room._id,
    serviceType: 'room',
    checkIn: futureDate(140),
    checkOut: futureDate(142),
    guests: 2,
  });
  assert.equal(created.status, 201);

  const staffAgent = request.agent(app);
  await staffAgent.post('/api/auth/admin-login').send(RECEPTION).expect(200);

  const list = await staffAgent.get(`/api/admin/bookings?q=${created.body.data.code}`);
  assert.equal(list.status, 200);
  const booking = list.body.items[0];
  assert.ok(booking);

  const forbidden = await guestAgent.put(`/api/admin/bookings/${booking._id}/confirm`);
  assert.equal(forbidden.status, 403);

  const confirmed = await staffAgent.put(`/api/admin/bookings/${booking._id}/confirm`);
  assert.equal(confirmed.status, 200);
  assert.equal(confirmed.body.data.status, 'Confirmed');

  const again = await staffAgent.put(`/api/admin/bookings/${booking._id}/confirm`);
  assert.equal(again.status, 409);
});

test('inventory writes are restricted to manager and owner', async () => {
  const reception = request.agent(app);
  await reception.post('/api/auth/admin-login').send(RECEPTION).expect(200);

  const payload = {
    name: 'Test Room',
    description: 'A room created during integration testing.',
    price: 5000,
    capacity: 2,
    amenities: 'Heating, Hot water',
  };

  const denied = await reception.post('/api/admin/rooms').send(payload);
  assert.equal(denied.status, 403);

  const manager = request.agent(app);
  await manager.post('/api/auth/admin-login').send(MANAGER).expect(200);

  const created = await manager.post('/api/admin/rooms').send(payload);
  assert.equal(created.status, 201);
  assert.equal(created.body.data.type, 'room');
  assert.deepEqual(created.body.data.amenities, ['Heating', 'Hot water']);
});

test('role grants are owner-only; managers can read the user list', async () => {
  const manager = request.agent(app);
  await manager.post('/api/auth/admin-login').send(MANAGER).expect(200);

  const readable = await manager.get('/api/admin/users');
  assert.equal(readable.status, 200);

  const denied = await manager.post('/api/admin/users').send({
    name: 'Rogue Owner',
    email: 'rogue@example.com',
    phone: '03001234567',
    password: 'Password123',
    role: 'owner',
  });
  assert.equal(denied.status, 403);

  const owner = request.agent(app);
  await owner.post('/api/auth/admin-login').send(OWNER).expect(200);

  const granted = await owner.post('/api/admin/users').send({
    name: 'New Receptionist',
    email: 'new.frontdesk@example.com',
    phone: '03001234567',
    password: 'Password123',
    role: 'receptionist',
  });
  assert.equal(granted.status, 201);
  assert.equal(granted.body.data.role, 'receptionist');
  assert.equal(granted.body.data.password, undefined);
});

test('guest inquiries are scoped to the signed-in account', async () => {
  const anonymous = await request(app).get('/api/inquiries/my');
  assert.equal(anonymous.status, 401);

  const agent = request.agent(app);
  await agent.post('/api/auth/login').send(GUEST).expect(200);

  const response = await agent.get('/api/inquiries/my');
  assert.equal(response.status, 200);
  response.body.data.forEach((inquiry) => {
    assert.equal(inquiry.email, GUEST.email);
  });
});

test('public inquiry validation rejects short messages', async () => {
  const response = await request(app).post('/api/inquiries').send({
    name: 'Test',
    email: 'test@example.com',
    phone: '03001234567',
    serviceType: 'general',
    message: 'Hi',
  });

  assert.equal(response.status, 422);
  assert.ok(response.body.errors.some((error) => error.field === 'message'));
});

test('static content strips mongo operators before saving', async () => {
  const manager = request.agent(app);
  await manager.post('/api/auth/admin-login').send(MANAGER).expect(200);

  const response = await manager.put('/api/admin/content/about').send({
    content: {
      title: 'About the house',
      $where: 'this.password',
      'nested.key': 'drop',
      list: ['a', 'b'],
    },
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.content.title, 'About the house');
  assert.equal(response.body.data.content.$where, undefined);
  assert.equal(response.body.data.content['nested.key'], undefined);
  assert.deepEqual(response.body.data.content.list, ['a', 'b']);
});

test('unknown routes return a structured 404', async () => {
  const response = await request(app).get('/api/does-not-exist');
  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.equal(response.body.code, 'NOT_FOUND');
});
