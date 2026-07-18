const express = require("express");
const router = express.Router();

const { getAdminDashboard } = require("../controllers/adminController");
const adminUserController = require("../controllers/adminUserController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// ================= DASHBOARD =================
router.get("/dashboard", protect, adminOnly, getAdminDashboard);

// ================= USER MANAGEMENT (ADMIN ONLY) =================

// Create User (Admin creates HOD / Faculty / Admin)
router.post("/users", protect, adminOnly, adminUserController.createUser);

// Get All Users
router.get("/users", protect, adminOnly, adminUserController.getAllUsers);

// Get User by ID
router.get("/users/:id", protect, adminOnly, adminUserController.getUserById);

// Update User
router.put("/users/:id", protect, adminOnly, adminUserController.updateUser);

// Delete User
router.delete("/users/:id", protect, adminOnly, adminUserController.deleteUser);

module.exports = router;