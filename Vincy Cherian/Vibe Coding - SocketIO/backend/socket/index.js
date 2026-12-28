const { Server } = require('socket.io');
const initializeSocket = require('./socketHandler');

function createSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        process.env.CLIENT_ORIGIN,
      ].filter(Boolean),
      methods: ['GET', 'POST', 'PATCH'],
      credentials: true,
    },
  });

  initializeSocket(io);
  return io;
}

module.exports = createSocketServer;
