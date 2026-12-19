import { Router } from "express";
import { getMe, login, register } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimitMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import { loginRules, registerRules } from "../validators/authValidators.js";

const router = Router();

router.post("/register", authLimiter, registerRules, validateRequest, register);
router.post("/login", authLimiter, loginRules, validateRequest, login);
router.get("/me", protect, getMe);

export default router;
