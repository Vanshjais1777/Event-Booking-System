const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const { prisma } = require('./lib/prisma');
const eventsRouter = require('./routes/events');
const bookingsRouter = require('./routes/bookings');

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  process.env.CLIENT_URL
].filter(Boolean);

const io = socketIo(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true
  }
});

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.set('io', io);

app.use('/api/events', eventsRouter);
app.use('/api/bookings', bookingsRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

const lockedSeats = new Map();

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('lock-seats', ({ eventId, quantity, userId }) => {
    const lockKey = `${eventId}-${userId}`;
    const existingLock = lockedSeats.get(lockKey);

    if (existingLock) {
      clearTimeout(existingLock.timeout);
    }

    const timeout = setTimeout(() => {
      lockedSeats.delete(lockKey);
      io.emit('seats-unlocked', { eventId, quantity, userId });
    }, 300000);

    lockedSeats.set(lockKey, { eventId, quantity, userId, timeout });

    io.emit('seats-locked', { eventId, quantity, userId });
  });

  socket.on('unlock-seats', ({ eventId, userId }) => {
    const lockKey = `${eventId}-${userId}`;
    const existingLock = lockedSeats.get(lockKey);

    if (existingLock) {
      clearTimeout(existingLock.timeout);
      lockedSeats.delete(lockKey);
      io.emit('seats-unlocked', { eventId, quantity: existingLock.quantity, userId });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Test Prisma connection
    await prisma.$connect();
    console.log('✅ Successfully connected to PostgreSQL database');

    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 WebSocket server ready`);
      console.log(`🌐 API available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = { app, server, io };
