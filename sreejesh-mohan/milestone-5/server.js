const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const app = express();
// Socket.IO needs the raw Node HTTP server, not just Express
const server = http.createServer(app);
const io = new Server(server);

// Serve static files from the "public" folder (includes index.html)
app.use(express.static(path.join(__dirname, 'public')));

// In-memory store (resets when the server restarts, no database needed)
const ALLOWED_CATEGORIES = ['Food', 'Travel', 'Bills', 'Shopping', 'Other'];
let nextId = 1;
const expenses = [];

// Helper to compute total and per-category breakdown
function buildSummary() {
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  const byCategory = {};
  for (const cat of ALLOWED_CATEGORIES) {
    byCategory[cat] = 0;
  }
  for (const item of expenses) {
    byCategory[item.category] = (byCategory[item.category] || 0) + item.amount;
  }
  return {
    expenses,
    total: Number(total.toFixed(2)),
    byCategory,
    onlineCount: io.engine.clientsCount
  };
}

// Runs once for every browser tab that connects
io.on('connection', (socket) => {
  // 1. socket.emit(): send current expenses ONLY to this newly connected user
  socket.emit('init expenses', buildSummary());

  // Listen for the user's display name when they join
  socket.on('join', (name) => {
    const cleanName = String(name || 'Guest').trim().slice(0, 20) || 'Guest';
    socket.data.name = cleanName;

    // 2. socket.broadcast.emit(): tell everyone EXCEPT the new user
    socket.broadcast.emit('notice', `${cleanName} joined the tracker`);
    // Update online count for everyone
    io.emit('online count', io.engine.clientsCount);
  });

  // Listen for a new expense from any client
  socket.on('add expense', (payload) => {
    if (!payload || typeof payload !== 'object') {
      socket.emit('error notice', 'Invalid expense payload.');
      return;
    }

    const title = typeof payload.title === 'string' ? payload.title.trim().slice(0, 60) : '';
    const amount = Number(payload.amount);
    const category = ALLOWED_CATEGORIES.includes(payload.category) ? payload.category : 'Other';

    // Validate on the server (never trust client input alone)
    if (!title) {
      socket.emit('error notice', 'Please enter an expense title.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) {
      socket.emit('error notice', 'Amount must be a positive number up to 1,000,000.');
      return;
    }

    const newExpense = {
      id: nextId++,
      title,
      amount: Number(amount.toFixed(2)),
      category,
      addedBy: socket.data.name || 'Guest',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    expenses.unshift(newExpense);

    // 3. io.emit(): broadcast the updated list & total to EVERYONE (including sender)
    io.emit('expenses updated', buildSummary());
    io.emit('notice', `${newExpense.addedBy} added "${newExpense.title}" (₹${newExpense.amount.toFixed(2)})`);
  });

  // Listen for deleting an expense
  socket.on('delete expense', (id) => {
    const numericId = Number(id);
    const index = expenses.findIndex((item) => item.id === numericId);
    if (index === -1) {
      socket.emit('error notice', 'Expense not found.');
      return;
    }

    const [removed] = expenses.splice(index, 1);
    const actor = socket.data.name || 'Guest';

    // Broadcast updated list to all connected clients
    io.emit('expenses updated', buildSummary());
    io.emit('notice', `${actor} removed "${removed.title}"`);
  });

  // Runs automatically when a tab closes or disconnects
  socket.on('disconnect', () => {
    if (socket.data.name) {
      socket.broadcast.emit('notice', `${socket.data.name} left the tracker`);
    }
    io.emit('online count', io.engine.clientsCount);
  });
});

const PORT = process.env.PORT || 3000;
// IMPORTANT: use server.listen(), NOT app.listen(), so Socket.IO works
server.listen(PORT, () => {
  console.log(`Live Expense Tracker running at http://localhost:${PORT}`);
});
