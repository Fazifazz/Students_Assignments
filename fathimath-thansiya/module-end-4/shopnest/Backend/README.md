# ShopNest API

Backend for the ShopNest e-commerce storefront — Express 5, MongoDB via Mongoose,
JWT authentication and order management.

## Getting started

```bash
cd Backend
npm install
cp .env.example .env      # then fill in MONGODB_URI and JWT_SECRET_KEY
npm run seed               # optional: seed products + an admin account
npm run dev                # http://localhost:5000
```

`npm start` runs the same server without nodemon.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | Server port (default `5000`) |
| `NODE_ENV` | `development` / `production` |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET_KEY` | Secret used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated |
| `CLIENT_ORIGINS` | Extra allowed origins, comma-separated |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Admin account created by the seed script |

## Project structure

```
src/
  config/db.js          Mongoose connection
  controllers/          Request handlers (auth, product, order, contact)
  middlewares/          auth, errorHandler, logger, notFound
  models/               Mongoose schemas (User, Product, Order, Contact)
  routes/               Route tables mounted under /api
  seed.js               Seeds products and the admin account
  server.js             App bootstrap, CORS, middleware order
  utils/ApiError.js     HTTP error helper
```

## API

All routes are prefixed with `/api`. Protected routes need an
`Authorization: Bearer <token>` header.

### Auth

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | public | Create an account, returns a JWT |
| `POST` | `/api/auth/login` | public | Returns a JWT |
| `GET` | `/api/auth/getme` | user | The authenticated user |

### Products

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/products` | public | List products. Filters: `?category=`, `?maxPrice=`, `?search=`, `?sort=price-asc\|price-desc\|rating\|name\|newest\|featured` |
| `GET` | `/api/products/:id` | public | One product |
| `POST` | `/api/products` | admin | Create a product |
| `PUT` | `/api/products/:id` | admin | Update a product |
| `DELETE` | `/api/products/:id` | admin | Delete a product |

### Orders

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/orders` | user | Place an order — body: `{ items: [{ name, quantity, price, productId? }] }`. An item with a `productId` takes its name and price from the catalogue. |
| `GET` | `/api/orders/my` | user | The caller's orders, user populated |
| `GET` | `/api/orders` | admin | Every order, newest first. Filters: `?status=`, `?q=` (customer, email or product), `?page=`, `?limit=` |
| `PUT` | `/api/orders/:id/status` | admin | Body: `{ status: "pending" \| "shipped" \| "delivered" }` |

### Contact

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/contact` | public | Store a contact-form message |
| `GET` | `/api/contact` | admin | Every contact message, newest first |

### Admin

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/stats` | admin | Revenue, order counts by status, customer and product totals, best sellers, recent orders |
| `GET` | `/api/admin/users` | admin | Customers with their order count and spend. Filters: `?q=`, `?page=`, `?limit=` |
| `GET` | `/api/admin/products` | admin | The catalogue with live stock. Filters: `?q=`, `?category=`, `?page=`, `?limit=` |
| `DELETE` | `/api/admin/messages/:id` | admin | Delete a contact message |

### Health

`GET /api/health`

## Errors

Every failure returns the same shape with the matching HTTP status:

```json
{ "success": false, "message": "Access denied. Admin only." }
```

Validation failures add a `details` array. 5xx responses never leak internal
detail; the stack is included only outside production.

## Connecting the frontend

Point the React app at the API with `VITE_API_URL`:

```
VITE_API_URL=https://your-api.onrender.com/api
```

In local development the Vite dev server proxies `/api` to
`http://localhost:5000`, so `VITE_API_URL` can be left unset.

## Live deployment

The API is deployed to Render:

```
https://ecommerse-website-n2gm.onrender.com
```

Set the same environment variables on the Render service as in `.env`
(`MONGODB_URI`, `JWT_SECRET_KEY`, `JWT_EXPIRES_IN`, `CLIENT_URL`).

## Postman collection

`postman/` holds the collection and its environment:

| File | Purpose |
| --- | --- |
| `postman/shopnest-backend.postman_collection.json` | 33 requests in 6 folders, each with `pm.test` assertions |
| `postman/shopnest-backend.postman_environment.json` | `baseUrl` and the credentials the collection uses |

Import both files into Postman and run the collection top to bottom. The
folders must run in order: the authentication folder captures `token` and
`adminToken`, the products folder captures `productId` and
`createdProductId`, and the orders folder captures `orderId`. Each request
asserts the status code and the shape of the response, so a run produces a
pass/fail report.
