const express = require('express');
const {
  getUsers,
  getUserById,
  updateUserRole,
} = require('../controllers/userController');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// All /api/users routes require authentication and admin role
router.use(authenticate, authorizeRoles('admin'));

router.get('/', getUsers);
router.get('/:id', getUserById);
router.patch('/:id/role', updateUserRole);

module.exports = router;
