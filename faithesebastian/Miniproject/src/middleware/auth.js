const jwt = require('jsonwebtoken');
const { findUserById } = require('../data/userStore');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-in-production';

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    JWT_SECRET,
    { expiresIn: '2h' }
  );
}

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication token is required' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const currentUser = findUserById(Number(payload.sub));
    if (!currentUser) {
      return res.status(401).json({ error: 'User no longer exists' });
    }
    req.user = {
      id: currentUser.id,
      email: currentUser.email,
      role: currentUser.role,
    };
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Forbidden: insufficient permissions',
      });
    }
    return next();
  };
}

module.exports = {
  JWT_SECRET,
  signToken,
  authenticate,
  authorizeRoles,
};
