require("dotenv").config();

const mongoose = require("mongoose");
const Note = require("./models/Note");

const sampleNotes = [
    {
        title: "Plan the week",
        content: "Organize the upcoming tasks and set priorities.",
        category: "General"
    },
    {
        title: "Prepare project update",
        content: "Write a short update about the current project milestones.",
        category: "Work"
    },
    {
        title: "Call family",
        content: "Make time for a call with family this weekend.",
        category: "Personal"
    },
    {
        title: "Build a recipe app",
        content: "Explore an app that suggests recipes from ingredients at home.",
        category: "Ideas"
    },
    {
        title: "Review meeting notes",
        content: "Summarize decisions and follow-up actions from the last meeting.",
        category: "Work"
    }
];

async function seedDatabase() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is not set. Add it to your .env file.");
        }

        await mongoose.connect(process.env.MONGODB_URI);
        await Note.insertMany(sampleNotes);
        console.log(`Inserted ${sampleNotes.length} sample notes.`);
    } catch (error) {
        console.error("Failed to seed notes:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedDatabase();
