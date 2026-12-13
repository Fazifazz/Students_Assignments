# Notes REST API

A beginner-friendly REST API for managing notes, built with **Node.js**, **Express 5** and **MongoDB** (using **Mongoose**).
All notes are stored in a MongoDB database, so they are still there after the server stops and starts again.

## Technologies Used

- Node.js (CommonJS modules)
- Express.js 5
- MongoDB + Mongoose
- dotenv (reads settings from a `.env` file)
- Postman or curl (for testing)

## Project Structure

```
notes-rest-api/
├── config/
│   └── db.js               # connectDB(): connects to MongoDB using MONGODB_URI
├── controllers/
│   └── noteController.js   # Logic for each endpoint (async/await + Mongoose)
├── models/
│   └── Note.js             # Note schema (fields, validation, defaults)
├── routes/
│   └── noteRoutes.js       # Maps URLs/HTTP methods to controller functions
├── utils/
│   └── handleError.js      # One shared place that turns errors into 404 / 400 / 500 responses
├── .env.example            # Template for your .env file
├── .gitignore              # Keeps node_modules and .env out of Git
├── index.js                # Server entry point (connects to MongoDB, then starts Express)
├── seed.js                 # Fills the database with sample notes
├── package.json
└── README.md
```

## Setup

Prerequisites: [Node.js](https://nodejs.org) v18 or newer, and a MongoDB database (local or MongoDB Atlas).

```bash
# 1. Go into the project folder
cd notes-rest-api

# 2. Install dependencies (express, mongoose, dotenv)
npm install

# 3. Create your .env file from the template
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```

### Configure `.env`

Open `.env` and keep **one** `MONGODB_URI` line:

```env
PORT=3000

# Local MongoDB
MONGODB_URI=mongodb://127.0.0.1:27017/notes-api

# OR MongoDB Atlas (replace the <placeholders>)
# MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/notes-api?retryWrites=true&w=majority
```

- `notes-api` is the database name. MongoDB creates it automatically the first time data is saved.
- `.env` is listed in `.gitignore`, so your password is never committed. Share `.env.example` instead.
- For Atlas, add your IP address under **Network Access** and create a database user under **Database Access**.

## Seed the Database

```bash
npm run seed
```

This connects to MongoDB, **deletes all existing notes**, inserts 7 sample notes (all four categories) and disconnects:

```
MongoDB connected: 127.0.0.1
Seed complete: 7 notes are now in the database
```

Run it once to get started. Running it again resets the notes to the sample data.

## Start the Server

```bash
npm start
```

You should see:

```
MongoDB connected: 127.0.0.1
Server running at http://localhost:3000
```

The server only starts listening after MongoDB connects. If the connection fails, the error is printed and the app exits.
Optional: `npm run dev` restarts the server automatically when you edit files.

## Note Fields

| Field       | Type   | Rules                                                          |
|-------------|--------|----------------------------------------------------------------|
| `_id`       | String | Created by MongoDB (replaces the old numeric `id`)             |
| `title`     | String | Required, spaces at the start/end are trimmed                  |
| `content`   | String | Required, spaces at the start/end are trimmed                  |
| `category`  | String | One of `General`, `Work`, `Personal`, `Ideas` (default `General`) |
| `createdAt` | Date   | Set automatically when the note is created                     |

## API Endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint                      | Description                                   | Success Code |
|--------|-------------------------------|-----------------------------------------------|--------------|
| GET    | `/api/notes`                  | Get all notes (newest first)                  | 200          |
| GET    | `/api/notes?category=Work`    | Get only the notes in one category            | 200          |
| GET    | `/api/notes/:id`              | Get a single note                             | 200          |
| POST   | `/api/notes`                  | Create a new note                             | 201          |
| PUT    | `/api/notes/:id`              | Update a note (send only the fields to change)| 200          |
| DELETE | `/api/notes/:id`              | Delete a note                                 | 200          |

Every response has `success` (true/false). Successful responses also include `data`, and list responses include `count`.

### Example: create a note

```bash
curl -X POST http://localhost:3000/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"Team meeting","content":"Discuss the release plan","category":"Work"}'
```

```json
{
  "success": true,
  "message": "Note created successfully",
  "data": {
    "title": "Team meeting",
    "content": "Discuss the release plan",
    "category": "Work",
    "_id": "665f1c2e9b1e8a3d4c5b6a7f",
    "createdAt": "2026-12-02T10:00:00.000Z"
  }
}
```

### Example: update a note (partial update)

```bash
curl -X PUT http://localhost:3000/api/notes/665f1c2e9b1e8a3d4c5b6a7f \
  -H "Content-Type: application/json" \
  -d '{"category":"Ideas"}'
```

Only `title`, `content` and `category` can be changed. Other fields in the body are ignored.
A body with none of these fields returns `400`.

### Filter by category

```bash
curl "http://localhost:3000/api/notes?category=Work"
```

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "665f1c2e9b1e8a3d4c5b6a80",
      "title": "Client Demo Checklist",
      "content": "Test the login flow, prepare 3 sample accounts, and charge the laptop.",
      "category": "Work",
      "createdAt": "2026-12-02T09:00:00.000Z"
    },
    {
      "_id": "665f1c2e9b1e8a3d4c5b6a7e",
      "title": "Sprint Planning Prep",
      "content": "List the top 5 backlog items and estimate each one before Monday 10 AM.",
      "category": "Work",
      "createdAt": "2026-12-02T09:00:00.000Z"
    }
  ]
}
```

The category value is case-sensitive (`Work`, not `work`). Without `?category=`, all notes are returned.

## Error Responses

| Status | When it happens                                                                 |
|--------|---------------------------------------------------------------------------------|
| 400    | Validation failed (missing or blank `title`/`content`, invalid `category`), invalid `?category=` filter, empty update body, or malformed JSON |
| 404    | Note not found, **or** the `:id` is not a valid MongoDB id (e.g. `/api/notes/abc`), or the route does not exist |
| 500    | Unexpected server error. The client gets a generic message; the real error is logged in the terminal |

**400: validation error** (`POST /api/notes` with `{"content":"No title"}`)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["title is required"]
}
```

**400: invalid category** (`POST` or `PUT` with `"category":"Study"`)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["category must be one of: General, Work, Personal, Ideas"]
}
```

**400: invalid filter** (`GET /api/notes?category=Study`)
```json
{
  "success": false,
  "message": "Invalid category 'Study'. Allowed values: General, Work, Personal, Ideas"
}
```

**400: empty update** (`PUT /api/notes/:id` with `{}`)
```json
{
  "success": false,
  "message": "Provide at least one field to update: title, content, or category"
}
```

**400: malformed JSON**
```json
{
  "success": false,
  "message": "Invalid JSON in request body"
}
```

**404: note not found or invalid id**
```json
{
  "success": false,
  "message": "Note with id 000000000000000000000000 not found"
}
```

**500: unexpected error**
```json
{
  "success": false,
  "message": "Internal server error"
}
```

## Verify Data Persistence After a Restart

Notes are saved in MongoDB, not in the Node.js process, so stopping the server does not delete them.

1. Run `npm run seed`, then `npm start`.
2. Create a note and copy its `_id` from the response:
   ```bash
   curl -X POST http://localhost:3000/api/notes \
     -H "Content-Type: application/json" \
     -d '{"title":"Persistence check","content":"I should survive a restart"}'
   ```
3. Stop the server with `Ctrl + C`.
4. Start it again with `npm start`.
5. Fetch the notes again:
   ```bash
   curl http://localhost:3000/api/notes
   ```
   The seeded notes **and** "Persistence check" are all still there.

> Windows PowerShell: use `curl.exe` instead of `curl`, or test with Postman.

## Notes

- IDs for new notes are MongoDB `_id` values, created by the database.
- `npm run seed` deletes all existing notes. Do not run it on data you want to keep.
