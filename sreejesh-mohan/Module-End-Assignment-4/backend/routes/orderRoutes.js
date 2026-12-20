const express = require('express');
const {
  createOrder,
  getMyOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// Authenticated user routes
router.post('/', protect, createOrder);
router.get('/my', protect, getMyOrders);

// Admin-only route
router.put('/:id/status', protect, adminOnly, updateOrderStatus);

module.exports = router;
