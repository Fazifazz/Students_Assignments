import { Router } from "express";
import {
  createOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/roleMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import { createOrderRules, listOrdersRules, orderIdRule, updateStatusRules } from "../validators/orderValidators.js";

const router = Router();

// Every order route requires a logged-in user.
router.use(protect);

router
  .route("/")
  .post(createOrderRules, validateRequest, createOrder)
  .get(adminOnly, listOrdersRules, validateRequest, getAllOrders);

router.get("/my", getMyOrders); // must be declared before "/:id"
router.get("/:id", orderIdRule, validateRequest, getOrderById);
router.put("/:id/status", adminOnly, updateStatusRules, validateRequest, updateOrderStatus);

export default router;
