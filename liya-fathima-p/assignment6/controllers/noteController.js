const Note = require("../models/Note");

const handleError = (res, error) => {
    console.error(error);

    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({ message: error.message });
    }

    return res.status(500).json({ message: "Internal server error" });
};

const getAllNotes = async (req, res) => {
    try {
        const category = req.query.category;
        if (category !== undefined && typeof category !== "string") {
            return res.status(400).json({ message: "Category must be a single value" });
        }
        const filter = category === undefined ? {} : { category };
        const notes = await Note.find(filter);
        return res.status(200).json(notes);
    } catch (error) {
        return handleError(res, error);
    }
};

const getNoteById = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }
        return res.status(200).json(note);
    } catch (error) {
        return handleError(res, error);
    }
};

const createNote = async (req, res) => {
    const { title, content, category } = req.body || {};
    if (typeof title !== "string" || !title.trim() || typeof content !== "string" || !content.trim()) {
        return res.status(400).json({ message: "Title and content are required" });
    }

    try {
        const note = new Note({ title, content, category });
        await note.save();
        return res.status(201).json(note);
    } catch (error) {
        return handleError(res, error);
    }
};

const updateNote = async (req, res) => {
    const { title, content, category } = req.body || {};
    if (typeof title !== "string" || !title.trim() || typeof content !== "string" || !content.trim()) {
        return res.status(400).json({ message: "Title and content are required" });
    }

    const update = { title, content };
    if (category !== undefined) {
        update.category = category;
    }

    try {
        const note = await Note.findByIdAndUpdate(req.params.id, update, {
            new: true,
            runValidators: true
        });
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }
        return res.status(200).json(note);
    } catch (error) {
        return handleError(res, error);
    }
};

const deleteNote = async (req, res) => {
    try {
        const note = await Note.findByIdAndDelete(req.params.id);
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }
        return res.status(200).json({ message: "Note deleted successfully" });
    } catch (error) {
        return handleError(res, error);
    }
};

module.exports = {
    getAllNotes,
    getNoteById,
    createNote,
    updateNote,
    deleteNote
};