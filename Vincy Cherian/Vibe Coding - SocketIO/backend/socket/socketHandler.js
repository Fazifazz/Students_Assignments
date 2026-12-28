const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Order = require('../models/Order');

async function authenticateSocket(socket, next) {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return next(new Error('Authentication required'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return next(new Error('User no longer exists'));
    }

    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Invalid or expired authentication token'));
  }
}

function initializeSocket(io) {
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    if (socket.user.role === 'customer') {
      socket.join(`user:${socket.user._id}`);
    }

    socket.on('join_order_room', async ({ orderId } = {}, callback) => {
      try {
        if (!orderId) {
          throw new Error('Order ID is required');
        }

        if (socket.user.role === 'customer') {
          const order = await Order.findOne({
            _id: orderId,
            customerId: socket.user._id,
          }).select('_id');

          if (!order) {
            throw new Error('Order not found or access denied');
          }

          socket.join(`order:${orderId}`);
        } else if (socket.user.role === 'admin') {
          const order = await Order.findById(orderId).select('_id');
          if (!order) {
            throw new Error('Order not found');
          }
          socket.join(`order:${orderId}`);
        }

        callback?.({ success: true });
      } catch (error) {
        callback?.({ success: false, message: error.message });
      }
    });

    socket.on('disconnect', () => {});
  });
}

module.exports = initializeSocket;
