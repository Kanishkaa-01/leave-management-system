const express = require("express");
const router = express.Router();
const { getProfile, updateProfile, changePassword, getDepartmentFaculty, addFaculty, updateFaculty, deleteFaculty, updatePassword, getFacultyByDepartment } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// ================= PROFILE ROUTES =================
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);
router.put("/update-password", protect, updatePassword);

// ================= HOD FACULTY MANAGEMENT =================
router.get("/faculty", protect, authorizeRoles("hod"), getDepartmentFaculty);
router.post("/faculty", protect, authorizeRoles("hod"), addFaculty);
router.put("/faculty/:id", protect, authorizeRoles("hod"), updateFaculty);
router.delete("/faculty/:id", protect, authorizeRoles("hod"), deleteFaculty);

// ================= ADMIN DEPARTMENT FACULTY =================
router.get("/department/:id", protect, authorizeRoles("admin"), getFacultyByDepartment);

module.exports = router;