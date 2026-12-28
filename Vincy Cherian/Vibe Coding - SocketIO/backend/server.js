require('dotenv').config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const connectDatabase = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const adminOrderRoutes = require('./routes/adminOrderRoutes');
const customerOrderRoutes = require('./routes/customerOrderRoutes');
const errorHandler = require('./middleware/errorHandler');
const createSocketServer = require('./socket');

const app = express();
const httpServer = http.createServer(app);

app.use(cors({
  origin(origin, callback) {
    const allowedOrigins = [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      process.env.CLIENT_ORIGIN,
    ].filter(Boolean);

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Origin is not allowed by CORS'));
    }
  },
  credentials: true,
}));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API is healthy' });
});
app.use('/api/auth', authRoutes);
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/customer/orders', customerOrderRoutes);
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});
app.use(errorHandler);

async function startServer() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured');
    }

    await connectDatabase();

    const io = createSocketServer(httpServer);
    app.set('io', io);

    const port = Number(process.env.PORT) || 5000;
    httpServer.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
}

startServer();
