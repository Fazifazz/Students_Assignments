# Option B — Debug a Real Error (`POST /api/auth/register`)

This document records the **Option B** debugging exercise performed on this API:
1. Intentionally breaking a route by removing required-field validation.
2. Triggering the real runtime crash and capturing the error output.
3. Pasting the error + code for diagnosis.
4. Applying the fix and verifying with automated tests.

---

## 1. Intentional Break

In `src/controllers/authController.js`, the required `email` validation check in `register` was removed:

```js
function register(req, res) {
  const { name, email, password } = req.body || {};

  if (typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters' });
  }
  // (Removed email validation here!)
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }
  if (findUserByEmail(email)) {
    return res.status(409).json({ error: 'Email is already registered' });
  }

  const user = createUser({ name, email, password, role: 'user' });
```

---

## 2. Triggered Error Output

Sending `POST /api/auth/register` with `{ "name": "Test User", "password": "Password123" }` (omitting `email`) produced:

```text
STATUS: 500
CONTENT-TYPE: text/html; charset=utf-8

TypeError: Cannot read properties of undefined (reading 'trim')
    at createUser (D:\Entri\Students_Assignments\faithesebastian\Miniproject\src\data\userStore.js:80:18)
    at register (D:\Entri\Students_Assignments\faithesebastian\Miniproject\src\controllers\authController.js:23:16)
```

---

## 3. Prompt & Diagnosis

**Prompt used with error + code:**
> `POST /api/auth/register` threw `TypeError: Cannot read properties of undefined (reading 'trim')` at `createUser (src/data/userStore.js:80:18)` called from `register (src/controllers/authController.js:23:16)` and returned an HTML `500` response. Diagnose why this happened and fix both the validation gap and error handling.

**Root Causes Diagnosed:**
1. **Controller missing required-field check (`src/controllers/authController.js`)**: `register` did not verify that `email` was present and a valid email string before passing it onward.
2. **Store coercion & unguarded assumption (`src/data/userStore.js`)**: `findUserByEmail(undefined)` coerced `undefined` to `'undefined'` via `String(email)` and returned `null`, allowing execution to reach `createUser`, which then crashed calling `email.trim().toLowerCase()`.
3. **Missing JSON fallback error handler (`src/app.js`)**: Express's default error handler returned `500 text/html` containing a full stack trace instead of a structured JSON error.

---

## 4. Applied Fixes & Verification

- **`src/controllers/authController.js`**: Restored `email` type and format validation returning `400 Bad Request` (`{ "error": "A valid email address is required" }`).
- **`src/data/userStore.js`**: Added string type guards to `findUserByEmail` and `createUser`.
- **`src/app.js`**: Added a JSON `500` fallback error middleware (`{ "error": "Internal server error" }`).
- **Tests (`tests/authRegister.test.js` & `tests/roleEndpoint.test.js`)**: Re-ran the exact failing payload (now returns `400` JSON) and verified the full `npm test` suite passes.
