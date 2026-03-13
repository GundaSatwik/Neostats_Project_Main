const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const USER_ROLES = ["staff", "secretariat", "case_manager", "admin"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: USER_ROLES, required: true },
    department: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.statics.createInitialAdmin = async function createInitialAdmin() {
  const adminEmail = process.env.INIT_ADMIN_EMAIL || "admin@neoconnect.local";
  const adminPassword = process.env.INIT_ADMIN_PASSWORD || "admin123";

  const existing = await this.findOne({ email: adminEmail });
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  const admin = await this.create({
    name: "System Admin",
    email: adminEmail,
    passwordHash,
    role: "admin",
    department: "IT",
  });

  // eslint-disable-next-line no-console
  console.log(
    `Seeded initial admin: ${adminEmail} / ${adminPassword} (please change in production)`
  );

  return admin;
};

module.exports = mongoose.model("User", userSchema);
module.exports.USER_ROLES = USER_ROLES;

