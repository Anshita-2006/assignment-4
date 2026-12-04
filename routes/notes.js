const express = require("express");
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { authenticateToken } = require("../middleware/auth");
const activityEmitter = require("../events/activity");

const router = express.Router();
router.use(authenticateToken);

router.post("/", async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ message: "title and content are required" });

    const note = {
      title: String(title).trim(),
      content: String(content),
      ownerId: req.user._id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const result = await getDB().collection("notes").insertOne(note);
    activityEmitter.emit("note:created", { userId: req.user._id.toString(), title: note.title });
    return res.status(201).json({ message: "Note created", note: { ...note, _id: result.insertedId } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not create note" });
  }
});

router.get("/", async (req, res) => {
  const notes = await getDB().collection("notes")
    .find({ ownerId: req.user._id }).sort({ createdAt: -1 }).toArray();
  res.json({ count: notes.length, notes });
});

router.get("/:id", async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ message: "Invalid note id" });
  const note = await getDB().collection("notes").findOne({
    _id: new ObjectId(req.params.id), ownerId: req.user._id
  });
  if (!note) return res.status(404).json({ message: "Note not found" });
  res.json({ note });
});

router.put("/:id", async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ message: "Invalid note id" });
  const { title, content } = req.body;
  const updates = { updatedAt: new Date() };
  if (title !== undefined) updates.title = String(title).trim();
  if (content !== undefined) updates.content = String(content);
  const result = await getDB().collection("notes").findOneAndUpdate(
    { _id: new ObjectId(req.params.id), ownerId: req.user._id },
    { $set: updates }, { returnDocument: "after" }
  );
  if (!result) return res.status(404).json({ message: "Note not found" });
  res.json({ message: "Note updated", note: result });
});

router.delete("/:id", async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ message: "Invalid note id" });
  const result = await getDB().collection("notes").deleteOne({
    _id: new ObjectId(req.params.id), ownerId: req.user._id
  });
  if (!result.deletedCount) return res.status(404).json({ message: "Note not found" });
  res.json({ message: "Note deleted successfully" });
});

module.exports = router;
