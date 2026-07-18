const mongoose = require("mongoose");

const holidaySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
    type: {
      type: String,
      enum: ["Public", "Institutional", "Restricted"],
      default: "Public",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Holiday", holidaySchema);