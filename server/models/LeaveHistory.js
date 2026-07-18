const mongoose = require("mongoose");

const leaveHistorySchema = new mongoose.Schema(
  {
    leave: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Leave",
      required: true,
    },
    action: {
      type: String,
      enum: ["applied", "approved", "rejected", "cancelled"],
      required: true,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    remarks: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("LeaveHistory", leaveHistorySchema);
