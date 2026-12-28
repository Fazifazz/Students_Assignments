const Order = require('../models/Order');

async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ customerId: req.user._id })
      .populate('statusHistory.updatedBy', 'name role')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
}

async function getMyOrderById(req, res, next) {
  try {
    const order = await Order.findOne({
      _id: req.params.orderId,
      customerId: req.user._id,
    }).populate('statusHistory.updatedBy', 'name role');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or it does not belong to you',
      });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
}

module.exports = { getMyOrders, getMyOrderById };
