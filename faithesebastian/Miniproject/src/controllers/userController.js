const {
  listUsers,
  sanitizeUser,
  updateUserRole: persistUserRole,
} = require('../data/userStore');
const {
  resolveUserByParamId,
  validateRoleUpdateBody,
  checkRoleChangePolicy,
} = require('../utils/userValidation');

function getUsers(req, res) {
  return res.status(200).json({
    users: listUsers(),
  });
}

function getUserById(req, res) {
  const { user, status, error } = resolveUserByParamId(req.params.id);
  if (error) {
    return res.status(status).json({ error });
  }

  return res.status(200).json({
    user: sanitizeUser(user),
  });
}

/**
 * PATCH /api/users/:id/role
 * Admin-only endpoint to update a target user's role.
 */
function updateUserRole(req, res) {
  const { user: targetUser, status, error: userError } = resolveUserByParamId(req.params.id);
  if (userError) {
    return res.status(status).json({ error: userError });
  }

  const bodyResult = validateRoleUpdateBody(req.body);
  if (bodyResult.error) {
    return res.status(bodyResult.status).json({ error: bodyResult.error });
  }

  const normalizedRole = bodyResult.role;
  const policyError = checkRoleChangePolicy(req.user, targetUser, normalizedRole);
  if (policyError) {
    return res.status(policyError.status).json({ error: policyError.error });
  }

  if (targetUser.role === normalizedRole) {
    return res.status(200).json({
      message: `User already has role "${normalizedRole}"`,
      user: sanitizeUser(targetUser),
    });
  }

  const previousRole = targetUser.role;
  const updatedUser = persistUserRole(targetUser.id, normalizedRole);

  return res.status(200).json({
    message: `User role updated from "${previousRole}" to "${normalizedRole}"`,
    user: updatedUser,
  });
}

module.exports = {
  getUsers,
  getUserById,
  updateUserRole,
};
