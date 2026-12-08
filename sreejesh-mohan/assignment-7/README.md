# Assignment 7: Connect the Notes API to MongoDB using Mongoose

A RESTful Notes API built with **Node.js**, **Express**, **MongoDB**, and **Mongoose**, upgrading the Assignment 6 in-memory Notes API to persist data in MongoDB with schema validation, category filtering, centralized error handling, and database seeding.

---

## Project Structure

```text
assignment-7/
├── controllers/
│   └── noteController.js   # Async Mongoose CRUD handlers + ?category= filter
├── middleware/
│   └── errorHandler.js     # Centralized 400 / 404 / 500 error responses
├── models/
│   └── Note.js             # Mongoose schema & model (title, content, category, createdAt)
├── routes/
│   └── noteRoutes.js       # Express router for /api/notes
├── screenshots/            # Postman verification screenshots (1 to 8)
├── .env                    # Local environment variables (ignored by git)
├── .env.example            # Environment variable template
├── .gitignore              # Ignores node_modules/ and .env
├── index.js                # Express app + mongoose.connect() before app.listen()
├── package.json            # Dependencies and scripts
├── seed.js                 # Seeds 5 sample notes across all categories
└── README.md               # Setup and API documentation
```

---

## Getting Started

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB Community Server (running on `localhost:27017`) or MongoDB Atlas

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and set your MongoDB connection string:
```env
PORT=3000
NODE_ENV=development
DB_URI=mongodb://localhost:27017/notes_assignment7
```

### 4. Seed Sample Data (Run Once)
```bash
node seed.js
```
This inserts 5 sample notes covering `General`, `Work`, `Personal`, and `Ideas`.

### 5. Start the Server
- **Development mode (nodemon):** `npm run dev`
- **Production mode:** `npm start`

The server connects to MongoDB first, logs `Connected to MongoDB`, and listens at `http://localhost:3000`.

---

## API Endpoints

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/notes` | Get all notes (sorted newest first) | `200`, `500` |
| **GET** | `/api/notes?category=Work` | Filter notes by category (`General`, `Work`, `Personal`, `Ideas`) | `200`, `500` |
| **GET** | `/api/notes/:id` | Get a single note by MongoDB `_id` | `200`, `400`, `404`, `500` |
| **POST** | `/api/notes` | Create a note (`title`, `content`, optional `category`) | `201`, `400`, `500` |
| **PUT** | `/api/notes/:id` | Update a note by ID (with `new: true, runValidators: true`) | `200`, `400`, `404`, `500` |
| **DELETE** | `/api/notes/:id` | Delete a note by ID | `200`, `400`, `404`, `500` |
