const mongoose = require("mongoose");

const CASE_STATUS = [
  "new",
  "assigned",
  "in_progress",
  "pending",
  "resolved",
  "escalated",
];

const caseSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ["Safety", "Policy", "Facilities", "HR", "Other"],
      required: true,
    },
    department: { type: String, required: true },
    location: { type: String, required: true },
    severity: { type: String, enum: ["Low", "Medium", "High"], required: true },
    isAnonymous: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: { type: String, enum: CASE_STATUS, default: "new" },
    notes: [
      {
        author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        message: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    attachmentPath: { type: String },
    lastResponseAt: { type: Date },
    assignedAt: { type: Date },
    escalatedAt: { type: Date },
  },
  { timestamps: true }
);

caseSchema.statics.generateTrackingId = async function generateTrackingId() {
  const year = new Date().getFullYear();
  const prefix = `NEO-${year}-`;

  const lastCase = await this.findOne({ trackingId: new RegExp(`^${prefix}`) })
    .sort({ trackingId: -1 })
    .lean();

  let nextNumber = 1;
  if (lastCase && lastCase.trackingId) {
    const numericPart = parseInt(lastCase.trackingId.slice(prefix.length), 10);
    if (!Number.isNaN(numericPart)) {
      nextNumber = numericPart + 1;
    }
  }

  const padded = String(nextNumber).padStart(3, "0");
  return `${prefix}${padded}`;
};

module.exports = mongoose.model("Case", caseSchema);
module.exports.CASE_STATUS = CASE_STATUS;

