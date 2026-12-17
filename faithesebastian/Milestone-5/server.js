const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
// Attach Socket.IO to the HTTP server so it can handle live connections.
const io = new Server(server);

const question = 'Which feature should we build next?';
const options = ['Dark mode', 'User profiles', 'Notifications'];
const votes = [0, 0, 0];

app.use(express.static(path.join(__dirname, 'public')));

function getResults() {
  return {
    question,
    options: options.map((label, index) => ({
      label,
      votes: votes[index]
    }))
  };
}

// Run this callback whenever a browser opens a Socket.IO connection.
io.on('connection', (socket) => {
  // Send the latest results only to the client that just connected.
  socket.emit('results', getResults());

  let hasVoted = false;

  // Listen for a vote sent by this particular connected client.
  socket.on('vote', (optionIndex) => {
    if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= options.length) {
      // Send this error only to the client that submitted the invalid vote.
      socket.emit('vote-error', 'Please choose one of the poll options.');
      return;
    }

    if (hasVoted) {
      // Tell this client that its connection has already used its vote.
      socket.emit('vote-error', 'You have already voted in this connection.');
      return;
    }

    hasVoted = true;
    votes[optionIndex] += 1;

    // Confirm to this voter that the server accepted the vote.
    socket.emit('vote-accepted');
    // Send the updated results to every connected client.
    io.emit('results', getResults());
  });
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`Poll app is running at http://localhost:${port}`);
});
