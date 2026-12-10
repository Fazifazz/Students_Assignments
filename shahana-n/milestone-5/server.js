const { startServer } = require('./backend/server');

startServer().catch((error) => {
  console.error('Could not start the order tracker:', error.message);
  process.exitCode = 1;
});
