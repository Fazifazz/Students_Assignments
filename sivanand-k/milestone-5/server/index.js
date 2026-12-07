const http = require('http');
const cors = require('cors');
const express = require('express');
const { Server } = require('socket.io');
const registerPollSocket = require('./pollSocket');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

registerPollSocket(io);

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`LivePoll server listening on http://localhost:${PORT}`);
});
