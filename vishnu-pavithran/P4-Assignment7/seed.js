const mongoose = require("mongoose");
const Note = require("./models/notes");
require("dotenv").config();

const notes = [
  {
    title: "Meeting Notes",
    content: "Discuss project progress with the development team.",
    category: "Work",
  },
  {
    title: "Shopping List",
    content: "Buy milk, bread, eggs and vegetables.",
    category: "Personal",
  },
  {
    title: "React Learning",
    content: "Practice React hooks and Context API.",
    category: "Ideas",
  },
  {
    title: "Project Planning",
    content: "Prepare the roadmap for the upcoming project.",
    category: "Work",
  },
  {
    title: "Daily Reminder",
    content: "Review daily tasks and plan tomorrow.",
    category: "General",
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.DB_URI);

    console.log("MongoDB connected");

    await Note.insertMany(notes);

    console.log("5 sample notes inserted successfully");

    await mongoose.connection.close();
  } catch (error) {
    console.error("Seed error:", error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
