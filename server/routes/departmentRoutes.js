const express = require("express");
const router = express.Router();
const { createDepartment, getDepartments, getDepartmentById, updateDepartment, deleteDepartment, assignHOD, getAllHODs } = require("../controllers/departmentController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// CREATE
router.post("/", protect, adminOnly, createDepartment);

// GET ALL
router.get("/", protect, adminOnly, getDepartments);

// GET HOD LIST
router.get("/hods/list", protect, adminOnly, getAllHODs);

// GET SINGLE
router.get("/:id", protect, adminOnly, getDepartmentById);

// UPDATE
router.put("/:id", protect, adminOnly, updateDepartment);


// ASSIGN / CHANGE HOD
router.put("/:id/assign-hod", protect, adminOnly, assignHOD);

// DELETE
router.delete("/:id", protect, adminOnly, deleteDepartment);

module.exports = router;