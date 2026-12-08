# Grocery Together

A real-time shared grocery list web application built with **Node.js**, **Express**, **Socket.IO**, and **vanilla HTML/CSS/JavaScript**.

## Features

- **Member Join Screen:** Enter your name to join the shared shopping list. Your name is stored on the server per socket connection (`socket.id`) and displayed in the header.
- **Real-Time Synchronization:** Adding, checking/unchecking, and deleting items updates every connected browser tab immediately via Socket.IO.
- **Activity Tracking:**
  - Records who added each item (`Added by <name>`).
  - Records who purchased an item (`Purchased by <name>`), and clears `purchasedBy` when unchecked.
- **Live Summary Cards:** Displays real-time counts for **Total Items**, **Purchased**, and **Remaining**.
- **Server-Side Validation:**
  - Validates member names and item names.
  - Prevents duplicate items (case-insensitive).
  - Blocks unjoined connections from modifying the list.
- **Responsive Dark UI:** Black background with orange accents, safe DOM rendering using `textContent`, and mobile-friendly layout.

## Tech Stack

- **Backend:** Node.js, Express (CommonJS), Socket.IO
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Storage:** In-memory arrays/maps on the server (no database required)

## Project Structure

```text
milestone-5/
├── public/
│   └── index.html    # Frontend UI, styles, and Socket.IO client logic
├── server.js         # Express server, Socket.IO events, and validation
├── package.json      # Project metadata and dependencies
└── README.md         # Documentation
```

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the server:**
   ```bash
   npm start
   ```

3. **Open in your browser:**
   Visit `http://localhost:3000` in two or more browser tabs, join with different member names, and test adding, purchasing, and deleting items in real time.

## Socket.IO Events

- `join` — Registers a member's name for the current `socket.id`.
- `addItem` — Validates and adds a new item with `addedBy` set from the server-stored member name.
- `toggleItem` — Toggles `purchased` and updates `purchasedBy` (or resets it to `null`).
- `deleteItem` — Removes an item from the list.
- `updateList` — Broadcasts the latest grocery list to all connected clients.
