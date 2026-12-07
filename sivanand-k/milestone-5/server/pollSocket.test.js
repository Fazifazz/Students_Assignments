const test = require('node:test');
const assert = require('node:assert/strict');
const registerPollSocket = require('./pollSocket');

function createSocket(id) {
  const handlers = {};
  const emitted = [];
  return {
    id,
    emitted,
    on(event, handler) {
      handlers[event] = handler;
    },
    emit(event, payload) {
      emitted.push({ event, payload });
    },
    trigger(event, payload) {
      handlers[event](payload);
    },
  };
}

function createPoll() {
  const ioHandlers = {};
  const broadcasts = [];
  const io = {
    on(event, handler) {
      ioHandlers[event] = handler;
    },
    emit(event, payload) {
      broadcasts.push({ event, payload });
    },
  };
  registerPollSocket(io);
  return {
    broadcasts,
    connect(socket) {
      ioHandlers.connection(socket);
    },
  };
}

test('shares valid votes and rejects a second vote from the same socket', () => {
  const poll = createPoll();
  const alice = createSocket('socket-a');
  const bob = createSocket('socket-b');
  poll.connect(alice);
  poll.connect(bob);

  alice.trigger('join-poll', 'Alice');
  bob.trigger('join-poll', 'Bob');
  alice.trigger('submit-vote', 'Python');

  const results = poll.broadcasts.filter(({ event }) => event === 'poll-results').at(-1);
  assert.equal(results.payload.totalVotes, 1);
  assert.equal(results.payload.counts.Python, 1);

  alice.trigger('submit-vote', 'Java');
  assert.equal(alice.emitted.at(-1).event, 'vote-error');
  assert.match(alice.emitted.at(-1).payload, /already voted/);

  bob.trigger('submit-vote', 'JavaScript');
  const updatedResults = poll.broadcasts.filter(({ event }) => event === 'poll-results').at(-1);
  assert.equal(updatedResults.payload.totalVotes, 2);
  assert.equal(updatedResults.payload.counts.JavaScript, 1);
});
