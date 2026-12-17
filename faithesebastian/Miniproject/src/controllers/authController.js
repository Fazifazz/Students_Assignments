const {
  createUser,
  findUserByEmail,
  sanitizeUser,
  verifyPassword,
} = require('../data/userStore');
const { signToken } = require('../middleware/auth');

function register(req, res) {
  const { name, email, password } = req.body || {};

  if (typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters' });
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'A valid email address is required' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }
  if (findUserByEmail(email)) {
    return res.status(409).json({ error: 'Email is already registered' });
  }

  // Always force default 'user' role on public registration
  const user = createUser({ name, email, password, role: 'user' });
  const token = signToken(user);

  return res.status(201).json({
    message: 'User registered successfully',
    token,
    user,
  });
}

function login(req, res) {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = findUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const safeUser = sanitizeUser(user);
  const token = signToken(safeUser);

  return res.status(200).json({
    message: 'Login successful',
    token,
    user: safeUser,
  });
}

module.exports = {
  register,
  login,
};
