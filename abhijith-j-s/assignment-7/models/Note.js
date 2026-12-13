// models/Note.js
// The Note schema: describes what a note looks like in MongoDB,
// and the rules (validation) every note must follow.

const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'title is required'],
      trim: true, // removes spaces at the start and end, so "   " counts as empty
    },
    content: {
      type: String,
      required: [true, 'content is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: {
        values: ['General', 'Work', 'Personal', 'Ideas'],
        message: 'category must be one of: General, Work, Personal, Ideas',
      },
      default: 'General',
    },
    createdAt: {
      type: Date,
      default: Date.now, // the function itself is passed, so it runs for every new note
    },
  },
  {
    versionKey: false, // hides Mongoose's internal "__v" field so notes have exactly the fields above
  }
);

// MongoDB creates the "notes" collection (lowercase + plural of "Note")
module.exports = mongoose.model('Note', noteSchema);
