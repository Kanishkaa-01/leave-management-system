const express = require("express");
const router = express.Router();
const holidayController = require("../controllers/holidayController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.post("/", protect, adminOnly, holidayController.createHoliday);
router.get("/", protect, holidayController.getHolidays);
router.delete("/:id", protect, adminOnly, holidayController.deleteHoliday);

module.exports = router;