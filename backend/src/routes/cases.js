const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const Case = require("../models/Case");
const { requireRole, attachCurrentUser } = require("../middleware/auth");

const router = express.Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join(__dirname, "..", "..", "uploads");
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
      const unique = Date.now();
      const ext = path.extname(file.originalname);
      cb(null, `case-${unique}${ext}`);
    },
  }),
});

// Create new case (staff)
router.post(
  "/",
  attachCurrentUser,
  upload.single("attachment"),
  async (req, res) => {
    try {
      const {
        title,
        description,
        category,
        department,
        location,
        severity,
        isAnonymous,
      } = req.body;

      if (!title || !description || !category || !department || !location) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const trackingId = await Case.generateTrackingId();

      const doc = await Case.create({
        trackingId,
        title,
        description,
        category,
        department,
        location,
        severity,
        isAnonymous: isAnonymous === "true" || isAnonymous === true,
        createdBy: isAnonymous ? undefined : req.user.id,
        status: "new",
        attachmentPath: req.file ? `/uploads/${req.file.filename}` : undefined,
      });

      return res.status(201).json(doc);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      return res.status(500).json({ message: "Failed to create case" });
    }
  }
);

// Secretariat inbox - all cases
router.get(
  "/inbox",
  requireRole(["secretariat", "admin"]),
  async (req, res) => {
    const cases = await Case.find()
      .sort({ createdAt: -1 })
      .populate("assignedTo", "name")
      .lean();
    res.json(cases);
  }
);

// Case manager assigned cases
router.get(
  "/my",
  requireRole(["case_manager"]),
  async (req, res) => {
    const cases = await Case.find({ assignedTo: req.user.id })
      .sort({ updatedAt: -1 })
      .lean();
    res.json(cases);
  }
);

// Secretariat: assign to case manager
router.patch(
  "/:id/assign",
  requireRole(["secretariat", "admin"]),
  async (req, res) => {
    const { caseManagerId } = req.body;
    if (!caseManagerId) {
      return res.status(400).json({ message: "caseManagerId is required" });
    }
    const updated = await Case.findByIdAndUpdate(
      req.params.id,
      {
        assignedTo: caseManagerId,
        status: "assigned",
        assignedAt: new Date(),
      },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Case not found" });
    return res.json(updated);
  }
);

// Case manager: update status, add note, close
router.patch(
  "/:id",
  requireRole(["case_manager", "secretariat", "admin"]),
  async (req, res) => {
    const { status, note } = req.body;
    const update = {};
    if (status) {
      update.status = status;
      if (["in_progress", "pending", "resolved"].includes(status)) {
        update.lastResponseAt = new Date();
      }
      if (status === "resolved") {
        update.escalatedAt = undefined;
      }
    }
    if (note) {
      update.$push = {
        notes: {
          author: req.user.id,
          message: note,
        },
      };
    }

    const updated = await Case.findByIdAndUpdate(req.params.id, update, {
      new: true,
    });
    if (!updated) return res.status(404).json({ message: "Case not found" });
    return res.json(updated);
  }
);

router.get("/:id", async (req, res) => {
  const c = await Case.findById(req.params.id)
    .populate("assignedTo", "name")
    .lean();
  if (!c) return res.status(404).json({ message: "Case not found" });
  return res.json(c);
});

module.exports = router;

