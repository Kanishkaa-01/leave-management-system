const express = require("express");
const path = require("path");
const multer = require("multer");

const {
  applyLeave,
  updateLeaveStatus,
  getMyLeaves,
  getAllLeaves,
  getPendingLeaves,
  getLeaveStats,
  cancelLeave,
  getLeaveHistory,
  previewWorkingDays,
  getLeaveCalendar,
  getRecentLeaves,
  getAllLeavesAdmin, 
  getTodayLeavesAdmin,
  getMonthlyReport,
  getFacultySummary,
} = require("../controllers/leaveController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

/* ================== MULTER CONFIG ================== */

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(
      null,
      Date.now() +
        "-" +
        Math.round(Math.random() * 1e9) +
        path.extname(file.originalname)
    );
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|jpg|jpeg|png/;
  const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedTypes.test(file.mimetype);

  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF, JPG, PNG files allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

/* ================== ROUTES ================== */
// ================= FACULTY =================

// Apply leave
router.post(
  "/apply",
  protect,
  authorizeRoles("faculty"),
  upload.single("document"),
  applyLeave
);

// View own leaves
router.get("/my", protect, authorizeRoles("faculty"), getMyLeaves);

// Cancel leave
router.put("/cancel/:id", protect, authorizeRoles("faculty"), cancelLeave);

// ================= HOD / ADMIN =================

// View all leaves (basic)
router.get("/all", protect, authorizeRoles("hod", "admin"), getAllLeaves);

// View pending leaves
router.get(
  "/pending",
  protect,
  authorizeRoles("hod", "admin"),
  getPendingLeaves
);

// Approve / Reject leave
router.put(
  "/update/:id",
  protect,
  authorizeRoles("hod", "admin"),
  updateLeaveStatus
);

// Dashboard stats
router.get("/stats", protect, authorizeRoles("hod", "admin"), getLeaveStats);

// Recent leaves
router.get("/recent", protect, authorizeRoles("hod", "admin"), getRecentLeaves);

// Calendar view
router.get(
  "/calendar",
  protect,
  authorizeRoles("hod", "admin"),
  getLeaveCalendar
);

// Leave history
router.get(
  "/history/:id",
  protect,
  authorizeRoles("faculty", "hod", "admin"),
  getLeaveHistory
);

// Today's leaves admin view
router.get(
  "/today",
  protect,
  authorizeRoles("admin"),
  getTodayLeavesAdmin
);

// Preview working days
router.post("/preview-days", protect, previewWorkingDays);

// ================= ADMIN LEAVE REGISTER  =================

// Advanced Leave Records 
router.get(
  "/admin/all",
  protect,
  authorizeRoles("admin"),
  getAllLeavesAdmin
);

// Today's leaves (Admin view)
router.get(
  "/admin/today",
  protect,
  authorizeRoles("admin"),
  getTodayLeavesAdmin
);

// ADMIN - MONTHLY REPORT 
router.get(
  "/admin/monthly-report",
  protect,
  authorizeRoles("admin"),
  getMonthlyReport
);

//ADMIN FACULTY SUMMARY
router.get(
  "/admin/faculty-summary",
  protect,
  authorizeRoles("admin"),
  getFacultySummary
);



module.exports = router;