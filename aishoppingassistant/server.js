import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { EventEmitter } from 'events';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import { connectDatabase, isDatabaseConnected } from './server/config/database.js';

// Import Modular Routers
import authRoutes from './server/routes/auth.routes.js';
import productRoutes from './server/routes/product.routes.js';
import orderRoutes from './server/routes/order.routes.js';
import uploadRoutes from './server/routes/upload.routes.js';
import chatRoutes from './server/routes/chat.routes.js';
import reviewRoutes from './server/routes/review.routes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

class StoreEventEmitter extends EventEmitter {}
export const storeEvents = new StoreEventEmitter();

storeEvents.on('order:created', (order) => {
  console.log(`[EVENT] 📦 Order placed: ${order.orderId || order.id} | Amount: ₹${order.totalAmount} | ${new Date().toISOString()}`);
});

storeEvents.on('product:queried', (query) => {
  console.log(`[EVENT] 🔍 Search query: "${query}"`);
});

storeEvents.on('user:registered', (email) => {
  console.log(`[EVENT] 👤 User registered: ${email}`);
});

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5000',
]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      const requestOrigin = new URL(origin);
      const isLocalViteOrigin =
        requestOrigin.protocol === 'http:' &&
        (requestOrigin.hostname === 'localhost' || requestOrigin.hostname === '127.0.0.1') &&
        Number(requestOrigin.port) >= 5173 &&
        Number(requestOrigin.port) <= 5199;

      callback(null, isLocalViteOrigin);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

const uploadsPath = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}
app.use('/uploads', express.static(uploadsPath));

const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}

app.get('/api/health', (req, res) => {
  const dbConnected = isDatabaseConnected();
  res.status(200).json({
    status: dbConnected ? 'healthy' : 'degraded',
    database: dbConnected ? 'connected (MongoDB)' : 'fallback mode (local store)',
    server: 'ShopAI Express Server',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    techStack: {
      '1_database': 'MongoDB + Mongoose',
      '2_backend': 'NodeJS + ExpressJS',
      '3_authentication': 'Bcrypt password hashing + RegEx validation',
      '4_tokens': 'JWT (JSON Web Tokens)',
      '5_uploads': 'Multer multipart/form-data',
      '6_frontend': 'React JS (Vite + Tailwind CSS)',
    },
    demoAccounts: {
      customer: { email: 'demo@shopai.com', password: 'Demo@1234' },
      admin: { email: 'admin@shopai.com', password: 'Admin@1234' },
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', reviewRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/chat', chatRoutes);

app.use((err, req, res, next) => {
  console.error('[Server Error]', err.message);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({
      success: false,
      message: messages.join('. '),
      errors: err.errors,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `A record with that ${field} already exists.`,
      field,
    });
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid authentication token.' });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'An unexpected server error occurred.',
  });
});

app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API Endpoint Not Found: ${req.method} ${req.originalUrl}`,
  });
});

app.use((req, res, next) => {
  if (req.method === 'GET') {
    const indexPath = path.join(distPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
  }
  next();
});

const PORT = process.env.PORT || 5000;

function validateJwtSecret() {
  const secret = String(process.env.JWT_SECRET || '').trim();
  if (!secret) {
    console.error('\n[Startup Error] JWT_SECRET is missing in .env.');
    console.error('Set JWT_SECRET to a random string of at least 32 characters (48+ recommended).');
    console.error('Example generator: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"\n');
    throw new Error('JWT_SECRET must be set to a unique secret of at least 32 characters in .env');
  }
  if (secret === 'change-me-to-a-long-random-string') {
    console.error('\n[Startup Error] JWT_SECRET is still using the insecure .env.example placeholder.');
    console.error('Replace JWT_SECRET in .env with a unique random secret of at least 32 characters.\n');
    throw new Error('JWT_SECRET must not use the default .env.example placeholder value');
  }
  if (secret.length < 32) {
    console.error(`\n[Startup Error] JWT_SECRET is too short (${secret.length} chars; minimum 32 required).\n`);
    throw new Error(`JWT_SECRET is too short (${secret.length} chars; minimum 32 required in .env)`);
  }
}

export async function startServer() {
  validateJwtSecret();

  await connectDatabase();

  return new Promise((resolve) => {
    const server = app.listen(PORT, () => {
      console.log('\n================================================================');
      console.log(`🚀 ShopAI Full Stack Server running on http://localhost:${PORT}`);
      console.log('📡 Available API Endpoints:');
      console.log('   ✅ Health:       GET    /api/health');
      console.log('   ✅ Auth:         POST   /api/auth/register  (Bcrypt + RegEx + JWT)');
      console.log('   ✅ Auth:         POST   /api/auth/login     (Bcrypt compare + JWT)');
      console.log('   ✅ Auth:         GET    /api/auth/me        (JWT Protected)');
      console.log('   ✅ Products:     GET    /api/products       (MongoDB/Mongoose query)');
      console.log('   ✅ Products:     POST   /api/products       (Admin + JWT Protected)');
      console.log('   ✅ Orders:       POST   /api/orders         (Checkout + Mongoose)');
      console.log('   ✅ Orders:       GET    /api/orders         (JWT Protected)');
      console.log('   ✅ Upload:       POST   /api/upload/product-image (Multer + JWT)');
      console.log('   ✅ Upload:       GET    /api/upload/files   (Multer listings)');
      console.log('================================================================\n');
      resolve(server);
    });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  startServer().catch(async (error) => {
    console.error('[Startup Error] Unable to start API server:', error.message);
    try {
      await mongoose.disconnect();
    } catch {
      // ignore
    }
    process.exitCode = 1;
  });
}

export default app;
