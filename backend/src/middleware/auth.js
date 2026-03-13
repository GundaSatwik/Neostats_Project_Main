const jwt = require("jsonwebtoken");
const User = require("../models/User");

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing authorization header" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

function requireRole(roles) {
  const allowed = Array.isArray(roles) ? roles : [roles];
  return (req, res, next) => {
    if (!req.user || !allowed.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    return next();
  };
}

async function attachCurrentUser(req, res, next) {
  if (!req.user) return next();
  const fullUser = await User.findById(req.user.id).lean();
  if (!fullUser) return res.status(401).json({ message: "User not found" });
  req.currentUser = fullUser;
  return next();
}

module.exports = { authenticate, requireRole, attachCurrentUser };

