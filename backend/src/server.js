require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { setupSocketService } = require('./services/socketService');
const { initializeDatabase } = require('./config/db');

const PORT = process.env.PORT || 3001;

async function start() {
  // Init database first
  await initializeDatabase();

  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  setupSocketService(io);

  server.listen(PORT, () => {
    console.log(`
  ╔══════════════════════════════════════╗
  ║   🎥 WebRTC Platform Backend         ║
  ║   Server running on port ${PORT}       ║
  ║   Environment: ${(process.env.NODE_ENV || 'development').padEnd(12)}║
  ╚══════════════════════════════════════╝
    `);
  });

  process.on('SIGINT', () => {
    console.log('\n⏹️  Shutting down...');
    server.close(() => {
      console.log('✅ Server closed');
      process.exit(0);
    });
  });
}

start().catch(err => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
