const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const app = express();

// ─── MIDDLEWARE ───────────────────────────────────────────────
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false
}));

app.use(cors({
  origin: [
    'http://localhost:5500',
    'http://127.0.0.1:5500',
    'http://localhost:3000',
    process.env.FRONTEND_URL
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests!' }
});
app.use('/api/', limiter);

app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── DATABASE ─────────────────────────────────────────────────
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Error: ${error.message}`);
    process.exit(1);
  }
};

connectDB();

// ─── HEALTH CHECK ─────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '🔌 NexCircuit Studio API Running!',
    version: '1.0.0',
    database: mongoose.connection.readyState === 1
      ? '✅ Connected'
      : '❌ Disconnected',
    time: new Date().toISOString()
  });
});

// ─── ROUTES ───────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/authRoutes'));
app.use('/api/orders',    require('./routes/orderRoutes'));
app.use('/api/users',     require('./routes/userRoutes'));
app.use('/api/portfolio', require('./routes/portfolioRoutes'));
app.use('/api/contact',   require('./routes/contactRoutes'));
app.use('/api/upload',    require('./routes/uploadRoutes'));

// ─── ERROR HANDLERS ───────────────────────────────────────────
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
app.use(notFound);
app.use(errorHandler);

// ─── START SERVER ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('');
  console.log('🔌 ================================');
  console.log('   NexCircuit Studio - Backend');
  console.log('🔌 ================================');
  console.log(`📡 Mode   : ${process.env.NODE_ENV}`);
  console.log(`🚀 Port   : ${PORT}`);
  console.log(`🌐 URL    : http://localhost:${PORT}`);
  console.log(`💡 Health : http://localhost:${PORT}/api/health`);
  console.log('🔌 ================================');
  console.log('');
});

module.exports = app;