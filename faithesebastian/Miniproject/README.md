# Option A — Generate Missing Endpoint (`PATCH /api/users/:id/role`)

This Express API demonstrates the complete **Option A** workflow:
1. Writing a clear prompt to generate a missing controller function (`PATCH /api/users/:id/role`).
2. Reviewing the initial AI output and identifying missing validation & edge-case guards.
3. Adding the missing validation to `src/controllers/userController.js` and `src/routes/userRoutes.js`.
4. Testing the endpoint automatically and in **Postman**.

---

## 1. Prompt Used to Generate the Missing Controller Function

```text
In my Express API (src/controllers/userController.js and src/routes/userRoutes.js),
generate a controller function `updateUserRole` and route for:
  PATCH /api/users/:id/role

Requirements:
- Only authenticated admins (`authenticate`, `authorizeRoles('admin')`) can access this endpoint.
- Accept `{ "role": "<newRole>" }` in `req.body`, where allowed roles are `ALLOWED_ROLES` (`['user', 'moderator', 'admin']`) from `src/data/userStore.js`.
- Return the updated sanitized user (without `passwordHash`) and HTTP 200 on success.
- Return appropriate 4xx JSON error responses when inputs or permissions are invalid.
```

---

## 2. Review of Typical Initial AI Output vs. Missing Validation

A naive first-pass AI implementation typically looks like this:

```js
// Initial draft (missing key validations)
function updateUserRole(req, res) {
  const userId = Number(req.params.id);
  const { role } = req.body;

  if (!role) {
    return res.status(400).json({ error: 'Role is required' });
  }

  const updated = persistUserRole(userId, role);
  if (!updated) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.status(200).json({ user: updated });
}
```

### Gaps Found During Code Review
1. **Invalid `:id` format**: `Number("abc")` produces `NaN` and `Number("-1")` / `Number("1.5")` pass through as numbers instead of returning `400 Bad Request`.
2. **Missing type & enum check on `role`**: `role: 123`, `role: "   "`, or `role: "superadmin"` would overwrite the stored role with invalid data.
3. **No body shape / unexpected field validation**: Sending `req.body` as an array, `null`, or including extra fields like `{ "role": "admin", "email": "..." }` is not rejected.
4. **Admin self-demotion guard missing**: An admin could accidentally change their own role (`PATCH /api/users/1/role` while logged in as user `1`) and lock themselves out.
5. **Last-admin protection missing**: Demoting the last remaining admin could leave the system with zero admins.

### Validations Added in `src/controllers/userController.js`
- `parsePositiveIntId(req.params.id)` checks `/^\d+$/` and `Number.isSafeInteger(parsed) && parsed > 0` → `400`.
- Plain-object check on `req.body` and rejection of any key other than `role` → `400`.
- Non-empty string check + case-normalized `ALLOWED_ROLES.includes(normalizedRole)` → `400`.
- `findUserById(targetUserId)` existence check → `404`.
- Self-role-change prevention (`req.user.id === targetUser.id`) → `400`.
- Last-admin demotion guard (`countAdmins() <= 1`) → `409`.
- Route protected by `authenticate` (`401`) and `authorizeRoles('admin')` (`403`).

---

## 3. Running Locally

```bash
npm install
npm start
```

Server listens on `http://localhost:3000`.

### Seeded Accounts
| ID | Name | Email | Password | Role |
|---|---|---|---|---|
| 1 | Alice Admin | `admin@example.com` | `Admin@123` | `admin` |
| 2 | Bob User | `bob@example.com` | `User@123` | `user` |
| 3 | Cara Moderator | `cara@example.com` | `Mod@123` | `moderator` |

---

## 4. Testing in Postman

1. Start the server with `npm start`.
2. Open **Postman** → **Import** → select `postman/Miniproject_Role_API.postman_collection.json`.
3. Run the requests in order:
   - **1. Login as Admin** (`POST /api/auth/login`) — automatically saves `adminToken`.
   - **2. Login as Standard User** (`POST /api/auth/login`) — automatically saves `userToken`.
   - **4. Update User Role - Valid (200)** (`PATCH /api/users/2/role` with `{ "role": "moderator" }`).
   - **5–9**: Test `403 Forbidden` (non-admin), `400 Bad Request` (invalid role, invalid ID, self-demotion), and `404 Not Found` (unknown user).
