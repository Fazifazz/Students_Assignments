# ShopNest — React Frontend

Responsive e-commerce storefront built with **React 18, Vite, React Router DOM, Context API, Axios and Bootstrap 5**, converted from the original HTML/CSS/JS ShopNest site. Brand: *ShopNest — Curated for comfort.*

It is connected to the **ShopNest Express/MongoDB backend** (`../backend`): products load from the API, shoppers can register and sign in, checkout places a real order, and **My Orders** shows order history and status.

## Quick start
```bash
npm install
npm run dev        # http://localhost:5173 (expects the API on http://localhost:5000, see .env.development)
npm run build      # production build -> dist/
npm run preview    # test the production build locally (http://localhost:4173)
```
Requires Node 18+.

## Routes
| Path | Page |
|---|---|
| `/` | Home (hero, featured products + category filter, category tiles, newsletter) |
| `/products` | Catalog: search, category filter, sort, clear filters (state kept in URL: `?q=&category=&sort=`) |
| `/products/:id` | Product detail (`useParams`), quantity selector, related products |
| `/cart` | Cart with quantity controls, remove, clear, summary |
| `/contact` | Validated contact form (demo submission) |
| `/login` | Sign in (returns you to the page you came from, e.g. the cart) |
| `/register` | Create an account (always a normal `user` role) |
| `/orders` | **Protected.** My Orders: order history, totals and status tracker |
| `*` | 404 page |

## Architecture
- `src/services/api.js` – shared Axios client: base URL from `VITE_API_BASE_URL`, adds `Authorization: Bearer <token>`, signs the user out on a 401, and turns API errors into readable messages.
- `src/services/authService.js` / `orderService.js` – register/login/me and create/list orders.
- `src/context/AuthContext.jsx` – `user, isAuthenticated, isAdmin, login, register, logout`. The JWT is stored in `localStorage` (`shopnest-token`) and re-checked with `GET /api/auth/me` when the app loads.
- `src/components/ProtectedRoute.jsx` – sends signed-out visitors to `/login` and back afterwards.
- `src/context/ProductsContext.jsx` – fetches the catalog **once** (Axios + `useEffect`, abortable), exposes `products/status/error/retry`.
- `src/context/CartContext.jsx` – global cart: `addToCart, removeFromCart, updateQuantity, increaseQuantity, decreaseQuantity, clearCart`, plus derived `items, itemCount, subtotal, tax, shipping, total`. Only `{id, quantity}` is saved in `localStorage` (`shopnest-cart`); prices always come from the live catalog. Malformed stored data is ignored safely.
- `src/services/productService.js` – loads `GET /api/products` and validates the response.
- `src/components/` – Navbar (now with Sign in / account / sign out), Footer, ProductCard, ProductGrid, CategoryFilter, CartItem, LoadingSpinner (shows a "server waking up" note after 8 s), ErrorMessage, StarRating, Newsletter, AuthCard, FormField, ProtectedRoute.
- `src/config.js` – tax rate, shipping rules, categories.

## Cart pricing rules (`src/config.js`)
- Tax: **8%** of subtotal (estimate).
- Shipping: **$9.99** flat, **free** when subtotal ≥ **$100**.
- Total = subtotal + tax + shipping.

The backend applies the same rules (`backend/config/constants.js`) and recalculates every order from database prices, so the total on the cart page matches the saved order. If you change one, change both.

## API configuration
Environment files (Vite reads them at build time):

| File | Used by | Value |
|---|---|---|
| `.env.development` | `npm run dev` | `VITE_API_BASE_URL=http://localhost:5000` |
| Netlify environment variables | production build | `VITE_API_BASE_URL=https://<your-api>.onrender.com` |
| `.env.example` | reference | copy to `.env` to override locally |

`VITE_PRODUCTS_ENDPOINT` defaults to `/api/products`. The backend returns `{ success, count, products }` where each product has `id` (MongoDB ObjectId string) plus `name, category, price, originalPrice, rating, imageUrl, description, badge`. Product detail URLs are now `/products/<ObjectId>`; old carts saved with the previous slug ids are cleared automatically because those ids no longer exist in the catalog.

Checkout sends only `{ items: [{ productId, quantity }] }` to `POST /api/orders`; prices and totals are calculated by the server.

## Deploy to Netlify
1. Push this folder to a GitHub repository (`git init && git add . && git commit -m "ShopNest" && git remote add origin <url> && git push -u origin main`).
2. In Netlify: **Add new site → Import an existing project → GitHub**, choose the repo.
3. Build settings are read from `netlify.toml` (command `npm run build`, publish `dist`). 
4. **Site configuration → Environment variables**: add `VITE_API_BASE_URL` = your backend URL (required — without it the store can't load products), then redeploy with **Clear cache and deploy site**. Also add the Netlify URL to the backend's `CLIENT_URL` so CORS allows it.
5. Click **Deploy**. When it finishes, your live URL (`https://<site-name>.netlify.app`) is shown at the top of the site's Overview page; rename it under **Site configuration → Change site name**. Submit that URL.

Alternative (no GitHub): create a `.env.production` file containing `VITE_API_BASE_URL=https://<your-api>.onrender.com`, run `npm run build`, then drag the `dist` folder onto https://app.netlify.com/drop.

`netlify.toml` includes a `/* → /index.html (200)` rewrite so refreshing a deep link such as `/products/<id>` or `/orders` works. It isn't forced, so real files such as `/assets/*` are still served directly.

## Assumptions / not implemented
- No payment step: placing an order saves it to the shopper's account with status `pending`. Admins change the status (shipped/delivered) through the API (see the Postman collection); there is no admin UI.
- Contact form and newsletter are demo-only (validated, nothing sent).
- Product images load from Unsplash URLs stored in the database; they need internet access.
- `public/products.json` was removed; the catalogue now lives in MongoDB (seed data: `backend/seed/products.json`).
