const express = require("express");
const { v4: uuid } = require("uuid");
const Poll = require("../models/Poll");
const { requireRole } = require("../middleware/auth");

const router = express.Router();

// Secretariat: create poll
router.post("/", requireRole(["secretariat", "admin"]), async (req, res) => {
  try {
    const { question, options } = req.body;
    if (!question || !Array.isArray(options) || options.length < 2) {
      return res
        .status(400)
        .json({ message: "Question and at least two options are required" });
    }

    const normalizedOptions = options.map((label) => ({
      id: uuid(),
      label,
      votes: 0,
    }));

    const poll = await Poll.create({
      question,
      options: normalizedOptions,
      createdBy: req.user.id,
    });
    return res.status(201).json(poll);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ message: "Failed to create poll" });
  }
});

// List polls
router.get("/", async (req, res) => {
  const polls = await Poll.find().sort({ createdAt: -1 }).lean();
  res.json(polls);
});

// Vote in poll
router.post("/:id/vote", async (req, res) => {
  try {
    const { optionId } = req.body;
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: "Poll not found" });

    const alreadyVoted = poll.voters.some(
      (v) => v.toString() === req.user.id.toString()
    );
    if (alreadyVoted) {
      return res.status(400).json({ message: "You have already voted" });
    }

    const option = poll.options.find((o) => o.id === optionId);
    if (!option) {
      return res.status(400).json({ message: "Invalid option" });
    }
    option.votes += 1;
    poll.voters.push(req.user.id);
    await poll.save();

    return res.json(poll);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ message: "Failed to record vote" });
  }
});

module.exports = router;

