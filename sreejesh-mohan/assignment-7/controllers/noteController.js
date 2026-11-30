const Note = require('../models/Note');

// @desc    Get all notes (with optional ?category= filter)
// @route   GET /api/notes
const getAllNotes = async (req, res, next) => {
  try {
    const filter = req.query.category ? { category: req.query.category } : {};
    const notes = await Note.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get a single note by ID
// @route   GET /api/notes/:id
const getNoteById = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      const err = new Error(`Note with id ${req.params.id} not found`);
      err.statusCode = 404;
      return next(err);
    }

    res.status(200).json({
      success: true,
      data: note
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a new note
// @route   POST /api/notes
const createNote = async (req, res, next) => {
  try {
    const { title, content, category } = req.body || {};

    const note = new Note({
      title,
      content,
      category
    });

    const newNote = await note.save();

    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: newNote
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a note by ID
// @route   PUT /api/notes/:id
const updateNote = async (req, res, next) => {
  try {
    const { title, content, category } = req.body || {};
    const updates = {};

    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (category !== undefined) updates.category = category;

    const updatedNote = await Note.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedNote) {
      const err = new Error(`Note with id ${req.params.id} not found`);
      err.statusCode = 404;
      return next(err);
    }

    res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      data: updatedNote
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a note by ID
// @route   DELETE /api/notes/:id
const deleteNote = async (req, res, next) => {
  try {
    const deletedNote = await Note.findByIdAndDelete(req.params.id);

    if (!deletedNote) {
      const err = new Error(`Note with id ${req.params.id} not found`);
      err.statusCode = 404;
      return next(err);
    }

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
      data: deletedNote
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote
};
