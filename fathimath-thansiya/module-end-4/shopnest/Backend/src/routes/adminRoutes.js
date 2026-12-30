const express = require("express");
const { protect, adminOnly } = require("../middlewares/auth");
const {
  getStats,
  getCustomers,
  getProductOverview,
  deleteMessage,
} = require("../controllers/adminController");

const router = express.Router();

// Every route in this file is admin-only.
router.get("/stats", protect, adminOnly, getStats);
router.get("/users", protect, adminOnly, getCustomers);
router.get("/products", protect, adminOnly, getProductOverview);
router.delete("/messages/:id", protect, adminOnly, deleteMessage);

module.exports = router;
