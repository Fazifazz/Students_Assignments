# Assignment 7: Connect the Notes API to MongoDB using Mongoose

Upgraded Notes REST API powered by **Node.js**, **Express**, **MongoDB**, and **Mongoose** for persistent data storage, schema validation, category filtering, and centralized error handling.

---

## 📁 Project Structure

```text
assignment-7/
├── controllers/
│   └── noteController.js             # Async Mongoose CRUD controllers
├── middleware/
│   ├── errorHandler.js               # Handles ValidationError (400), CastError (400), and 404/500 errors
│   └── notFound.js                   # 404 handler for unknown routes
├── models/
│   └── Note.js                       # Mongoose Note schema & model
├── routes/
│   └── noteRoutes.js                 # Express router defining /api/notes endpoints
├── .env                              # Environment variables (PORT, NODE_ENV, DB_URI)
├── .env.example                      # Environment template for version control
├── .gitignore                        # Ignores node_modules and .env
├── api-test.http                     # REST Client test requests
├── index.js                          # Express app & MongoDB connection setup
├── Notes_API.postman_collection.json # Postman collection for testing all endpoints
├── package.json                      # Dependencies and npm scripts
├── README.md                         # Project documentation
└── seed.js                           # Database seeder with 6 sample notes
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB running locally (`mongodb://localhost:27017`) or a MongoDB Atlas connection string

### 2. Installation
```bash
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env` and configure `DB_URI`:
```env
PORT=3000
NODE_ENV=development
DB_URI=mongodb://localhost:27017/notesdb
```

### 4. Seed the Database
Populate MongoDB with sample notes (runs `seed.js` once):
```bash
npm run seed
```

### 5. Running the Server
- **Production mode**:
  ```bash
  npm start
  ```
- **Development mode** (`nodemon`):
  ```bash
  npm run dev
  ```

On successful startup, the server logs:
```text
Connected to MongoDB successfully
Server is running at http://localhost:3000
```

---

## 🧩 Note Mongoose Schema (`models/Note.js`)

| Field | Type | Rules / Defaults |
| :--- | :--- | :--- |
| `title` | `String` | `required`, `trim: true` |
| `content` | `String` | `required`, `trim: true` |
| `category` | `String` | `enum: ['General', 'Work', 'Personal', 'Ideas']`, `default: 'General'` |
| `createdAt` | `Date` | `default: Date.now` |

---

## 📡 API Endpoints Reference

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/notes` | Fetch all notes (supports optional `?category=` filter) | `200`, `500` |
| **GET** | `/api/notes/:id` | Fetch a single note by MongoDB `_id` | `200`, `400`, `404`, `500` |
| **POST** | `/api/notes` | Create a new note using `note.save()` | `201`, `400`, `500` |
| **PUT** | `/api/notes/:id` | Update a note with `{ new: true, runValidators: true }` | `200`, `400`, `404`, `500` |
| **DELETE** | `/api/notes/:id` | Delete a note by `_id` | `200`, `400`, `404`, `500` |

### Category Filter Example
`GET http://localhost:3000/api/notes?category=Work`
