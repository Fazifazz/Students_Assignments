const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  getOrderStats,
} = require('../controllers/adminOrderController');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getOrderStats);
router.route('/')
  .get(getAllOrders)
  .post(createOrder);
router.get('/:orderId', getOrderById);
router.patch('/:orderId/status', updateOrderStatus);

module.exports = router;
