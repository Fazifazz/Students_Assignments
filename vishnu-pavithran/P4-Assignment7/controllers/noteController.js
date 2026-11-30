const Note = require("../models/notes");

//Get All Notes
const getNotes = async (req, res, next) => {
  try {
    //const filter = req.query.category ? { category: req.query.category } : {};
    const filter = req.query.category
      ? { category: new RegExp(`^${req.query.category}$`, "i") }
      : {};
    const notes = await Note.find(filter);
    res.status(200).json({ success: true, count: notes.length, data: notes });
  } catch (error) {
    next(error);
  }
};

// Get Notes by ID
const getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });
    }

    return res.status(200).json({ success: true, data: note });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/notes
const createNote = async (req, res, next) => {
  try {
    const newNote = await Note.create(req.body);
    // validates first
    res
      .status(201)
      .json({ success: true, message: "Note created", data: newNote });
  } catch (err) {
    next(err);
  }
};

//PUT - Update note - /api/notes/:id

const updateNote = async (req, res, next) => {
  try {
    const updated = await Note.findByIdAndUpdate(req.parms.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      const err = new Error("Note not found");
      err.statusCode = 404;
      return next(err);
    }
    res
      .status(200)
      .json({ success: true, message: "Note updated", data: updated });
  } catch (err) {
    next(err);
  }
};

//Delete notes

const deleteNote = async (req, res) => {
  const deleted = await Note.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: "User not found" });
  }
  res
    .status(200)
    .json({ success: true, message: "User deleted", data: deleted });
};

module.exports = {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
};
