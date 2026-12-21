const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const ApiError = require("../utils/ApiError");

const createOrder = async (req, res, next) => {
  const { items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    throw ApiError.badRequest("An order must contain at least one item");
  }

  const resolvedItems = [];

  for (const item of items) {
    const quantity = Number(item.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw ApiError.badRequest(
        `Quantity for "${item.name ?? "item"}" must be a whole number of at least 1`,
      );
    }

    // A `productId` names the catalogue item, so the catalogue decides the
    // name and the price — the client cannot set either.
    if (item.productId) {
      const product = await Product.findById(item.productId);

      if (!product) {
        throw ApiError.notFound(`Product not found: ${item.productId}`);
      }

      if (product.stock < quantity) {
        throw ApiError.badRequest(
          `Only ${product.stock} of "${product.name}" left in stock`,
        );
      }

      resolvedItems.push({
        name: product.name,
        quantity,
        price: product.price,
        product: product._id,
      });
    } else {
      const name = String(item.name ?? "").trim();
      const price = Number(item.price);

      if (!name) {
        throw ApiError.badRequest("Every item needs a name");
      }

      if (Number.isNaN(price) || price < 0) {
        throw ApiError.badRequest(
          `Price for "${name}" must be a positive number`,
        );
      }

      resolvedItems.push({ name, quantity, price, product: null });
    }
  }

  const totalAmount = resolvedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const order = await Order.create({
    userId: req.user._id,
    items: resolvedItems,
    totalAmount,
    status: "pending",
  });

  // Decrement stock only when enough is left, so two concurrent orders
  // cannot oversell the same product.
  const stockUpdates = await Promise.all(
    resolvedItems
      .filter((item) => item.product)
      .map((item) =>
        Product.findOneAndUpdate(
          { _id: item.product, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { returnDocument: "after" },
        ),
      ),
  );

  const outOfStock = stockUpdates.findIndex((product) => !product);
  if (outOfStock !== -1) {
    // Restore only the items that were actually decremented — the failed one
    // was never touched — so the stock count stays correct.
    const productItems = resolvedItems.filter((item) => item.product);
    await Promise.all(
      productItems
        .filter((_, index) => stockUpdates[index])
        .map((item) =>
          Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
          ),
        ),
    );
    await Order.deleteOne({ _id: order._id });

    throw ApiError.badRequest(
      `Not enough stock for "${productItems[outOfStock].name}"`,
    );
  }

  const populated = await order.populate({
    path: "userId",
    select: "name email",
  });

  res.status(201).json({
    success: true,
    message: "Order placed successfully",
    order: populated,
  });
};

// GET /api/orders/my (authenticated)
const getMyOrders = async (req, res, next) => {
  const orders = await Order.find({ userId: req.user._id })
    .populate({
      path: "userId",
      select: "name email",
    })
    .sort({ createdAt: -1 });
  res.json({
    success: true,
    count: orders.length,
    orders,
  });
};

// GET /api/orders (admin only) — every order, filterable and searchable.
const getAllOrders = async (req, res, next) => {
  const { status, q, page = 1, limit = 20 } = req.query;

  const currentPage = Math.max(Number(page) || 1, 1);
  const perPage = Math.min(Math.max(Number(limit) || 1, 50), 50);

  const match = {};

  if (status && status !== "all") {
    if (!Order.ORDER_STATUSES.includes(status)) {
      throw ApiError.badRequest(
        `Status must be one of: ${Order.ORDER_STATUSES.join(", ")}`,
      );
    }

    match.status = status;
  }

  // The customer name and email live on the user document, so the order list
  // joins the users collection instead of matching on the raw reference.
  const term = q ? String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : "";

  const pipeline = [
    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "customer",
      },
    },
    // The join produces an array; unwinding keeps one customer per order.
    { $unwind: { path: "$customer", preserveNullAndEmptyArrays: true } },
    ...(term
      ? [
          {
            $match: {
              $or: [
                { "customer.name": { $regex: term, $options: "i" } },
                { "customer.email": { $regex: term, $options: "i" } },
                { "items.name": { $regex: term, $options: "i" } },
              ],
            },
          },
        ]
      : []),
    { $match: match },
    { $sort: { createdAt: -1 } },
    {
      $facet: {
        total: [{ $count: "value" }],
        orders: [
          { $skip: (currentPage - 1) * perPage },
          { $limit: perPage },
          {
            $project: {
              items: 1,
              totalAmount: 1,
              status: 1,
              createdAt: 1,
              updatedAt: 1,
              userId: {
                _id: "$customer._id",
                name: "$customer.name",
                email: "$customer.email",
              },
            },
          },
        ],
      },
    },
  ];

  const [result] = await Order.aggregate(pipeline);

  const orders = result?.orders ?? [];
  const total = result?.total?.[0]?.value ?? 0;

  res.json({
    success: true,
    count: orders.length,
    total,
    page: currentPage,
    pages: Math.ceil(total / perPage) || 1,
    orders,
  });
};

// UPDATE STATUS ADMIN-ONLY
const updateOrderStatus = async (req, res, next) => {
  const { status } = req.body;
  if (!Order.ORDER_STATUSES.includes(status)) {
    throw ApiError.badRequest(
      `Status must be one of: ${Order.ORDER_STATUSES.join(", ")}`,
    );
  }
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw ApiError.notFound("order not found");
  }
  order.status = status;
  await order.save();

  const populated = await order.populate({
    path: "userId",
    select: "name email",
  });

  res.json({
    success: true,
    message: "Order status updated successfully",
    order: populated,
  });
};

module.exports = { createOrder, getMyOrders, getAllOrders, updateOrderStatus };
