# ShopNest Full Backend — Module End Assignment 4

Production-ready MERN backend built with **Express**, **MongoDB**, **Mongoose**, **bcrypt**, and **JWT**, designed to connect directly to the **ShopNest Phase 3 React Frontend** (`Module-End-Assignment-3`).

## Folder Structure

```text
Module-End-Assignment-4/
├── backend/
│   ├── config/db.js                  # MongoDB connection via Mongoose
│   ├── controllers/
│   │   ├── authController.js         # Register, login, getMe
│   │   ├── orderController.js        # Create order, my orders (populated), update status
│   │   └── productController.js      # CRUD + ?category & ?maxPrice filters
│   ├── data/products.json            # 24 products copied from Phase 3 frontend
│   ├── middleware/
│   │   ├── authMiddleware.js         # JWT protect & role-based adminOnly (403)
│   │   └── errorMiddleware.js        # 404 & global JSON error handler
│   ├── models/
│   │   ├── User.js                   # Hashed password + role (user/admin)
│   │   ├── Product.js                # Matches Phase 3 frontend schema
│   │   └── Order.js                  # userId ref, items, totalAmount, status
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   └── orderRoutes.js
│   ├── .env.example
│   ├── seed.js                       # Seeds 24 products + default admin user
│   ├── server.js                     # Express entrypoint + CORS + global errors
│   └── ShopNest_API.postman_collection.json
└── frontend/                         # Clean copy of Module-End-Assignment-3 (Phase 3)
```

## Quick Start

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```
2. **Create `.env` from `.env.example`:**
   ```bash
   cp .env.example .env
   ```
   Fill in `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`.
3. **Seed the database (24 products + admin account):**
   ```bash
   npm run seed
   ```
   Default admin credentials: `admin@shopnest.com` / `admin123`
4. **Run the server:**
   ```bash
   npm run dev
   ```
   Server runs at `http://localhost:5000`.

## API Endpoints

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/api/auth/register` | Public | Register user (hashes password, returns JWT) |
| POST | `/api/auth/login` | Public | Login user (`bcrypt.compare`, returns JWT) |
| GET | `/api/auth/me` | Auth | Get current logged-in user |
| GET | `/api/products` | Public | Get all products (`?category=&maxPrice=`) |
| GET | `/api/products/:id` | Public | Get single product |
| POST | `/api/products` | Admin | Create product (403 for non-admins) |
| PUT | `/api/products/:id` | Admin | Update product (403 for non-admins) |
| DELETE | `/api/products/:id` | Admin | Delete product (403 for non-admins) |
| POST | `/api/orders` | Auth | Create order (server calculates `totalAmount`) |
| GET | `/api/orders/my` | Auth | Get user's orders (populated) |
| PUT | `/api/orders/:id/status` | Admin | Update status (`pending`/`shipped`/`delivered`) |

## Deployment (Render / Railway)

1. Push `Module-End-Assignment-4/backend` to a new GitHub repository.
2. Create a new Web Service on **Render.com** or **Railway.app**.
3. Set Build Command: `npm install`, Start Command: `npm start`.
4. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `NODE_ENV=production`, `CLIENT_URL=http://localhost:5173,https://<your-netlify-site>.netlify.app`.
5. Update `baseUrl` in `ShopNest_API.postman_collection.json` to your live URL and test all endpoints.
