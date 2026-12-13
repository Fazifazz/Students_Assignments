// seed.js
// Fills the database with sample notes. Run it with: npm run seed
// WARNING: it deletes every existing note first, so only run it when you want a fresh start.

require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const Note = require('./models/Note');

// Sample notes: all four categories are used
const sampleNotes = [
  {
    title: 'Welcome to Notes API',
    content: 'This note was loaded by seed.js and is stored in MongoDB.',
    category: 'General',
  },
  {
    title: 'Library Card Renewal',
    content: 'Renew the library card before the end of the month. Bring photo ID.',
    category: 'General',
  },
  {
    title: 'Sprint Planning Prep',
    content: 'List the top 5 backlog items and estimate each one before Monday 10 AM.',
    category: 'Work',
  },
  {
    title: 'Client Demo Checklist',
    content: 'Test the login flow, prepare 3 sample accounts, and charge the laptop.',
    category: 'Work',
  },
  {
    title: 'Grocery List',
    content: 'Milk, eggs, bread, bananas, and spinach.',
    category: 'Personal',
  },
  {
    title: 'Weekend Hike',
    content: 'Pack water, snacks, and a rain jacket. Meet at the trailhead at 7 AM.',
    category: 'Personal',
  },
  {
    title: 'App Idea: Habit Tracker',
    content: 'A simple app that shows a streak calendar and sends one reminder per day.',
    category: 'Ideas',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Note.deleteMany({}); // clear the notes collection
    await Note.insertMany(sampleNotes); // insert all sample notes

    const count = await Note.countDocuments();
    console.log(`Seed complete: ${count} notes are now in the database`);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exitCode = 1; // report failure, but still disconnect below
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
