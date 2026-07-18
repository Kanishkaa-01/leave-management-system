const Leave = require("../models/Leave");
const User = require("../models/User");
const mongoose = require("mongoose");

// ================= HOD ANALYTICS =================
exports.getHODAnalytics = async (req, res) => {
  try {
    if (req.user.role !== "hod") {
      return res.status(403).json({ message: "Access denied" });
    }

    const hod = await User.findById(req.user.id);
    const matchStage = { department: hod.department };

    // ================= MONTHLY TREND =================
    const monthlyTrend = await Leave.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { $month: "$fromDate" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // ================= TYPE DISTRIBUTION =================
    const typeDistribution = await Leave.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$leaveType",
          count: { $sum: 1 },
        },
      },
    ]);

    // ================= FACULTY-WISE =================
    const facultyWise = await Leave.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$faculty",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "faculty",
        },
      },
      { $unwind: "$faculty" },
      {
        $project: {
          name: "$faculty.name",
          count: 1,
        },
      },
    ]);

    // ================= DURATION ANALYSIS =================
    const leaves = await Leave.find(matchStage);

    const durationBuckets = {
      "1 day": 0,
      "2–3 days": 0,
      "4–7 days": 0,
      "7+ days": 0,
    };

    leaves.forEach((leave) => {
      const days =
        Math.ceil(
          (new Date(leave.toDate) - new Date(leave.fromDate)) /
            (1000 * 60 * 60 * 24)
        ) + 1;

      if (days === 1) durationBuckets["1 day"]++;
      else if (days <= 3) durationBuckets["2–3 days"]++;
      else if (days <= 7) durationBuckets["4–7 days"]++;
      else durationBuckets["7+ days"]++;
    });

    // ================= YEAR OVER YEAR =================
    const yearlyData = await Leave.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            year: { $year: "$fromDate" },
            month: { $month: "$fromDate" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    res.json({
      monthlyTrend,
      typeDistribution,
      facultyWise,
      durationBuckets,
      yearlyData,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= FACULTY ANALYTICS =================
exports.getFacultyAnalytics = async (req, res) => {
  try {
    if (req.user.role !== "faculty") {
      return res.status(403).json({ message: "Access denied" });
    }

    const facultyId = new mongoose.Types.ObjectId(req.user.id);

    // ================= TYPE BREAKDOWN =================
    const typeDistribution = await Leave.aggregate([
      { $match: { faculty: facultyId } },
      {
        $group: {
          _id: "$leaveType",
          count: { $sum: 1 },
        },
      },
    ]);

    // ================= YEARLY TREND =================
    const yearlyTrend = await Leave.aggregate([
      { $match: { faculty: facultyId } },
      {
        $group: {
          _id: { $month: "$fromDate" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // ================= TAKEN DAYS CALCULATION =================
    const approvedLeaves = await Leave.find({
      faculty: facultyId,
      status: "approved",
    });

    let takenDays = 0;

    approvedLeaves.forEach((leave) => {
      const days =
        Math.ceil(
          (new Date(leave.toDate) - new Date(leave.fromDate)) /
            (1000 * 60 * 60 * 24)
        ) + 1;

      takenDays += days;
    });

    // ================= REMAINING BALANCE =================
    const user = await User.findById(facultyId);

    const totalAllocated = Object.values(user.leaveBalance || {}).reduce(
      (sum, val) => sum + val,
      0
    );

    const remainingBalance = totalAllocated - takenDays;

    res.json({
      typeDistribution,
      yearlyTrend,
      leaveBalanceInfo: {
        takenDays,
        remainingBalance,
      },
    });
  } catch (error) {
    console.error("Faculty analytics error:", error);
    res.status(500).json({ message: error.message });
  }
};