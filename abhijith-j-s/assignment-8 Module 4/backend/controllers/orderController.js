import { MAX_QUANTITY, ROLES } from "../config/constants.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";
import { calculateOrderTotals } from "../utils/pricing.js";

const POPULATE_USER = { path: "userId", select: "name email" };

/**
 * POST /api/orders  (authenticated)
 * Body: { items: [{ productId, quantity }] }
 *
 * The client only chooses products and quantities. Names and prices are read
 * from the database and the total is calculated here — any price or
 * totalAmount sent by the client is ignored.
 */
export async function createOrder(req, res) {
  // Merge repeated lines for the same product.
  const quantities = new Map();
  for (const { productId, quantity } of req.body.items) {
    const id = String(productId).toLowerCase();
    quantities.set(id, (quantities.get(id) || 0) + quantity);
  }

  const overLimit = [...quantities].filter(([, quantity]) => quantity > MAX_QUANTITY);
  if (overLimit.length > 0) {
    throw new ApiError(
      400,
      "Validation failed",
      overLimit.map(([id]) => ({ field: "items", message: `Quantity for product ${id} cannot exceed ${MAX_QUANTITY}` }))
    );
  }

  const ids = [...quantities.keys()];
  const products = await Product.find({ _id: { $in: ids } });
  const productsById = new Map(products.map((p) => [p._id.toString(), p]));

  const missing = ids.filter((id) => !productsById.has(id));
  if (missing.length > 0) {
    throw new ApiError(
      400,
      "Some products in your order are no longer available",
      missing.map((id) => ({ field: "items", message: `Product ${id} was not found` }))
    );
  }

  const items = ids.map((id) => {
    const product = productsById.get(id);
    return {
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity: quantities.get(id),
      imageUrl: product.imageUrl,
    };
  });

  const order = await Order.create({
    userId: req.user._id,
    items,
    ...calculateOrderTotals(items),
  });
  await order.populate(POPULATE_USER);

  res.status(201).json({ success: true, message: "Order placed successfully", order });
}

/** GET /api/orders/my  (authenticated) — only the logged-in user's orders, newest first. */
export async function getMyOrders(req, res) {
  const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 }).populate(POPULATE_USER);
  res.json({ success: true, count: orders.length, orders });
}

/** GET /api/orders/:id  (authenticated) — the order's owner or an admin. */
export async function getOrderById(req, res) {
  const order = await Order.findById(req.params.id).populate(POPULATE_USER);
  if (!order) throw new ApiError(404, "Order not found");

  const ownerId = order.userId?._id ?? order.userId;
  const isOwner = ownerId?.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== ROLES.ADMIN) {
    throw new ApiError(403, "Forbidden: you can only view your own orders");
  }

  res.json({ success: true, order });
}

/** GET /api/orders  (admin) — every order, optional ?status=pending|shipped|delivered */
export async function getAllOrders(req, res) {
  const filter = {};
  if (req.query.status) filter.status = req.query.status.trim().toLowerCase();

  const orders = await Order.find(filter).sort({ createdAt: -1 }).populate(POPULATE_USER);
  res.json({ success: true, count: orders.length, orders });
}

/** PUT /api/orders/:id/status  (admin) — Body: { status: "pending" | "shipped" | "delivered" } */
export async function updateOrderStatus(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found");

  order.status = req.body.status;
  await order.save();
  await order.populate(POPULATE_USER);

  res.json({ success: true, message: `Order status updated to ${order.status}`, order });
}
