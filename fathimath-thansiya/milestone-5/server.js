const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve static frontend files from the "public" folder
app.use(express.static(path.join(__dirname, "public")));

// In-memory store for grocery items
// Each item has the shape:
// { id: string, name: string, addedBy: string, purchased: boolean, purchasedBy: string | null }
let groceryList = [];
let nextId = 1;

// In-memory store for joined members, keyed by socket.id
const members = new Map();

/**
 * Validate and normalize a member name.
 * Returns { valid: true, name } or { valid: false, error }.
 */
function validateMemberName(rawName) {
  if (typeof rawName !== "string") {
    return { valid: false, error: "Member name must be text." };
  }

  const trimmed = rawName.trim();
  if (!trimmed) {
    return { valid: false, error: "Please enter your name to join." };
  }

  if (trimmed.length > 40) {
    return { valid: false, error: "Name must be 40 characters or fewer." };
  }

  return { valid: true, name: trimmed };
}

/**
 * Ensure the socket belongs to a joined member before allowing list actions.
 */
function getJoinedMember(socket, callback) {
  const memberName = members.get(socket.id);
  if (!memberName) {
    if (typeof callback === "function") {
      callback({ ok: false, error: "Please join with your name first." });
    }
    return null;
  }
  return memberName;
}

/**
 * Validate and normalize an item name from a client.
 * Returns { valid: true, name } or { valid: false, error }.
 */
function validateItemName(rawName) {
  if (typeof rawName !== "string") {
    return { valid: false, error: "Item name must be text." };
  }

  const trimmed = rawName.trim();
  if (!trimmed) {
    return { valid: false, error: "Please enter a grocery item." };
  }

  if (trimmed.length > 100) {
    return { valid: false, error: "Item name must be 100 characters or fewer." };
  }

  const isDuplicate = groceryList.some(
    (item) => item.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (isDuplicate) {
    return { valid: false, error: `"${trimmed}" is already on the list.` };
  }

  return { valid: true, name: trimmed };
}

io.on("connection", (socket) => {
  // Send the current grocery list to the newly connected user
  socket.emit("updateList", groceryList);

  // Handle a member joining with their name
  socket.on("join", (rawName, callback) => {
    const result = validateMemberName(rawName);
    if (!result.valid) {
      if (typeof callback === "function") {
        callback({ ok: false, error: result.error });
      }
      return;
    }

    // Store the validated member name on the server keyed by socket.id
    members.set(socket.id, result.name);

    // Send the latest list so the newly joined member is up to date
    socket.emit("updateList", groceryList);

    if (typeof callback === "function") {
      callback({ ok: true, name: result.name });
    }
  });

  // Handle adding a new grocery item
  socket.on("addItem", (rawName, callback) => {
    const memberName = getJoinedMember(socket, callback);
    if (!memberName) return;

    const result = validateItemName(rawName);
    if (!result.valid) {
      if (typeof callback === "function") {
        callback({ ok: false, error: result.error });
      }
      return;
    }

    const newItem = {
      id: String(nextId++),
      name: result.name,
      addedBy: memberName,
      purchased: false,
      purchasedBy: null,
    };

    groceryList.push(newItem);

    // Broadcast the updated list to every connected browser
    io.emit("updateList", groceryList);

    if (typeof callback === "function") {
      callback({ ok: true, item: newItem });
    }
  });

  // Handle toggling an item's purchased state
  socket.on("toggleItem", (itemId, callback) => {
    const memberName = getJoinedMember(socket, callback);
    if (!memberName) return;

    const item = groceryList.find((entry) => entry.id === String(itemId));
    if (!item) {
      if (typeof callback === "function") {
        callback({ ok: false, error: "Item not found." });
      }
      return;
    }

    item.purchased = !item.purchased;
    item.purchasedBy = item.purchased ? memberName : null;

    io.emit("updateList", groceryList);

    if (typeof callback === "function") {
      callback({ ok: true, item });
    }
  });

  // Handle deleting an item from the list
  socket.on("deleteItem", (itemId, callback) => {
    const memberName = getJoinedMember(socket, callback);
    if (!memberName) return;

    const initialLength = groceryList.length;
    groceryList = groceryList.filter((entry) => entry.id !== String(itemId));

    if (groceryList.length === initialLength) {
      if (typeof callback === "function") {
        callback({ ok: false, error: "Item not found." });
      }
      return;
    }

    io.emit("updateList", groceryList);

    if (typeof callback === "function") {
      callback({ ok: true });
    }
  });

  // Clean up member mapping when a socket disconnects
  socket.on("disconnect", () => {
    members.delete(socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Grocery Together server running at http://localhost:${PORT}`);
});
