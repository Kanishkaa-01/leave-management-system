const express = require("express");
const router = express.Router();
const { getHODAnalytics } = require("../controllers/reportAnalyticsController");
const { protect } = require("../middleware/authMiddleware");

router.get("/hod", protect, getHODAnalytics);

module.exports = router;