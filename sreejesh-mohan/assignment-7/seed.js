require('dotenv').config();
const mongoose = require('mongoose');
const Note = require('./models/Note');

const sampleNotes = [
  {
    title: 'Learn MongoDB Fundamentals',
    content: 'Practice collections, documents, insert, find, update with $set, and delete in mongosh.',
    category: 'General'
  },
  {
    title: 'Connect Notes API to Mongoose',
    content: 'Replace the in-memory array with Note model async queries and error handling.',
    category: 'Work'
  },
  {
    title: 'Sprint Review Preparation',
    content: 'Prepare Postman collection screenshots and verify API persistence after server restart.',
    category: 'Work'
  },
  {
    title: 'Weekend Reading List',
    content: 'Finish reading chapters on Node.js streams and database indexing.',
    category: 'Personal'
  },
  {
    title: 'Full-Stack Study Tracker Idea',
    content: 'Build a personal dashboard to track daily coding sessions and project milestones.',
    category: 'Ideas'
  }
];

async function seedNotes() {
  try {
    await mongoose.connect(process.env.DB_URI);
    console.log('Connected to MongoDB');

    // Clear existing notes so running seed.js again does not create duplicates
    await Note.deleteMany({});

    // Insert all sample notes (Mongoose validates each against noteSchema)
    const inserted = await Note.insertMany(sampleNotes);
    console.log(`Seeded ${inserted.length} sample notes successfully`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedNotes();
