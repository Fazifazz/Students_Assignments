const OPTIONS = ['Python', 'JavaScript', 'Java', 'C++'];

function registerPollSocket(io) {
  const users = new Map();
  const votes = new Map();

  function getResults() {
    const counts = Object.fromEntries(OPTIONS.map((option) => [option, 0]));
    for (const option of votes.values()) counts[option] += 1;

    return {
      options: OPTIONS,
      counts,
      totalVotes: votes.size,
    };
  }

  // Each socket ID represents one connected participant and can cast one vote.
  io.on('connection', (socket) => {
    socket.emit('poll-results', getResults());

    socket.on('join-poll', (submittedName) => {
      if (typeof submittedName !== 'string') return;
      const username = submittedName.trim().slice(0, 32);
      if (!username) return;

      users.set(socket.id, username);
      socket.emit('poll-results', getResults());
      io.emit('user-joined', { username });
    });

    socket.on('submit-vote', (option) => {
      if (!users.has(socket.id)) {
        socket.emit('vote-error', 'Join the poll before voting.');
        return;
      }
      if (!OPTIONS.includes(option)) {
        socket.emit('vote-error', 'Please select a valid option.');
        return;
      }
      if (votes.has(socket.id)) {
        socket.emit('vote-error', 'You have already voted.');
        return;
      }

      votes.set(socket.id, option);
      socket.emit('vote-accepted');
      // Send the new totals to every connected browser without a page refresh.
      io.emit('poll-results', getResults());
    });

    socket.on('disconnect', () => {
      users.delete(socket.id);
    });
  });
}

module.exports = registerPollSocket;
