const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Task = require('../models/Task');

let mongoServer;

before(async () => {
  process.env.JWT_SECRET = 'test_jwt_secret_for_automated_suite';
  process.env.NODE_ENV = 'test';
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await User.deleteMany({});
  await Task.deleteMany({});
});

const registerUser = async (overrides = {}) => {
  const payload = {
    name: 'Alice Johnson',
    email: 'alice@example.com',
    password: 'password123',
    ...overrides,
  };
  return request(app).post('/api/auth/register').send(payload);
};

describe('TaskFlow Auth & Task API Integration Tests', () => {
  it('registers a new user, hashes password, and rejects duplicate email', async () => {
    const res = await registerUser();
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'alice@example.com');
    assert.equal(res.body.user.password, undefined);

    const dbUser = await User.findOne({ email: 'alice@example.com' }).select('+password');
    assert.notEqual(dbUser.password, 'password123');

    const dupRes = await registerUser();
    assert.equal(dupRes.status, 409);
  });

  it('rejects invalid registration input', async () => {
    const res = await registerUser({ email: 'not-an-email', password: '123' });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('logs in a valid user and rejects invalid credentials', async () => {
    await registerUser();

    const validLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'password123' });
    assert.equal(validLogin.status, 200);
    assert.ok(validLogin.body.token);

    const wrongPass = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'wrongpassword' });
    assert.equal(wrongPass.status, 401);

    const unknownUser = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'password123' });
    assert.equal(unknownUser.status, 401);
  });

  it('blocks unauthorized access to /api/auth/me and /api/tasks', async () => {
    const meRes = await request(app).get('/api/auth/me');
    assert.equal(meRes.status, 401);

    const tasksRes = await request(app).get('/api/tasks');
    assert.equal(tasksRes.status, 401);

    const createRes = await request(app)
      .post('/api/tasks')
      .send({ title: 'Unauthorized task' });
    assert.equal(createRes.status, 401);
  });

  it('performs full task CRUD, status patch, filtering, and validation', async () => {
    const reg = await registerUser();
    const token = reg.body.token;

    // Invalid task creation
    const invalidTask = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: '   ' });
    assert.equal(invalidTask.status, 400);

    // Create two tasks
    const t1 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Build REST API',
        description: 'Implement Express routes and Mongoose models',
        status: 'in-progress',
        priority: 'high',
        dueDate: '2026-12-30',
      });
    assert.equal(t1.status, 201);
    const taskId = t1.body.data._id;

    const t2 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Write README docs',
        status: 'pending',
        priority: 'low',
        dueDate: '2026-12-25',
      });
    assert.equal(t2.status, 201);

    // List all tasks & check stats
    const listRes = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.count, 2);
    assert.deepEqual(listRes.body.stats, {
      total: 2,
      pending: 1,
      inProgress: 1,
      completed: 0,
    });

    // Search & filter
    const searchRes = await request(app)
      .get('/api/tasks?search=REST&priority=high')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.count, 1);
    assert.equal(searchRes.body.data[0].title, 'Build REST API');

    // Sort by dueDate ascending
    const sortRes = await request(app)
      .get('/api/tasks?sortBy=dueDate&order=asc')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(sortRes.status, 200);
    assert.equal(sortRes.body.data[0].title, 'Write README docs');

    // Update task
    const updateRes = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Build & Test REST API', priority: 'medium' });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.title, 'Build & Test REST API');
    assert.equal(updateRes.body.data.priority, 'medium');

    // Patch status
    const patchRes = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'completed' });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.status, 'completed');

    // Invalid ObjectId
    const badIdRes = await request(app)
      .get('/api/tasks/not-a-mongo-id')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(badIdRes.status, 400);

    // Delete task
    const delRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delRes.status, 200);

    const afterDel = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(afterDel.status, 404);
  });

  it('enforces strict user data isolation across accounts', async () => {
    const userA = await registerUser({ email: 'usera@example.com' });
    const userB = await registerUser({ name: 'Bob', email: 'userb@example.com' });

    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userA.body.token}`)
      .send({ title: 'User A Private Task' });
    const taskId = created.body.data._id;

    // User B list should be empty
    const bList = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${userB.body.token}`);
    assert.equal(bList.status, 200);
    assert.equal(bList.body.count, 0);

    // User B cannot view, edit, or delete User A's task
    const bGet = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${userB.body.token}`);
    assert.equal(bGet.status, 403);

    const bPut = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${userB.body.token}`)
      .send({ title: 'Hacked' });
    assert.equal(bPut.status, 403);

    const bDel = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${userB.body.token}`);
    assert.equal(bDel.status, 403);
  });
});
