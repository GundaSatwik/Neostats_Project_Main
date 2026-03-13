const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();
const PORT = process.env.BACKEND_PORT || 4000;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Models
const User = require("./src/models/User");

// Middleware
const { authenticate } = require("./src/middleware/auth");

// Routes
const authRoutes = require("./src/routes/auth");
const caseRoutes = require("./src/routes/cases");
const pollRoutes = require("./src/routes/polls");
const publicRoutes = require("./src/routes/public");
const analyticsRoutes = require("./src/routes/analytics");

app.use("/api/auth", authRoutes);
app.use("/api/cases", authenticate, caseRoutes);
app.use("/api/polls", authenticate, pollRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/analytics", authenticate, analyticsRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

async function start() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error("MONGODB_URI is not set");
    }
    await mongoose.connect(mongoUri);

    // Seed an initial admin if none exists
    const adminExists = await User.findOne({ role: "admin" });
    if (!adminExists) {
      await User.createInitialAdmin();
    }

    // Start escalation scheduler
    require("./src/jobs/escalations");

    app.listen(PORT, () => {
      console.log(`NeoConnect backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();

