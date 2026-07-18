const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    // Who receives the notification
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Display message 
    message: {
      type: String,
      required: true,
    },

    // Structured Leave Data 
    title: {
      type: String,
      default: "Leave Update",
    },

    leaveType: {
      type: String,
    },

    fromDate: {
      type: Date,
    },

    toDate: {
      type: Date,
    },

    status: {
      type: String,
      enum: ["approved", "rejected", "applied", "cancelled"],
    },

    // Notification category
    type: {
      type: String,
      enum: [
        "leave_applied",
        "leave_approved",
        "leave_rejected",
        "leave_cancelled",
      ],
    },

    // Reference to related Leave document
    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Leave",
    },

    // Read status
    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);