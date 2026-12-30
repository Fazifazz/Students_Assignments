import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getProductById,
  getProducts,
  updateProduct,
} from "../controllers/productController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/roleMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import {
  createProductRules,
  listProductsRules,
  productIdRule,
  updateProductRules,
} from "../validators/productValidators.js";

const router = Router();

// Auth runs before validation, so a missing token (401) or a non-admin (403)
// is reported before any problem with the request body (400).
router
  .route("/")
  .get(listProductsRules, validateRequest, getProducts)
  .post(protect, adminOnly, createProductRules, validateRequest, createProduct);

router
  .route("/:id")
  .get(productIdRule, validateRequest, getProductById)
  .put(protect, adminOnly, updateProductRules, validateRequest, updateProduct)
  .delete(protect, adminOnly, productIdRule, validateRequest, deleteProduct);

export default router;
