const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Case = require("../models/Case");
const MeetingMinute = require("../models/MeetingMinute");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();

const minutesUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join(__dirname, "..", "..", "uploads", "minutes");
      try {
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
      } catch (err) {
        return cb(err);
      }
      return cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const name = `minutes-${Date.now()}${ext}`;
      cb(null, name);
    },
  }),
});

// Quarterly digest: summaries of resolved cases
router.get("/digest", async (req, res) => {
  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

  const cases = await Case.find({
    status: "resolved",
    updatedAt: { $gte: threeMonthsAgo },
  })
    .sort({ updatedAt: -1 })
    .select("trackingId title department category updatedAt")
    .lean();

  res.json(cases);
});

// Impact tracking: what was raised -> action -> change
router.get("/impact", async (req, res) => {
  const cases = await Case.find({ status: "resolved" })
    .sort({ updatedAt: -1 })
    .select("trackingId title department category notes updatedAt")
    .lean();

  const impact = cases.map((c) => {
    const latestNote =
      Array.isArray(c.notes) && c.notes.length
        ? c.notes[c.notes.length - 1].message
        : "Action taken - see details with Secretariat";

    return {
      trackingId: c.trackingId,
      raised: c.title,
      department: c.department,
      category: c.category,
      actionTaken: latestNote,
      updatedAt: c.updatedAt,
    };
  });

  res.json(impact);
});

// Minutes archive: searchable list of uploaded PDFs
router.get("/minutes", async (req, res) => {
  const { q } = req.query;
  const filter = {};
  if (q) {
    filter.$or = [
      { title: new RegExp(q, "i") },
      { filePath: new RegExp(q, "i") },
    ];
  }
  const minutes = await MeetingMinute.find(filter)
    .sort({ meetingDate: -1 })
    .lean();
  res.json(minutes);
});

// Secretariat / Management: upload meeting minutes (PDF)
router.post(
  "/minutes",
  authenticate,
  requireRole(["secretariat", "admin"]),
  minutesUpload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "File is required" });
      }
      const { title, meetingDate } = req.body;
      if (!title) {
        return res.status(400).json({ message: "Title is required" });
      }

      const doc = await MeetingMinute.create({
        title,
        meetingDate: meetingDate ? new Date(meetingDate) : undefined,
        filePath: `/uploads/minutes/${req.file.filename}`,
        uploadedBy: req.user.id,
      });

      return res.status(201).json(doc);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      return res.status(500).json({ message: "Failed to upload minutes" });
    }
  }
);

module.exports = router;

