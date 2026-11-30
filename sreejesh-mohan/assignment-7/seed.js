require('dotenv').config();
const mongoose = require('mongoose');
const Note = require('./models/Note');

const sampleNotes = [
  {
    title: 'Welcome to Notes API',
    content: 'This API is now powered by MongoDB and Mongoose for persistent storage.',
    category: 'General'
  },
  {
    title: 'Prepare Sprint Demo',
    content: 'Finalize API endpoint slides and test Postman collection before Friday review.',
    category: 'Work'
  },
  {
    title: 'Node.js & Mongoose Notes',
    content: 'Remember to always pass { new: true, runValidators: true } in findByIdAndUpdate.',
    category: 'Work'
  },
  {
    title: 'Weekend Grocery List',
    content: 'Buy coffee beans, oats, fresh fruit, and sparkling water.',
    category: 'Personal'
  },
  {
    title: 'Full-Stack App Idea',
    content: 'Build a markdown-based study tracker with tags, search, and reminders.',
    category: 'Ideas'
  },
  {
    title: 'Daily Reading Habit',
    content: 'Read 20 pages of technical or non-fiction material every evening.',
    category: 'Personal'
  }
];

const seedDatabase = async () => {
  try {
    if (!process.env.DB_URI) {
      throw new Error('DB_URI is missing in .env');
    }

    await mongoose.connect(process.env.DB_URI);
    console.log('Connected to MongoDB for seeding...');

    await Note.deleteMany({});
    const insertedNotes = await Note.insertMany(sampleNotes);
    console.log(`Seeded ${insertedNotes.length} sample notes successfully.`);
  } catch (err) {
    console.error('Database seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
  }
};

seedDatabase();
