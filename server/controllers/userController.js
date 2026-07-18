const User = require("../models/User");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

// ================= GET PROFILE =================
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate("department", "name code description")
      .populate("reportingTo", "name role");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const totalFaculty = await User.countDocuments({
      department: user.department?._id,
      role: "faculty",
    });

    res.json({
      ...user.toJSON(),
      totalFaculty,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ================= UPDATE PROFILE =================
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (req.body.name) user.name = req.body.name.trim();
    if (req.body.employeeId) user.employeeId = req.body.employeeId;
    if (req.body.designation) user.designation = req.body.designation;
    if (req.body.qualification) user.qualification = req.body.qualification;
    if (req.body.employmentType) user.employmentType = req.body.employmentType;
    if (req.body.dateOfJoining) user.dateOfJoining = new Date(req.body.dateOfJoining);
    if (req.body.dob) user.dob = new Date(req.body.dob);
    if (req.body.gender) user.gender = req.body.gender;
    if (req.body.maritalStatus) user.maritalStatus = req.body.maritalStatus;
    if (req.body.bloodGroup) user.bloodGroup = req.body.bloodGroup;
    if (req.body.phone) user.phone = req.body.phone;
    if (req.body.address) user.address = req.body.address;
    if (req.body.city) user.city = req.body.city;
    if (req.body.state) user.state = req.body.state;
    if (req.body.highestQualification) user.highestQualification = req.body.highestQualification;
    if (req.body.specialization) user.specialization = req.body.specialization;
    if (req.body.teachingExperience) user.teachingExperience = req.body.teachingExperience;
    if (req.body.academicBio) user.academicBio = req.body.academicBio;
    if (req.body.officeLocation) user.officeLocation = req.body.officeLocation;
    if (req.body.officeHours) user.officeHours = req.body.officeHours;
    if (req.body.officeContact) user.officeContact = req.body.officeContact;

    await user.save();

    const updatedUser = await User.findById(user._id)
      .populate("department", "name code description")
      .populate("reportingTo", "name")
      .select("-password");

    res.json(updatedUser);
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

// ================= CHANGE PASSWORD =================
exports.changePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    // ================= VALIDATIONS =================

    // Check empty fields
    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Password length validation
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          "New password must be at least 6 characters long",
      });
    }

    // Confirm password validation
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    // Prevent same old/new password
    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message:
          "New password cannot be the same as current password",
      });
    }

    // ================= FIND USER =================

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // ================= VERIFY CURRENT PASSWORD =================

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // ================= HASH NEW PASSWORD =================

    const salt = await bcrypt.genSalt(10);

    user.password = await bcrypt.hash(
      newPassword,
      salt
    );

    await user.save();

    // ================= SUCCESS RESPONSE =================

    res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });

  } catch (error) {
    console.error("Change Password Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ================= GET FACULTY (HOD Department Only) =================
exports.getDepartmentFaculty = async (req, res) => {
  try {
    if (req.user.role !== "hod")
      return res.status(403).json({ message: "Access denied" });

    const hod = await User.findById(req.user.id);

    const faculty = await User.find({
      department: hod.department,
      role: "faculty",
    })
      .populate("department", "name")
      .select("-password");

    res.json({ faculty });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= ADD FACULTY =================
exports.addFaculty = async (req, res) => {
  try {
    if (req.user.role !== "hod") {
      return res.status(403).json({ message: "Access denied" });
    }

    const hod = await User.findById(req.user.id);

    const {
      name,
      email,
      phone,
      employeeId,
      designation,
      qualification,
      employmentType,
      dateOfJoining,
      password,
      status,
      leaveBalance,
    } = req.body;

    if (!name || !email || !password || !employeeId) {
      return res.status(400).json({
        message: "Name, Email, Employee ID and Password are required",
      });
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const existingEmployeeId = await User.findOne({ employeeId });
    if (existingEmployeeId) {
      return res.status(400).json({ message: "Employee ID already exists" });
    }

    const newFaculty = await User.create({
      name: name.trim(),
      email: email.trim(),
      phone,
      employeeId: employeeId.trim(),
      designation,
      qualification,
      employmentType,
      dateOfJoining: dateOfJoining ? new Date(dateOfJoining) : null,
      department: hod.department,
      reportingTo: hod._id,
      role: "faculty",
      password: password, 
      status: status || "Active",
      leaveBalance: {
        casual: leaveBalance?.casual ?? 0,
        sick: leaveBalance?.sick ?? 0,
        earned: leaveBalance?.earned ?? 0,
        duty: leaveBalance?.duty ?? 0,
        maternity: leaveBalance?.maternity ?? 0,
        paternity: leaveBalance?.paternity ?? 0,
        lwp: leaveBalance?.lwp ?? 0,
      },
    });

    const safeFaculty = await User.findById(newFaculty._id).select("-password");

    res.status(201).json({
      message: "Faculty created successfully",
      faculty: safeFaculty,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= UPDATE FACULTY =================
exports.updateFaculty = async (req, res) => {
  try {
    if (req.user.role !== "hod")
      return res.status(403).json({ message: "Access denied" });

    const hod = await User.findById(req.user.id);
    const faculty = await User.findById(req.params.id);

    if (!faculty || faculty.role !== "faculty")
      return res.status(404).json({ message: "Faculty not found" });

    if (!faculty.department.equals(hod.department))
      return res.status(403).json({ message: "Unauthorized department access" });

    // ===== UPDATE BASIC FIELDS =====
    faculty.name        = req.body.name        ?? faculty.name;
    faculty.email       = req.body.email       ?? faculty.email;
    faculty.phone       = req.body.phone       ?? faculty.phone;
    faculty.designation = req.body.designation ?? faculty.designation;
    faculty.status      = req.body.status      ?? faculty.status;

    if (req.body.employeeId) {
      // Make sure no other faculty already has this employeeId
      const duplicate = await User.findOne({
        employeeId: req.body.employeeId,
        _id: { $ne: faculty._id },
      });
      if (duplicate) {
        return res.status(400).json({ message: "Employee ID already in use by another user" });
      }
      faculty.employeeId = req.body.employeeId.trim();
    }

    if (req.body.password) {
      faculty.password = req.body.password;
    }

    if (req.body.leaveBalance) {
      faculty.leaveBalance = req.body.leaveBalance;
    }

    await faculty.save();

    const safeFaculty = await User.findById(faculty._id).select("-password");

    res.json({
      message: "Faculty updated successfully",
      faculty: safeFaculty,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= SOFT DELETE FACULTY =================
exports.deleteFaculty = async (req, res) => {
  try {
    if (req.user.role !== "hod")
      return res.status(403).json({ message: "Access denied" });

    const hod = await User.findById(req.user.id);
    const faculty = await User.findById(req.params.id);

    if (!faculty || faculty.role !== "faculty")
      return res.status(404).json({ message: "Faculty not found" });

    if (!faculty.department.equals(hod.department))
      return res.status(403).json({ message: "Unauthorized department access" });

    faculty.status = "Inactive";
    await faculty.save();

    res.json({ message: "Faculty marked as Inactive" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET ALL USERS (ADMIN) =================
exports.getAllUsers = async (req, res) => {
  try {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Access denied" });

    const users = await User.find()
      .populate("department", "name")
      .select("-password");

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= CREATE USER (ADMIN) =================
exports.createUser = async (req, res) => {
  try {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Access denied" });

    const { name, email, password, role, department, status } = req.body;

    if (!name || !email || !password || !role)
      return res.status(400).json({ message: "Missing required fields" });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email already exists" });

    const newUser = await User.create({
      name,
      email,
      password: password, // plain text — model will hash it
      role,
      department: department || null,
      status: status || "Active",
    });

    res.status(201).json({
      message: "User created successfully",
      user: newUser,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= DEACTIVATE USER (ADMIN) =================
exports.deactivateUser = async (req, res) => {
  try {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Access denied" });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.status = "Inactive";
    await user.save();

    res.json({ message: "User deactivated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET FACULTY BY DEPARTMENT (ADMIN) =================
exports.getFacultyByDepartment = async (req, res) => {
  try {
    const users = await User.find({
      department: req.params.id,
      role: "faculty",
    })
      .populate("department", "name")
      .select("-password");

    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= UPDATE PASSWORD =================
exports.updatePassword = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    const isMatch = await bcrypt.compare(
      req.body.currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password = req.body.newPassword;
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};