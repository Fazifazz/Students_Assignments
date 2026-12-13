// controllers/noteController.js
// The logic for each endpoint. Data now lives in MongoDB (via the Note model).
// Every Mongoose call is async, so we use async/await inside try/catch.

const Note = require('../models/Note');
const { handleError, sendNotFound } = require('../utils/handleError');

// The allowed categories come from the schema, so the list is written in only one place
const ALLOWED_CATEGORIES = Note.schema.path('category').enumValues;

// The only fields a client may send. Anything else (like _id or createdAt) is ignored.
const ALLOWED_FIELDS = ['title', 'content', 'category'];

// Copies only the allowed fields that were actually sent with a value.
// null counts as "not sent" (Mongoose's enum check would let a null category through).
const pickAllowedFields = (body) => {
  const picked = {};
  ALLOWED_FIELDS.forEach((field) => {
    if (body && body[field] !== undefined && body[field] !== null) {
      picked[field] = body[field];
    }
  });
  return picked;
};

// ---------------------------------------------------------------
// GET /api/notes  ->  all notes, newest first
// Optional filter: GET /api/notes?category=Work
// ---------------------------------------------------------------
const getAllNotes = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};

    if (category !== undefined) {
      // Reject unknown categories with 400 and show the allowed values
      if (!ALLOWED_CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category '${category}'. Allowed values: ${ALLOWED_CATEGORIES.join(', ')}`,
        });
      }
      filter.category = category;
    }

    // Newest first. _id breaks ties between notes created in the same millisecond.
    const notes = await Note.find(filter).sort({ createdAt: -1, _id: -1 });

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes,
    });
  } catch (error) {
    handleError(res, error);
  }
};

// ---------------------------------------------------------------
// GET /api/notes/:id  ->  one note, or 404
// ---------------------------------------------------------------
const getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return sendNotFound(res, req.params.id);
    }

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    handleError(res, error);
  }
};

// ---------------------------------------------------------------
// POST /api/notes  ->  create a note (201), or 400 if invalid
// The schema checks title/content/category; a failure goes to handleError as a 400.
// ---------------------------------------------------------------
const createNote = async (req, res) => {
  try {
    const note = new Note(pickAllowedFields(req.body));
    await note.save(); // runs the schema validation, then writes to MongoDB

    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: note,
    });
  } catch (error) {
    handleError(res, error);
  }
};

// ---------------------------------------------------------------
// PUT /api/notes/:id  ->  update a note (partial updates allowed)
// ---------------------------------------------------------------
const updateNote = async (req, res) => {
  try {
    const body = pickAllowedFields(req.body);

    // At least one field must be sent
    if (Object.keys(body).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one field to update: title, content, or category',
      });
    }

    // new: true          -> return the updated note (not the old one)
    // runValidators: true -> apply the schema rules to the new values too
    const note = await Note.findByIdAndUpdate(req.params.id, body, {
      new: true,
      runValidators: true,
    });

    if (!note) {
      return sendNotFound(res, req.params.id);
    }

    res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      data: note,
    });
  } catch (error) {
    handleError(res, error);
  }
};

// ---------------------------------------------------------------
// DELETE /api/notes/:id  ->  remove a note, or 404
// ---------------------------------------------------------------
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);

    if (!note) {
      return sendNotFound(res, req.params.id);
    }

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
      data: note,
    });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  getAllNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
};
