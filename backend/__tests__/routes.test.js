const { EventEmitter } = require('events');
const express = require('express');
const jwt = require('jsonwebtoken');

const mockModels = {
  User: {
    findByPk: jest.fn(),
    findOne: jest.fn(),
    findAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  sequelize: {
    define: jest.fn(() => ({
      hasMany: jest.fn(),
      belongsTo: jest.fn(),
      findAll: jest.fn().mockResolvedValue([]),
    })),
  },
  Customer: {
    findAll: jest.fn(),
    findByPk: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  },
  CustomerNote: {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  },
};

jest.mock('../models', () => mockModels);

const { jwtSecret } = require('../middleware/auth');
const authRoutes = require('../routes/auth');
const customerRoutes = require('../routes/customer');
const usersRoutes = require('../routes/users');
const TodoListFactory = require('../models/TodoList');

function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/customers', customerRoutes);
  app.use('/api/users', usersRoutes);
  return app;
}

function invokeApp(app, { method = 'GET', url, headers = {}, body = undefined }) {
  return new Promise((resolve, reject) => {
    const req = new EventEmitter();
    req.method = method;
    req.url = url;
    req.originalUrl = url;
    req.headers = Object.fromEntries(
      Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
    );
    if (body !== undefined) {
      req.body = body;
      req._body = true;
    }
    req.socket = { remoteAddress: '127.0.0.1' };
    req.connection = req.socket;

    const resHeaders = {};
    const chunks = [];
    const res = new EventEmitter();
    res.statusCode = 200;
    res.headersSent = false;
    res.locals = {};
    res.setHeader = (k, v) => {
      resHeaders[k.toLowerCase()] = v;
    };
    res.getHeader = (k) => resHeaders[k.toLowerCase()];
    res.removeHeader = (k) => {
      delete resHeaders[k.toLowerCase()];
    };
    res.writeHead = (code, hdrs = {}) => {
      res.statusCode = code;
      Object.entries(hdrs).forEach(([k, v]) => res.setHeader(k, v));
    };
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      }
      res.headersSent = true;
      const raw = Buffer.concat(chunks).toString('utf8');
      let parsed = raw;
      try {
        parsed = raw ? JSON.parse(raw) : null;
      } catch {
        // leave as string
      }
      resolve({ status: res.statusCode, body: parsed, headers: resHeaders });
    };

    app.handle(req, res, (err) => {
      if (err) reject(err);
      else resolve({ status: 404, body: null, headers: resHeaders });
    });
  });
}

describe('Backend Models & Routes Smoke Tests', () => {
  const app = createApp();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('TodoList model defines category as nullable STRING without duplicate ENUM', () => {
    const defineMock = jest.fn(() => ({ associate: jest.fn() }));
    TodoListFactory({ define: defineMock });
    const [, attributes] = defineMock.mock.calls[0];
    expect(attributes.category.allowNull).toBe(true);
    expect(attributes.category.type.key).toBe('STRING');
  });

  test('POST /api/auth/register and /login return 400 when email/password missing', async () => {
    const regRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/register',
      body: { firstName: 'NoEmail' },
    });
    expect(regRes.status).toBe(400);

    const loginRes = await invokeApp(app, {
      method: 'POST',
      url: '/api/auth/login',
      body: { email: 'a@b.com' },
    });
    expect(loginRes.status).toBe(400);
  });

  test('GET /api/auth/profile returns 401 for missing or invalid token and 200 for valid token', async () => {
    const noTokenRes = await invokeApp(app, { url: '/api/auth/profile' });
    expect(noTokenRes.status).toBe(401);

    const badTokenRes = await invokeApp(app, {
      url: '/api/auth/profile',
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    expect(badTokenRes.status).toBe(401);

    mockModels.User.findByPk.mockResolvedValue({
      id: 1,
      email: 'admin@maqlubah.com',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      allowed_menu: 'all',
    });

    const validToken = jwt.sign({ userId: 1, email: 'admin@maqlubah.com' }, jwtSecret);
    const okRes = await invokeApp(app, {
      url: '/api/auth/profile',
      headers: { Authorization: `Bearer ${validToken}` },
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.success).toBe(true);
    expect(okRes.body.user.email).toBe('admin@maqlubah.com');
  });

  test('GET /api/customers handles null customer.user without crashing', async () => {
    mockModels.User.findByPk.mockResolvedValue({ id: 1, role: 'user' });
    mockModels.Customer.findAll.mockResolvedValue([
      { id: 10, name: 'Kedai Barakah', location: 'Melaka', avatarUrl: null, user: null },
    ]);

    const token = jwt.sign({ userId: 1 }, jwtSecret);
    const res = await invokeApp(app, {
      url: '/api/customers',
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data[0].title).toBe('Unassigned');
    expect(res.body.data[0].customers[0].name).toBe('Kedai Barakah');
  });

  test('POST /api/customers strips disallowed fields and forces req.user.id', async () => {
    mockModels.User.findByPk.mockResolvedValue({ id: 7, role: 'user' });
    mockModels.Customer.create.mockResolvedValue({ id: 99 });

    const token = jwt.sign({ userId: 7 }, jwtSecret);
    const res = await invokeApp(app, {
      method: 'POST',
      url: '/api/customers',
      headers: { Authorization: `Bearer ${token}` },
      body: { id: 999, userId: 1, name: 'Pelanggan Baru', extraHack: 'nope' },
    });

    expect(res.status).toBe(201);
    expect(mockModels.Customer.create).toHaveBeenCalledWith({
      name: 'Pelanggan Baru',
      userId: 7,
    });
  });

  test('PUT /api/customers/:id and DELETE /api/customers/notes/:id enforce ownership', async () => {
    mockModels.User.findByPk.mockResolvedValue({ id: 2, role: 'user' });
    mockModels.Customer.findByPk.mockResolvedValue({ id: 5, userId: 99 });
    mockModels.CustomerNote.findOne.mockResolvedValue({ id: 12, userId: 99 });

    const token = jwt.sign({ userId: 2 }, jwtSecret);

    const putRes = await invokeApp(app, {
      method: 'PUT',
      url: '/api/customers/5',
      headers: { Authorization: `Bearer ${token}` },
      body: { name: 'Hijacked' },
    });
    expect(putRes.status).toBe(403);

    const delNoteRes = await invokeApp(app, {
      method: 'DELETE',
      url: '/api/customers/notes/12',
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(delNoteRes.status).toBe(403);
  });

  test('/api/users requires admin role and blocks deleting self', async () => {
    mockModels.User.findByPk.mockResolvedValue({ id: 2, role: 'user' });
    const userToken = jwt.sign({ userId: 2 }, jwtSecret);
    const forbiddenRes = await invokeApp(app, {
      url: '/api/users',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    expect(forbiddenRes.status).toBe(403);

    mockModels.User.findByPk.mockResolvedValue({ id: 1, role: 'admin' });
    mockModels.User.findAll.mockResolvedValue([
      { id: 1, email: 'admin@maqlubah.com', role: 'admin', allowed_menu: 'all' },
    ]);
    const adminToken = jwt.sign({ userId: 1 }, jwtSecret);
    const okRes = await invokeApp(app, {
      url: '/api/users',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data[0].email).toBe('admin@maqlubah.com');

    const delSelfRes = await invokeApp(app, {
      method: 'DELETE',
      url: '/api/users/1',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(delSelfRes.status).toBe(400);
  });
});
