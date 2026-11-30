const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
    },
    content: {
      type: String,
      required: [true, "Content is required"],
    },
    category: {
      type: String,
      enum: {
        values: ["General", "Work", "Personal", "Ideas"],
        message: "{VALUE} is not a valid category",
      },
      default: "General",
    },
  },
  { timestamps: true },
);

const Note = mongoose.model("Note", noteSchema);

module.exports = Note;
