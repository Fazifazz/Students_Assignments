const { ALLOWED_ROLES, countAdmins, findUserById } = require('../data/userStore');

/**
 * Parse a route parameter as a positive safe integer ID.
 * Returns null if the raw value is not a positive integer string.
 */
function parsePositiveIntId(rawId) {
  if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
    return null;
  }
  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

/**
 * Resolve a user from a route :id parameter, returning either { user }
 * or { status, error } for invalid IDs (400) or missing users (404).
 */
function resolveUserByParamId(rawId) {
  const userId = parsePositiveIntId(rawId);
  if (!userId) {
    return { status: 400, error: 'Invalid user ID: must be a positive integer' };
  }

  const user = findUserById(userId);
  if (!user) {
    return { status: 404, error: 'User not found' };
  }

  return { user };
}

/**
 * Validate the request body for PATCH /api/users/:id/role.
 * Returns { role } on success or { status, error } on invalid input.
 */
function validateRoleUpdateBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      status: 400,
      error: 'Request body must be a JSON object containing { "role": "<role>" }',
    };
  }

  const unexpectedKeys = Object.keys(body).filter((key) => key !== 'role');
  if (unexpectedKeys.length > 0) {
    return {
      status: 400,
      error: `Unexpected field(s): ${unexpectedKeys.join(', ')}. Only "role" is allowed.`,
    };
  }

  const { role } = body;
  if (typeof role !== 'string' || role.trim() === '') {
    return {
      status: 400,
      error: 'Role is required and must be a non-empty string',
    };
  }

  const normalizedRole = role.trim().toLowerCase();
  if (!ALLOWED_ROLES.includes(normalizedRole)) {
    return {
      status: 400,
      error: `Invalid role "${role}". Allowed roles: ${ALLOWED_ROLES.join(', ')}`,
    };
  }

  return { role: normalizedRole };
}

/**
 * Enforce role-change authorization policies (no self-change, no demoting last admin).
 * Returns null if allowed, or { status, error } if blocked.
 */
function checkRoleChangePolicy(actorUser, targetUser, nextRole) {
  if (actorUser && actorUser.id === targetUser.id) {
    return { status: 400, error: 'Admins cannot change their own role' };
  }

  if (targetUser.role === 'admin' && nextRole !== 'admin' && countAdmins() <= 1) {
    return { status: 409, error: 'Cannot demote the last remaining admin' };
  }

  return null;
}

module.exports = {
  parsePositiveIntId,
  resolveUserByParamId,
  validateRoleUpdateBody,
  checkRoleChangePolicy,
};
