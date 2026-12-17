Objective:
The purpose of this assignment is to evaluate complete React application
development skills — component architecture, global state with Context API,
routing, API integration, and deployment — by building the full ShopNest
frontend ready to connect to the Phase 4 backend.

Assignment: Develop and deploy the complete React frontend for the
ShopNest e-commerce platform.

Requirements:
● Set up React Router DOM with routes for Home, Products, Product
Detail (/products/:id), Cart, and Contact pages.
● Build reusable components: Navbar, ProductCard, CartItem, ProductGrid,
and CategoryFilter.
● Manage global cart state using the Context API and useContext hook —
no prop drilling; cart accessible from any component.
● Fetch products from the backend API using useEffect and Axios —
display a loading spinner while fetching and show a user-friendly error
message if the fetch fails.
● Build the Product Detail page — clicking a ProductCard navigates to
/products/:id using useParams, displaying full product details and an
'Add to Cart' button.
● Build the Cart page — display all cart items with quantity +/– controls
and remove button; show subtotal, tax estimate, and total.

## Backend

The Express API is in `backend/` and uses Mongoose to connect to MongoDB.
Copy `.env.example` to `.env`, set `MONGODB_URI`, and generate a private
`JWT_SECRET` (for example, with
`node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`),
then run:

```sh
cd backend
npm install
npm run seed
npm run dev
```

`npm run seed` imports the root `products.json` catalog into the MongoDB
`products` collection. It can be rerun safely to update existing catalog items.
The API listens on port 5001 by default and provides `GET /api/health` and
these product endpoints:

- `GET /api/products` — list products; optionally filter with `?category=Electronics`
  and/or `?maxPrice=1000`.
- `GET /api/products/:id` — fetch one product.
- `POST /api/products` — create a product from a JSON body.
- `PUT /api/products/:id` — update product fields from a JSON body.
- `DELETE /api/products/:id` — delete a product.

Product writes require an authenticated admin. Register normally, then grant
admin access from a trusted local shell with
`npm run promote-admin -- user@example.com`. Public registration always creates
a `user` role.

Orders require authentication. `POST /api/orders` accepts
`{ "items": [{ "productId": "<product id>", "quantity": 2 }] }`; prices and
totals are loaded and calculated by the API. `GET /api/orders/my` returns the
current user's populated orders. Admins can update an order with
`PUT /api/orders/:id/status` and `{ "status": "shipped" }`.

Set `CORS_ORIGINS` to a comma-separated allowlist of exact origins, including
`http://localhost:5173` and your deployed Netlify origin.
Unhandled errors use an `{ "error": { "code": "...", "message": "..." } }`
response shape.

Authentication uses `POST /api/auth/register` and `POST /api/auth/login` with
`name`, `email`, and `password` fields as applicable. Both return a bearer JWT.
The frontend registration form is available at `/register` and keeps its token
for the current browser tab.
Set a private, random `JWT_SECRET` (at least 32 characters) in `.env`; tokens
expire after one day by default, configurable with `JWT_EXPIRES_IN`. Send the
token as `Authorization: Bearer <token>`. Product creation, update, and deletion
require authentication; product reads remain public. `GET /api/auth/me` returns
the authenticated user.

The Postman requests are in `postman/ShopNest API.postman_collection.json`.
For Render, a Blueprint is provided in `render.yaml`; set `MONGODB_URI` and
`CORS_ORIGINS` in the service environment before deploying.
