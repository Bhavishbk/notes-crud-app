const express = require("express");
const Message = require("../models/Message");

const router = express.Router();

// Create a message
router.post("/", async (req, res) => {
  try {
    const { text, category, priority, tags } = req.body;
    const message = new Message({ 
      text, 
      category: category || "personal",
      priority: priority || "medium",
      tags: tags || []
    });
    await message.save();
    res.json(message);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all messages with optional filters and search
router.get("/", async (req, res) => {
  try {
    const { search, category, priority, sortBy } = req.query;
    let query = {};

    // Search by text
    if (search) {
      query.text = { $regex: search, $options: "i" };
    }

    // Filter by category
    if (category && category !== "all") {
      query.category = category;
    }

    // Filter by priority
    if (priority && priority !== "all") {
      query.priority = priority;
    }

    let messages = await Message.find(query);

    // Sort messages
    if (sortBy === "priority") {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      messages.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    } else if (sortBy === "newest") {
      messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === "oldest") {
      messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }

    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get stats
router.get("/stats/dashboard", async (req, res) => {
  try {
    const total = await Message.countDocuments();
    const byCategory = await Message.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } }
    ]);
    const byPriority = await Message.aggregate([
      { $group: { _id: "$priority", count: { $sum: 1 } } }
    ]);
    const completed = await Message.countDocuments({ completed: true });

    res.json({
      total,
      completed,
      pending: total - completed,
      byCategory,
      byPriority
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a message
router.put("/:id", async (req, res) => {
  try {
    const { text, category, priority, tags, completed } = req.body;
    const updated = await Message.findByIdAndUpdate(
      req.params.id,
      { 
        text, 
        category, 
        priority, 
        tags, 
        completed,
        updatedAt: new Date()
      },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a message
router.delete("/:id", async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle completion status
router.patch("/:id/toggle", async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    message.completed = !message.completed;
    await message.save();
    res.json(message);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;