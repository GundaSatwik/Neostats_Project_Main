const mongoose = require("mongoose");

const meetingMinuteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    meetingDate: { type: Date },
    filePath: { type: String, required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MeetingMinute", meetingMinuteSchema);

