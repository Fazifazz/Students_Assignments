# ShopNest API — Backend

REST API for the ShopNest e-commerce store: products, JWT authentication with roles, and orders.
Built with **Node.js, Express 5, MongoDB Atlas, Mongoose 9, JWT, bcryptjs and express-validator** (ES modules).

## Quick start

```bash
cd backend
npm install
cp .env.example .env      # then fill in MONGO_URI, JWT_SECRET, ADMIN_PASSWORD
npm run seed              # loads the 12 ShopNest products + creates the admin account
npm run dev               # http://localhost:5000 (nodemon)
```

Requires Node 20+. The server connects to MongoDB **before** it starts listening; if the connection fails it prints the reason and exits.

### Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start with nodemon (auto-restart) |
| `npm start` | Start for production (used by Render/Railway) |
| `npm run seed` | Insert the catalogue if the products collection is empty, and create/promote the admin from `ADMIN_*` vars |
| `npm run seed:reset` | Delete **all** products, then re-insert the catalogue |

## Environment variables

| Variable | Required | Example / default | Notes |
|---|---|---|---|
| `MONGO_URI` | ✅ | `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/shopnest?retryWrites=true&w=majority` | Atlas → Connect → Drivers. Put the database name (`shopnest`) before `?`. |
| `JWT_SECRET` | ✅ | 64+ random characters | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Must be ≥ 32 chars in production. |
| `JWT_EXPIRES_IN` | | `7d` | Any [`ms`](https://github.com/vercel/ms) duration. |
| `PORT` | | `5000` | Render/Railway set this automatically. |
| `CLIENT_URL` | | `http://localhost:5173` | **Comma-separated** list of allowed frontend origins, e.g. `https://shopnest-yourname.netlify.app,http://localhost:5173`. No trailing slash. |
| `NODE_ENV` | | `development` | Use `production` when deployed (hides stack traces, enables proxy trust). |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | for seeding | | Used only by `npm run seed`. |
| `AUTH_RATE_LIMIT_MAX` | | `50` | Failed login/register attempts per IP per 15 min. |
| `TRUST_PROXY` | | `1` in production | Proxy hops in front of the app. |

`.env` is git-ignored. Never commit real credentials.

## Project structure

```
backend/
├── config/
│   ├── db.js              # Mongoose connection + connection events
│   ├── env.js             # loads .env, validates required variables
│   └── constants.js       # categories, roles, order statuses, tax/shipping rules
├── controllers/           # request handlers (business logic)
│   ├── authController.js
│   ├── productController.js
│   └── orderController.js
├── middleware/
│   ├── authMiddleware.js      # protect: verifies Bearer JWT, sets req.user
│   ├── roleMiddleware.js      # authorize(...roles) / adminOnly -> 403
│   ├── errorMiddleware.js     # notFound + global JSON error handler
│   ├── validateRequest.js     # turns express-validator results into 400s
│   └── rateLimitMiddleware.js # limits failed auth attempts
├── models/                # Mongoose schemas: User, Product, Order
├── routes/                # authRoutes, productRoutes, orderRoutes
├── validators/            # express-validator rule sets per resource
├── utils/                 # ApiError, generateToken, pricing
├── seed/                  # seed.js + products.json (original catalogue)
├── postman/               # Postman collection + Local/Production environments
├── app.js                 # Express app (middleware, routes, errors)
├── server.js              # connects to MongoDB, then starts listening
├── .env.example
└── package.json
```

## API reference

Base URL: `http://localhost:5000` locally, or your Render/Railway URL.
Protected routes need the header `Authorization: Bearer <token>`.

### Health

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/` | Public | API info and endpoint list |
| GET | `/api/health` | Public | `200` when MongoDB is connected, `503` otherwise |

### Auth

| Method | Path | Access | Body | Success |
|---|---|---|---|---|
| POST | `/api/auth/register` | Public | `{ name, email, password }` | `201 { token, user }` |
| POST | `/api/auth/login` | Public | `{ email, password }` | `200 { token, user }` |
| GET | `/api/auth/me` | Logged in | – | `200 { user }` |

- Passwords: 8–64 characters with at least one letter and one number; hashed with bcrypt (10 rounds) in a Mongoose `pre("save")` hook and never returned.
- **Registration always creates `role: "user"`.** A `role` field in the body is ignored. Admins are created only by `npm run seed`.
- Login uses `bcrypt.compare()` and returns the same message for an unknown email or a wrong password.

### Products

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/products` | Public | All products. Optional `?category=Electronics` (case-insensitive) and `?maxPrice=100` (`price <= maxPrice`) |
| GET | `/api/products/:id` | Public | One product, `404` if not found, `400` if the id is not a valid ObjectId |
| POST | `/api/products` | Admin | Create |
| PUT | `/api/products/:id` | Admin | Partial update (send only the fields to change) |
| DELETE | `/api/products/:id` | Admin | Delete |

Product fields: `name` (required), `category` (required: Electronics, Clothing, Footwear or Books), `price` (required, ≥ 0), `originalPrice` (≥ price, defaults to price), `rating` (0–5), `imageUrl` (required, http/https), `description`, `badge`, plus `createdAt`/`updatedAt`.

Responses include both `_id` and `id`; the React app uses `id`.

```json
GET /api/products?category=Footwear&maxPrice=120
{
  "success": true,
  "count": 1,
  "filters": { "category": "Footwear", "maxPrice": 120 },
  "products": [
    { "_id": "6763...", "id": "6763...", "name": "Cloud Walk Sneakers", "category": "Footwear",
      "price": 98, "originalPrice": 130, "rating": 4.6, "imageUrl": "https://...",
      "description": "...", "badge": "Best Seller", "createdAt": "...", "updatedAt": "..." }
  ]
}
```

### Orders

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/api/orders` | Logged in | Place an order for the current user |
| GET | `/api/orders/my` | Logged in | The current user's orders (newest first), `userId` populated with name + email |
| GET | `/api/orders/:id` | Owner or admin | One order (`403` for other users) |
| GET | `/api/orders` | Admin | All orders, optional `?status=` |
| PUT | `/api/orders/:id/status` | Admin | `{ "status": "pending" \| "shipped" \| "delivered" }` |

Create-order body — only product ids and quantities are read:

```json
{ "items": [ { "productId": "6763...", "quantity": 2 }, { "productId": "6763...", "quantity": 1 } ] }
```

The server never trusts prices or totals from the client:

1. Looks up every product in MongoDB (unknown ids → `400`).
2. Copies the **current name and price** into the order (a snapshot, so later price changes don't alter old orders).
3. Calculates `subtotal`, `tax` (8%), `shipping` ($9.99, free from $100) and `totalAmount` in whole cents — the same rules the cart page shows.
4. Merges repeated lines for the same product; quantity must be a whole number 1–99.

Order document: `userId` (ref User), `items[] { productId, name, quantity, price, imageUrl }`, `subtotal`, `tax`, `shipping`, `totalAmount`, `status` (`pending` → `shipped` → `delivered`), timestamps.

## Error handling

Every error goes through `middleware/errorMiddleware.js` and comes back as JSON:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [ { "field": "email", "message": "Please provide a valid email address" } ]
}
```

| Situation | Status |
|---|---|
| express-validator / Mongoose validation failure | 400 |
| Invalid MongoDB ObjectId (`CastError`) | 400 |
| Malformed JSON body | 400 |
| Missing, invalid or expired JWT | 401 |
| Logged in but not allowed (non-admin, someone else's order) | 403 |
| Resource or route not found | 404 |
| Duplicate email (`E11000`) | 409 |
| Body larger than 10 KB | 413 |
| Too many failed auth attempts | 429 |
| Database unreachable | 503 |
| Anything unexpected | 500 (generic message; stack trace only outside production) |

## Security notes

- Passwords hashed with bcrypt, excluded from queries (`select: false`) and JSON output.
- JWT verified with an explicit algorithm (HS256); the user is re-loaded on every request, so deleted users and role changes take effect immediately.
- CORS allows only the origins in `CLIENT_URL` (plus tools without an `Origin` header, such as Postman).
- `helmet` security headers, 10 KB JSON body limit, rate limit on failed sign-ins.
- Only whitelisted product fields are written (no mass assignment of `_id`, timestamps, etc.).
- Query filters use `strictQuery`, and all inputs are type-checked before reaching MongoDB.

## Testing with Postman

Import from `postman/`:

- `ShopNest.postman_collection.json` — 47 requests in 5 folders (Health, Auth, Products, Orders, Error handling), each with tests.
- `ShopNest-Local.postman_environment.json` / `ShopNest-Production.postman_environment.json` — set `baseUrl`, `adminEmail` and `adminPassword`.

Run the collection top to bottom with the **Collection Runner**. It registers a fresh user each run, saves tokens and ids automatically, and checks the status code and response body of every request, including 401/403/404/400 cases.

Command line alternative:

```bash
npx newman run postman/ShopNest.postman_collection.json \
  -e postman/ShopNest-Local.postman_environment.json \
  --env-var adminPassword=YOUR_ADMIN_PASSWORD
```

## Deployment

See the root `README.md` for the full MongoDB Atlas → Render → Netlify walkthrough. Short version for Render:

- **Root directory:** `backend` · **Build:** `npm ci` · **Start:** `npm start` · **Health check path:** `/api/health`
- Environment: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://<your-site>.netlify.app`
- In Atlas → Network Access, allow `0.0.0.0/0` (Render's free tier has no fixed outbound IP).
