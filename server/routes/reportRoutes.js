const express = require("express");
const router = express.Router();
const { exportLeaveReport } = require("../controllers/reportController");
const { protect } = require("../middleware/authMiddleware");
const { getFacultyAnalytics } = require("../controllers/reportAnalyticsController");

router.get("/leaves", protect, exportLeaveReport);
router.get("/analytics/faculty", protect, getFacultyAnalytics);

module.exports = router;

