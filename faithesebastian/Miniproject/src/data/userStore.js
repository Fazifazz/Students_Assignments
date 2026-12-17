const crypto = require('crypto');

const ALLOWED_ROLES = Object.freeze(['user', 'moderator', 'admin']);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash).split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function createInitialUsers() {
  return [
    {
      id: 1,
      name: 'Alice Admin',
      email: 'admin@example.com',
      passwordHash: hashPassword('Admin@123'),
      role: 'admin',
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 2,
      name: 'Bob User',
      email: 'bob@example.com',
      passwordHash: hashPassword('User@123'),
      role: 'user',
      createdAt: '2026-01-02T00:00:00.000Z',
    },
    {
      id: 3,
      name: 'Cara Moderator',
      email: 'cara@example.com',
      passwordHash: hashPassword('Mod@123'),
      role: 'moderator',
      createdAt: '2026-01-03T00:00:00.000Z',
    },
  ];
}

let users = createInitialUsers();
let nextId = 4;

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

function resetUsers() {
  users = createInitialUsers();
  nextId = 4;
}

function listUsers() {
  return users.map(sanitizeUser);
}

function findUserById(id) {
  return users.find((u) => u.id === id) || null;
}

function findUserByEmail(email) {
  if (typeof email !== 'string' || email.trim() === '') {
    return null;
  }
  const normalized = email.trim().toLowerCase();
  return users.find((u) => u.email.toLowerCase() === normalized) || null;
}

function createUser({ name, email, password, role = 'user' }) {
  if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    throw new TypeError('name, email, and password must be strings');
  }
  const user = {
    id: nextId++,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: hashPassword(password),
    role,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  return sanitizeUser(user);
}

function updateUserRole(id, newRole) {
  const user = findUserById(id);
  if (!user) return null;
  user.role = newRole;
  user.updatedAt = new Date().toISOString();
  return sanitizeUser(user);
}

function countAdmins() {
  return users.filter((u) => u.role === 'admin').length;
}

module.exports = {
  ALLOWED_ROLES,
  verifyPassword,
  sanitizeUser,
  resetUsers,
  listUsers,
  findUserById,
  findUserByEmail,
  createUser,
  updateUserRole,
  countAdmins,
};
