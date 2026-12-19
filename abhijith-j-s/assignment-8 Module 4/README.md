# ShopNest — Full-Stack MERN Store

ShopNest's React storefront connected to a new Express + MongoDB backend.

```
shopnest-mern/
├── backend/    Express 5 + MongoDB Atlas (Mongoose) + JWT API   → deploy to Render or Railway
├── frontend/   Your existing React 18 + Vite storefront          → deploy to Netlify
└── render.yaml Optional Render Blueprint (deploys backend/)
```

What changed in the frontend: products now come from `GET /api/products`, and there are new **Sign in**, **Register** and **My Orders** pages. Checkout now places a real order. Existing pages, components and styling are unchanged otherwise. See `frontend/README.md` for the full list of changes.

---

## 1. Run locally

**Backend** (terminal 1)

```bash
cd backend
npm install
cp .env.example .env
# edit .env: set MONGO_URI (Atlas), ADMIN_PASSWORD; JWT_SECRET is already filled in .env
npm run seed        # 12 products + admin account
npm run dev         # http://localhost:5000
```

**Frontend** (terminal 2)

```bash
cd frontend
npm install
npm run dev         # http://localhost:5173  (uses .env.development -> http://localhost:5000)
```

Open http://localhost:5173, add items to the cart, click **Sign in to Checkout**, create an account and place an order. It appears under **My Orders**.

---

## 2. MongoDB Atlas

1. Create a free **M0** cluster at https://cloud.mongodb.com.
2. **Database Access** → add a database user (username + password).
3. **Network Access** → *Add IP Address* → **Allow access from anywhere** (`0.0.0.0/0`). Render's free tier has no fixed IP.
4. **Connect → Drivers** → copy the connection string, put your password in, and add the database name before `?`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/shopnest?retryWrites=true&w=majority`
   (URL-encode special characters in the password, e.g. `@` → `%40`.)
5. Put it in `backend/.env` as `MONGO_URI` and run `npm run seed` once. This fills the **Atlas** database that the deployed API will also use.

## 3. Deploy the backend to Render

Push this folder to GitHub first.

**Option A — Blueprint (uses `render.yaml`)**: Render → **New → Blueprint** → choose the repo → fill in `MONGO_URI`, `CLIENT_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` → **Apply**. `JWT_SECRET` is generated for you.

**Option B — Manual web service**: Render → **New → Web Service** → choose the repo, then:

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Runtime | Node |
| Build Command | `npm ci` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |
| Instance type | Free |

Environment variables: `NODE_ENV=production`, `MONGO_URI=…`, `JWT_SECRET=<long random string>`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://<your-site>.netlify.app,http://localhost:5173`.

When the deploy is live, open `https://<service>.onrender.com/api/health`: it should return `"database": "connected"`. This is the **live base URL** you submit.

> Free Render services sleep after ~15 minutes idle; the first request can take up to a minute. The storefront shows a "server is waking up" note while it waits.

**Railway instead?** New Project → Deploy from GitHub → set **Root Directory** to `backend`, add the same variables, then *Settings → Networking → Generate Domain*. Railway sets `PORT` automatically.

## 4. Point the Netlify frontend at the API

1. Netlify → your ShopNest site → **Site configuration → Environment variables** → add
   `VITE_API_BASE_URL = https://<service>.onrender.com` (no trailing slash).
2. If the repo now contains both folders, set **Build settings → Base directory** to `frontend` (`netlify.toml` there supplies the build command and publish folder).
3. **Deploys → Trigger deploy → Clear cache and deploy site**. Vite bakes env vars in at build time, so a redeploy is required.
4. Make sure the exact Netlify URL (e.g. `https://shopnest-yourname.netlify.app`) is in the backend's `CLIENT_URL`, then redeploy the backend if you changed it.

## 5. Verify with Postman and submit

1. Import `backend/postman/ShopNest.postman_collection.json` and `ShopNest-Production.postman_environment.json`.
2. In the environment set `baseUrl` to your Render URL and `adminPassword` to the admin password you seeded.
3. Run the collection with the **Collection Runner**. All requests should pass.
4. Submit: the live base URL, the Postman collection (export it, or share a public link), and your Netlify URL.

---

## Assignment checklist (25 marks)

| Criterion | Where |
|---|---|
| Project structure, MongoDB connection, CORS, `.env` (5) | `backend/{config,controllers,middleware,models,routes}`, `config/db.js`, `config/env.js`, CORS in `app.js`, `.env.example` |
| Product API with category and price filters (5) | `models/Product.js`, `controllers/productController.js` (`?category=`, `?maxPrice=` → `$lte`), `routes/productRoutes.js` |
| Authentication — register, login, JWT middleware, protected routes (5) | `controllers/authController.js` (bcrypt hash / `bcrypt.compare`), `middleware/authMiddleware.js` (`req.user`), `middleware/roleMiddleware.js` (403) |
| Order system — schema, create, populated fetch, status update (5) | `models/Order.js` (`userId` ref User), `controllers/orderController.js` (server-side total, `.populate("userId")`, admin status update) |
| Global error handling (3) | `middleware/errorMiddleware.js` — structured JSON for 400/401/403/404/409/413/429/500/503 |
| Deployment + Postman (2) | `render.yaml`, section 3 above, `backend/postman/` |
