require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const noteRoutes = require("./routes/note");
const errorHandler = require("./middlewares/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware: parse JSON bodies into req.body
app.use(express.json());

// All notes routes start with /api/notes
app.use("/api/notes", noteRoutes);

// First route
app.get("/", (req, res) => {
  res.json({ message: "Express API is running" });
});
// 404 catch-all: MUST be last
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Note not found" });
});

// Start the server
// app.listen(PORT, () => {
//   console.log(`Server running at http://localhost:${PORT}`);
// });

//Error handler
app.use(errorHandler);

// Connect to MongoDB, THEN start the server
mongoose
  .connect(process.env.DB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
    // no DB = no point running
  });
