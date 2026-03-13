const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, isActive: true });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const passwordOk = await user.comparePassword(password);
    if (!passwordOk) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const payload = { id: user._id, role: user.role, name: user.name };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "8h",
    });

    return res.json({ token, user: payload });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ message: "Login failed" });
  }
});

// Admin: create user
router.post(
  "/users",
  authenticate,
  requireRole("admin"),
  async (req, res) => {
    try {
      const { name, email, password, role, department } = req.body;
      if (!name || !email || !password || !role) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ message: "User already exists" });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({
        name,
        email,
        passwordHash,
        role,
        department,
      });

      return res.status(201).json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      return res.status(500).json({ message: "Failed to create user" });
    }
  }
);

// Admin & Secretariat: list users (optionally filtered by role)
router.get(
  "/users",
  authenticate,
  requireRole(["admin", "secretariat"]),
  async (req, res) => {
    const { role } = req.query;
    const filter = { isActive: true };
    if (role) {
      filter.role = role;
    }

    const users = await User.find(filter)
      .select("name email role department")
      .sort({ role: 1, name: 1 })
      .lean();

    res.json(users);
  }
);

router.get("/me", authenticate, async (req, res) => {
  const user = await User.findById(req.user.id).select("-passwordHash").lean();
  if (!user) return res.status(404).json({ message: "User not found" });
  return res.json(user);
});

module.exports = router;

