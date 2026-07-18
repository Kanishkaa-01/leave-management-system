const User = require("../models/User");
const Department = require("../models/Department");
const Leave = require("../models/Leave");

exports.getAdminDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalDepartments = await Department.countDocuments();
    const totalLeaves = await Leave.countDocuments();

    const pending = await Leave.countDocuments({ status: "pending" });
    const approved = await Leave.countDocuments({ status: "approved" });
    const rejected = await Leave.countDocuments({ status: "rejected" });

    res.status(200).json({
      totalUsers,
      totalDepartments,
      totalLeaves,
      pending,
      approved,
      rejected,
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error);
    res.status(500).json({
      message: "Failed to fetch admin dashboard data",
    });
  }
};