const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Import models and database
const { sequelize } = require('./models');

// Import routes
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customer');
const jualanSabunRoutes = require('./routes/jualan-sabun');
const ahliRoutes = require('./routes/ahli');
const companyManagementRoutes = require('./routes/company-management');
const memberRoutes = require('./routes/member');
const todoListRoutes = require('./routes/todo-list');
const projectRoutes = require('./routes/project');
const usersRoutes = require('./routes/users');

const app = express();

// Trust first proxy (Nginx) so req.ip & rate-limiter use real client IP
app.set('trust proxy', 1);

/* =========================================================
   SECURITY
========================================================= */

app.use(helmet());

/* =========================================================
   CORS CONFIGURATION
========================================================= */

// Daftar frontend/domain yang diperbolehkan mengakses API
const allowedOrigins = [
  // Production
  'https://gemilang.beeasy.id',
  'https://www.gemilang.beeasy.id',

  'https://gemilang-api.beeasy.id',
  'https://www.gemilang-api.beeasy.id',

  // MAP
  'https://map.beeasy.id',

  // Main website
  'https://beeasy.id',
  'https://www.beeasy.id',

  // Development
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5550',
  'http://localhost:5555',
  'http://localhost:5557',

  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5550',
  'http://127.0.0.1:5555',
  'http://127.0.0.1:5557'
];

const corsOptions = {
  origin: function (origin, callback) {
    console.log('🌐 CORS Origin:', origin || 'No Origin');

    /*
     * Request tanpa Origin:
     * - Postman
     * - curl
     * - mobile application
     * - server-to-server
     */
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      console.log('✅ CORS Allowed:', origin);
      return callback(null, true);
    }

    console.log('❌ CORS Blocked:', origin);

    /*
     * Jangan menggunakan:
     *
     * callback(new Error('Not allowed by CORS'));
     *
     * karena ini bisa menyebabkan response 500.
     *
     * false akan membuat CORS menolak origin tersebut
     * tanpa membuat error server.
     */
    return callback(null, false);
  },

  credentials: true,

  methods: [
    'GET',
    'POST',
    'PUT',
    'PATCH',
    'DELETE',
    'OPTIONS'
  ],

  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization'
  ],

  exposedHeaders: [
    'Content-Length',
    'Content-Type'
  ],

  optionsSuccessStatus: 204
};

// CORS middleware
app.use(cors(corsOptions));

// Handle preflight request
app.options('*', cors(corsOptions));

/* =========================================================
   REQUEST LOGGER
========================================================= */

app.use((req, res, next) => {
  console.log(
    `${new Date().toISOString()} - ${req.method} ${req.originalUrl} - Origin: ${
      req.headers.origin || 'No Origin'
    }`
  );

  next();
});

/* =========================================================
   RATE LIMITING
========================================================= */

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 1000,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      'Too many requests from this IP, please try again after 15 minutes'
  }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      'Too many login attempts from this IP, please try again after 15 minutes'
  }
});

app.use('/api/', limiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

/* =========================================================
   BODY PARSING
========================================================= */

app.use(
  express.json({
    limit: '10mb'
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: '10mb'
  })
);

/* =========================================================
   UPLOAD DIRECTORY
========================================================= */

const uploadDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, {
    recursive: true
  });
}

/* =========================================================
   STATIC FILES
========================================================= */

app.use(
  '/uploads',
  express.static(uploadDir)
);

/* =========================================================
   ROOT ENDPOINT
========================================================= */

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Maqlubah API Server',
    version: '2.0.0',
    status: 'running',

    endpoints: {
      auth: '/api/auth',
      customers: '/api/customers',
      jualan_sabun: '/api/jualan',
      ahli: '/api/ahli',
      company_management: '/api/company-management',
      members: '/api/members',
      todo_list: '/api/todo-list',
      projects: '/api/projects',
      health: '/api/health'
    }
  });
});

/* =========================================================
   HEALTH CHECK
========================================================= */

app.get('/api/health', async (req, res) => {
  let databaseStatus = 'connected';

  try {
    await sequelize.authenticate();
  } catch {
    databaseStatus = 'disconnected';
  }

  res.json({
    success: true,
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),

    services: {
      database: databaseStatus,
      auth: 'available',
      customers: 'available',
      jualan_sabun: 'available',
      ahli: 'available',
      company_management: 'available',
      members: 'available',
      todo_list: 'available',
      projects: 'available'
    }
  });
});

/* =========================================================
   API ROUTES
========================================================= */

app.use(
  '/api/auth',
  authRoutes
);

app.use(
  '/api/customers',
  customerRoutes
);

app.use(
  '/api/jualan',
  jualanSabunRoutes
);

app.use(
  '/api/ahli',
  ahliRoutes
);

app.use(
  '/api/company-management',
  companyManagementRoutes
);

app.use(
  '/api/members',
  memberRoutes
);

app.use(
  '/api/todo-list',
  todoListRoutes
);

app.use(
  '/api/projects',
  projectRoutes
);

app.use(
  '/api/users',
  usersRoutes
);

/* =========================================================
   GENERAL ERROR HANDLER
========================================================= */

app.use((err, req, res, _next) => {
  console.error('❌ Server Error:', err);

  res.status(err.status || 500).json({
    success: false,
    message:
      err.message || 'Something went wrong!',

    error:
      process.env.NODE_ENV === 'development'
        ? err.message
        : undefined
  });
});

/* =========================================================
   404 HANDLER
========================================================= */

app.use((req, res) => {
  res.status(404).json({
    success: false,

    message: 'Endpoint not found',

    path: req.originalUrl,

    method: req.method,

    available: {
      auth: '/api/auth',
      customers: '/api/customers',
      jualan_sabun: '/api/jualan',
      ahli: '/api/ahli',
      company_management:
        '/api/company-management',
      members: '/api/members',
      todo_list: '/api/todo-list',
      projects: '/api/projects',
      health: '/api/health'
    }
  });
});

/* =========================================================
   START SERVER
========================================================= */

const PORT =
  process.env.PORT || 5557;

const startServer = async () => {
  try {
    /*
     * Connect database
     */
    await sequelize.authenticate();

    console.log(
      '✅ Database connection established successfully.'
    );

    /*
     * Sync database
     */
    await sequelize.sync({
      force: false,
      alter: false,
      logging: process.env.NODE_ENV === 'development' ? console.log : false
    });

    console.log(
      '✅ Database synchronized successfully.'
    );
  } catch (error) {
    console.error(
      '❌ Unable to connect/sync database:',
      error
    );

    console.log(
      '⚠️ Starting server anyway...'
    );
  }

  /*
   * Start Express server
   */
  app.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log(
      '=========================================='
    );
    console.log(
      '🚀 Maqlubah API Server'
    );
    console.log(
      '=========================================='
    );

    console.log(
      `📡 Port: ${PORT}`
    );

    console.log(
      `🌍 Environment: ${
        process.env.NODE_ENV || 'development'
      }`
    );

    console.log(
      `🌐 Local: http://localhost:${PORT}`
    );

    console.log(
      `❤️ Health: http://localhost:${PORT}/api/health`
    );

    console.log('');
    console.log(
      '📋 Available endpoints:'
    );

    console.log(
      '   🔐 Authentication: /api/auth'
    );

    console.log(
      '   👥 Customer Management: /api/customers'
    );

    console.log(
      '   🧼 Jualan Sabun: /api/jualan'
    );

    console.log(
      '   👨‍👩‍👧‍👦 Ahli: /api/ahli'
    );

    console.log(
      '   🏢 Company Management: /api/company-management'
    );

    console.log(
      '   👥 Member Management: /api/members'
    );

    console.log(
      '   ✓ Todo List: /api/todo-list'
    );

    console.log(
      '   📁 Projects: /api/projects'
    );

    console.log('');
    console.log(
      '🌐 Allowed CORS origins:'
    );

    allowedOrigins.forEach((origin) => {
      console.log(`   ✅ ${origin}`);
    });

    console.log(
      '=========================================='
    );
    console.log('');
  });
};

startServer();

module.exports = app;