const Order = require('../models/Order');
const Product = require('../models/Product');

const ALLOWED_STATUSES = ['pending', 'shipped', 'delivered'];

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private (authenticated user)
const createOrder = async (req, res, next) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must include at least one item',
      });
    }

    // Look up each product in MongoDB so totals always use authoritative DB prices
    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: 'Each order item must have an integer quantity of at least 1',
        });
      }

      let product = null;
      if (item.productId) {
        product = await Product.findById(item.productId);
      } else if (item.name) {
        product = await Product.findOne({ name: item.name });
      }

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.productId || item.name || 'unknown'}`,
        });
      }

      verifiedItems.push({
        productId: product._id,
        name: product.name,
        quantity,
        price: product.price,
      });
      totalAmount += product.price * quantity;
    }

    const order = await Order.create({
      userId: req.user._id,
      items: verifiedItems,
      totalAmount,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's orders (populated)
// @route   GET /api/orders/my
// @access  Private (authenticated user)
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id })
      .populate('userId', 'name email role')
      .populate('items.productId', 'name category price imageUrl')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an order's status
// @route   PUT /api/orders/:id/status
// @access  Private / Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('userId', 'name email role');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, getMyOrders, updateOrderStatus };
