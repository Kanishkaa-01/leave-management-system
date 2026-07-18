const Department = require("../models/Department");
const User = require("../models/User");
const Leave = require("../models/Leave");

// ============================================
// CREATE DEPARTMENT
// ============================================
exports.createDepartment = async (req, res) => {
  try {
    const { name, description, code, status, hodName } = req.body;

    if (!name)
      return res.status(400).json({ message: "Department name required" });

    const existing = await Department.findOne({ name });
    if (existing)
      return res.status(400).json({ message: "Department already exists" });

    let hodUser = null;

    if (hodName && hodName.trim() !== "") {
      hodUser = await User.findOne({
        name: { $regex: `^${hodName.trim()}$`, $options: "i" },
        role: "hod",
      });

      if (!hodUser)
        return res.status(400).json({ message: "HOD not found with this name" });

      const alreadyAssigned = await Department.findOne({
        hod: hodUser._id,
      });

      if (alreadyAssigned)
        return res.status(400).json({
          message: "This HOD is already assigned to another department",
        });
    }

    const department = await Department.create({
      name,
      description,
      code,
      status: status || "Active",
      hod: hodUser ? hodUser._id : null,
    });

    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({ message: "Error creating department" });
  }
};

// ============================================
// GET ALL DEPARTMENTS (WITH ANALYTICS)
// ============================================
exports.getDepartments = async (req, res) => {
  try {
    const departments = await Department.find()
      .populate("hod", "name email");

    const enriched = await Promise.all(
      departments.map(async (dept) => {

        const facultyIds = await User.find({
          department: dept._id,
          role: "faculty",
        }).distinct("_id");

        const totalFaculty = facultyIds.length;

        const activeFaculty = await User.countDocuments({
          department: dept._id,
          role: "faculty",
          status: "Active",
        });

        const pendingLeaves = await Leave.countDocuments({
          status: "pending",
          faculty: { $in: facultyIds },
        });

        return {
          ...dept._doc,
          totalFaculty,
          activeFaculty,
          pendingLeaves,
        };
      })
    );

    res.json(enriched);

  } catch (error) {
    console.error("Department fetch error:", error);
    res.status(500).json({ message: "Error fetching departments" });
  }
};

// ============================================
// GET SINGLE DEPARTMENT DETAILS
// ============================================
exports.getDepartmentById = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id)
      .populate("hod", "name email");

    if (!dept)
      return res.status(404).json({ message: "Department not found" });

    const facultyList = await User.find({
      department: dept._id,
      role: "faculty",
    }).select("name email status leaveBalance");

    const facultyIds = facultyList.map(f => f._id);

    const leaveStats = {
      total: await Leave.countDocuments({
        faculty: { $in: facultyIds },
      }),
      pending: await Leave.countDocuments({
        status: "pending",
        faculty: { $in: facultyIds },
      }),
      approved: await Leave.countDocuments({
        status: "approved",
        faculty: { $in: facultyIds },
      }),
      rejected: await Leave.countDocuments({
        status: "rejected",
        faculty: { $in: facultyIds },
      }),
    };

    res.json({
      department: dept,
      facultyList,
      leaveStats,
    });

  } catch (error) {
    console.error("Department details error:", error);
    res.status(500).json({ message: "Error fetching department details" });
  }
};

// ============================================
// UPDATE DEPARTMENT
// ============================================
exports.updateDepartment = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept)
      return res.status(404).json({ message: "Department not found" });

    const { name, description, code, status } = req.body;

    if (name) dept.name = name;
    if (description) dept.description = description;
    if (code) dept.code = code;
    if (status) dept.status = status;

    await dept.save();

    res.json(dept);
  } catch (error) {
    res.status(500).json({ message: "Update failed" });
  }
};

// ============================================
// ASSIGN / CHANGE HOD
// ============================================
exports.assignHOD = async (req, res) => {
  try {
    const { hodName } = req.body;

    const dept = await Department.findById(req.params.id);
    if (!dept)
      return res.status(404).json({ message: "Department not found" });

    if (!hodName || hodName.trim() === "") {
      dept.hod = null;
      await dept.save();
      return res.json({ message: "HOD removed successfully" });
    }

    const hodUser = await User.findOne({
      name: { $regex: `^${hodName.trim()}$`, $options: "i" },
      role: "hod",
    });

    if (!hodUser)
      return res.status(400).json({ message: "HOD not found" });

    const alreadyAssigned = await Department.findOne({
      hod: hodUser._id,
      _id: { $ne: dept._id },
    });

    if (alreadyAssigned)
      return res.status(400).json({
        message: "This HOD is already assigned to another department",
      });

    dept.hod = hodUser._id;
    await dept.save();

    res.json({
      message: "HOD assigned successfully",
      department: dept,
    });

  } catch (error) {
    res.status(500).json({ message: "Failed to assign HOD" });
  }
};

// ============================================
// DELETE DEPARTMENT
// ============================================
exports.deleteDepartment = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept)
      return res.status(404).json({ message: "Department not found" });

    await dept.deleteOne();

    res.json({ message: "Department deleted successfully" });

  } catch (error) {
    res.status(500).json({ message: "Delete failed" });
  }
};

// ============================================
// GET ALL HOD USERS
// ============================================
exports.getAllHODs = async (req, res) => {
  try {
    const hods = await User.find({ role: "hod" })
      .select("name email");

    res.json(hods);

  } catch (error) {
    res.status(500).json({ message: "Failed to fetch HODs" });
  }
};