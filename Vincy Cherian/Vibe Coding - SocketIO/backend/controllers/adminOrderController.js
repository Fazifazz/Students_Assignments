const Order = require('../models/Order');
const User = require('../models/User');

async function getAllOrders(req, res, next) {
  try {
    const orders = await Order.find()
      .populate('customerId', 'name email')
      .populate('statusHistory.updatedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
}

async function getOrderById(req, res, next) {
  try {
    const order = await Order.findById(req.params.orderId)
      .populate('customerId', 'name email')
      .populate('statusHistory.updatedBy', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
}

async function createOrder(req, res, next) {
  try {
    const { customerId, customerEmail, products, totalAmount } = req.body;

    let customer = null;
    if (customerId) {
      customer = await User.findOne({ _id: customerId, role: 'customer' });
    } else if (customerEmail) {
      customer = await User.findOne({ email: customerEmail.toLowerCase(), role: 'customer' });
    }

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one product is required' });
    }

    const normalizedProducts = products.map((product) => ({
      name: product.name,
      quantity: Number(product.quantity),
      price: Number(product.price),
    }));

    const calculatedTotal = normalizedProducts.reduce(
      (sum, product) => sum + product.quantity * product.price,
      0
    );

    const order = await Order.create({
      customerId: customer._id,
      products: normalizedProducts,
      totalAmount: totalAmount !== undefined ? Number(totalAmount) : calculatedTotal,
      currentStatus: 'Order Placed',
      statusHistory: [{
        status: 'Order Placed',
        updatedAt: new Date(),
        updatedBy: req.user._id,
      }],
    });

    await order.populate('customerId', 'name email');
    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    const allowedStatuses = Order.ORDER_STATUSES;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed statuses: ${allowedStatuses.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.currentStatus === status) {
      return res.status(400).json({ success: false, message: 'Order already has this status' });
    }

    const updatedAt = new Date();
    order.currentStatus = status;
    order.statusHistory.push({
      status,
      updatedAt,
      updatedBy: req.user._id,
    });

    await order.save();
    await order.populate('customerId', 'name email');

    const io = req.app.get('io');
    const update = {
      orderId: order._id,
      status,
      updatedAt,
    };

    io?.to(`user:${order.customerId._id}`).emit('order_status_updated', update);
    io?.to(`order:${order._id}`).emit('order_status_updated', update);

    res.json({
      success: true,
      message: 'Order status updated',
      order,
      update,
    });
  } catch (error) {
    next(error);
  }
}

async function getOrderStats(req, res, next) {
  try {
    const [totalOrders, pendingOrders, shippedOrders, deliveredOrders] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({
        currentStatus: { $nin: ['Delivered', 'Cancelled', 'Out for Delivery', 'Shipped'] },
      }),
      Order.countDocuments({ currentStatus: 'Shipped' }),
      Order.countDocuments({ currentStatus: 'Delivered' }),
    ]);

    res.json({
      success: true,
      stats: { totalOrders, pendingOrders, shippedOrders, deliveredOrders },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  getOrderStats,
};
