const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getMyOrders, getMyOrderById } = require('../controllers/customerOrderController');

const router = express.Router();

router.use(protect, authorize('customer'));

router.get('/', getMyOrders);
router.get('/:orderId', getMyOrderById);

module.exports = router;
