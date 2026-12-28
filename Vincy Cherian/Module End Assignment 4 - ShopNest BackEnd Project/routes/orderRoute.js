

const express = require('express')
const router = express.Router();

const { protect, authorize } = require('../middleware/auth')
const { getOrders, createOrder, updOrderStatus } = require("../controllers/orderController")


router.get('/my', protect, authorize('user'), getOrders)
router.post('/', protect, authorize('user','admin'), createOrder )
router.put('/:id/status', protect, authorize('admin'), updOrderStatus )


module.exports = router

