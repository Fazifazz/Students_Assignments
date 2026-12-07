# Real-Time Order Status Tracking System

A full-stack real-time order tracking application built using **Node.js, Express.js, Socket.IO, React.js, and MongoDB**.

The application provides separate dashboards for Admin and Customer users. Admins can manage orders and update their statuses, while customers receive instant status updates without refreshing the page using Socket.IO.

## 🚀 Features

### Admin
- Secure admin login.
- View all customer orders.
- View order details and current status.
- Update order status.
- Track order status history.
- Real-time status broadcasting to the corresponding customer.

### Customer
- Secure customer login.
- View personal orders.
- Track individual orders.
- View current order status.
- Receive real-time order status updates.
- View complete order status history with timestamps.

### Real-Time Communication
- Socket.IO integration.
- Private rooms for customer-specific notifications.
- Instant order status updates without page refresh.
- Automatic status synchronization after reconnection.

### Security
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.
- Protected API endpoints.
- Socket authentication and authorization.
- Customers can access only their own orders.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | Backend framework |
| Socket.IO | Real-time communication |
| React.js | Frontend library |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| HTML, CSS, JavaScript | Frontend development |

## 🏗️ System Architecture

The application uses REST APIs for order management and Socket.IO for real-time communication.

### Order Status Update Workflow

1. Admin logs in and views available orders.
2. Admin selects an order and changes its status.
3. Frontend sends a REST API request to the Express server.
4. Backend validates the admin's authentication and authorization.
5. Updated order status is saved in MongoDB.
6. Backend emits a Socket.IO event to the corresponding customer's private room.
7. Customer receives the event instantly.
8. Customer dashboard updates automatically without refreshing the page.

## 📦 Order Status Flow

The application supports the following order statuses:

1. Order Placed
2. Order Confirmed
3. Processing
4. Packed
5. Shipped
6. Out for Delivery
7. Delivered
8. Cancelled

## 🔌 Socket.IO Events

| Event | Direction | Description |
|---|---|---|
| `connection` | Client → Server | Establishes socket connection |
| `join_order_room` | Client → Server | Requests access to an authorized order room |
| `order_status_updated` | Server → Client | Notifies customer about an order status change |
| `disconnect` | Client → Server | Handles socket disconnection |

Socket connections must be authenticated, and room membership must be validated on the server.

## 📁 Project Structure

```text
order-tracker/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── socket/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

### 4. Access the Application

Frontend:

```text
http://localhost:5173
```

Backend:

```text
http://localhost:5000
```

*Note: The actual ports may vary depending on the project configuration.*

## 🗄️ Database Design

### Users Collection

| Field | Description |
|---|---|
| _id | Unique user ID |
| name | User's name |
| email | User's email |
| password | Hashed password |
| role | admin or customer |

### Orders Collection

| Field | Description |
|---|---|
| _id | Unique order ID |
| customerId | Reference to customer |
| products | Ordered product details |
| totalAmount | Total order amount |
| currentStatus | Latest order status |
| statusHistory | History of status changes |
| createdAt | Order creation timestamp |
| updatedAt | Last update timestamp |

### Status History

Each status update contains:

- status
- updatedAt
- updatedBy

## 🧪 Testing Scenarios

The following scenarios should be tested:

1. Admin and customer login with valid credentials.
2. Unauthorized users cannot access protected resources.
3. Admin can view all orders.
4. Admin can update order statuses.
5. Customer receives status updates in real time.
6. Customer cannot access another customer's orders.
7. Customer does not receive notifications for unrelated orders.
8. Latest status is displayed after refreshing the page.
9. Socket.IO reconnects and the application retrieves the latest order status.
10. Order status history is maintained correctly.

## 🔮 Future Enhancements

- Email notifications for order status changes.
- SMS notifications.
- Estimated delivery date.
- Order tracking using shipment tracking numbers.
- Admin analytics dashboard.
- Notification history.
- Deployment to a cloud platform.

## 🎯 Project Objective

This project demonstrates the practical implementation of:

- RESTful API development.
- Backend development using Node.js and Express.js.
- Database operations using MongoDB.
- Authentication and authorization.
- Real-time communication using Socket.IO.
- Event-driven architecture.
- Full-stack application development.


## Setup

1. Start MongoDB locally.
2. In `backend/`, copy `.env.example` to `.env` and set a strong `JWT_SECRET`.
3. Run `npm install`, `npm run seed`, and `npm run seed:orders`.
4. Start the backend with `npm run dev`.
5. In `frontend/`, copy `.env.example` to `.env`.
6. Run `npm install`, then `npm run dev`.
7. Open `http://127.0.0.1:5173`.

## Demo accounts

- Admin: `admin@example.com` / `Admin123!`
- Customer: `customer@example.com` / `Customer123!`

## API endpoints

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/me`
- `GET /api/admin/orders`
- `GET /api/admin/orders/stats`
- `PATCH /api/admin/orders/:orderId/status`
- `GET /api/customer/orders`
- `GET /api/customer/orders/:orderId`

## Testing

A running MongoDB instance and both servers are required. The application was smoke-tested for:

- Health endpoint
- Admin and customer login
- Customer order ownership filtering
- Admin order retrieval and status updates
- Status-history persistence
- Frontend customer login and dashboard rendering
