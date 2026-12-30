const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const Contact = require("../models/Contact");
const ApiError = require("../utils/ApiError");

// Matches the storefront's "Only N left" threshold.
const LOW_STOCK_THRESHOLD = 10;

// GET /api/admin/stats
const getStats = async (req, res, next) => {
  try {
    const [statusCounts, revenueAgg, orderCount, productCount, customerCount, lowStock, recentOrders, topProducts] =
      await Promise.all([
        Order.aggregate([
          { $group: { _id: "$status", count: { $sum: 1 } } },
        ]),
        Order.aggregate([
          { $group: { _id: null, revenue: { $sum: "$totalAmount" } } },
        ]),
        Order.countDocuments(),
        Product.countDocuments(),
        User.countDocuments({ role: "user" }),
        Product.countDocuments({ stock: { $lte: LOW_STOCK_THRESHOLD } }),
        Order.find()
          .populate({ path: "userId", select: "name email" })
          .sort({ createdAt: -1 })
          .limit(5),
        Order.aggregate([
          { $unwind: "$items" },
          {
            $group: {
              _id: "$items.name",
              units: { $sum: "$items.quantity" },
              revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
            },
          },
          { $sort: { units: -1 } },
          { $limit: 5 },
        ]),
      ]);

    const ordersByStatus = {
      pending: 0,
      shipped: 0,
      delivered: 0,
    };

    for (const entry of statusCounts) {
      if (entry._id in ordersByStatus) {
        ordersByStatus[entry._id] = entry.count;
      }
    }

    const revenue = revenueAgg[0]?.revenue ?? 0;
    const unitsSold = topProducts.reduce((sum, item) => sum + item.units, 0);

    res.status(200).json({
      success: true,
      stats: {
        revenue,
        orderCount,
        productCount,
        customerCount,
        ordersByStatus,
        averageOrderValue: orderCount ? Math.round(revenue / orderCount) : 0,
        unitsSold,
        lowStock,
        recentOrders,
        topProducts: topProducts.map((item) => ({
          name: item._id,
          units: item.units,
          revenue: item.revenue,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/users
const getCustomers = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;

    const currentPage = Math.max(Number(page) || 1, 1);
    const perPage = Math.min(Math.max(Number(limit) || 1, 50), 50);

    const filter = { role: "user" };

    if (q) {
      const term = String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: term, $options: "i" } },
        { email: { $regex: term, $options: "i" } },
      ];
    }

    const [customers, total] = await Promise.all([
      User.find(filter)
        .select("name email createdAt")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage),
      User.countDocuments(filter),
    ]);

    // Each customer carries their own order count and spend so the dashboard
    // does not need one request per customer.
    const spend = await Order.aggregate([
      {
        $group: {
          _id: "$userId",
          orders: { $sum: 1 },
          spent: { $sum: "$totalAmount" },
        },
      },
    ]);

    const spendByUser = new Map(
      spend.map((entry) => [String(entry._id), entry]),
    );

    res.status(200).json({
      success: true,
      count: customers.length,
      total,
      page: currentPage,
      pages: Math.ceil(total / perPage) || 1,
      customers: customers.map((customer) => {
        const stats = spendByUser.get(String(customer._id));
        return {
          _id: customer._id,
          name: customer.name,
          email: customer.email,
          createdAt: customer.createdAt,
          orders: stats?.orders ?? 0,
          spent: stats?.spent ?? 0,
        };
      }),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/products — the catalogue with its live stock, for the
// admin product table.
const getProductOverview = async (req, res, next) => {
  try {
    const { q, category, page = 1, limit = 20 } = req.query;

    const currentPage = Math.max(Number(page) || 1, 1);
    const perPage = Math.min(Math.max(Number(limit) || 1, 50), 50);

    const filter = {};

    if (q) {
      const term = String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.name = { $regex: term, $options: "i" };
    }

    if (category && category !== "all") {
      filter.category = String(category).toLowerCase();
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort({ position: 1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: currentPage,
      pages: Math.ceil(total / perPage) || 1,
      products,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/messages/:id
const deleteMessage = async (req, res, next) => {
  try {
    const message = await Contact.findByIdAndDelete(req.params.id);

    if (!message) {
      throw ApiError.notFound("Message not found");
    }

    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
      id: message._id,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getStats,
  getCustomers,
  getProductOverview,
  deleteMessage,
};
