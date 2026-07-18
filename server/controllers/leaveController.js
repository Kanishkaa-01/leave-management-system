const Leave = require("../models/Leave");
const User = require("../models/User");
const LeaveHistory = require("../models/LeaveHistory");
const Notification = require("../models/Notification");
const Holiday = require("../models/Holiday");
const Department = require("../models/Department");
const nonDeductibleLeaves = ["duty", "lwp"];
const ExcelJS = require("exceljs");

// ================= WORKING DAY CALCULATOR =================
const calculateWorkingDays = async (startDate, endDate) => {
  if (startDate > endDate) return 0;

  let count = 0;

  const holidays = await Holiday.find({
    date: { $gte: startDate, $lte: endDate },
  });

  const holidayDates = new Set(
    holidays.map((h) => new Date(h.date).toDateString()),
  );

  let current = new Date(startDate);

  while (current <= endDate) {
    const isSunday = current.getDay() === 0;
    const isHoliday = holidayDates.has(current.toDateString());

    if (!isSunday && !isHoliday) {
      count++;
    }

    current.setDate(current.getDate() + 1);
  }

  return count;
};

// ================= REALTIME HELPER =================
const sendRealtimeNotification = async (req, notificationData) => {
  const io = req.app.get("io");
  const connectedUsers = req.app.get("connectedUsers");
  const notification = await Notification.create(notificationData);
  const socketId = connectedUsers.get(notificationData.recipient.toString());

  if (socketId) {
    io.to(socketId).emit("new_notification", notification);
  }

  return notification;
};

// ================= APPLY LEAVE =================
exports.applyLeave = async (req, res) => {
  try {
    const { leaveType, fromDate, toDate, reason, isHalfDay, halfDaySession } =
      req.body;

    const isHalfDayBool = isHalfDay === true || isHalfDay === "true";

    if (!leaveType || !fromDate || !toDate || !reason) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const start = new Date(fromDate);
    const end = new Date(toDate);

    if (start > end) {
      return res.status(400).json({
        message: "From date cannot be after To date",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      return res.status(400).json({
        message: "Cannot apply leave for past dates",
      });
    }

    const user = await User.findById(req.user.id);

    // Gender validation
    if (leaveType === "maternity" && user.gender !== "female") {
      return res.status(400).json({
        message: "Only female faculty can apply for maternity leave",
      });
    }

    if (leaveType === "paternity" && user.gender !== "male") {
      return res.status(400).json({
        message: "Only male faculty can apply for paternity leave",
      });
    }

    // HALF DAY VALIDATION
    if (isHalfDayBool) {
      if (start.toDateString() !== end.toDateString()) {
        return res.status(400).json({
          message: "Half day leave must be applied for a single day",
        });
      }

      if (!halfDaySession) {
        return res.status(400).json({
          message: "Select morning or afternoon session",
        });
      }
    }

    // OVERLAP VALIDATION
    const overlappingLeave = await Leave.findOne({
      faculty: req.user.id,
      status: { $in: ["pending", "approved"] },
      fromDate: { $lte: end },
      toDate: { $gte: start },
    });

    if (overlappingLeave) {
      return res.status(400).json({
        message: "Leave dates overlap with an existing leave",
      });
    }

    // WORKING DAY VALIDATION
    const workingDays = await calculateWorkingDays(start, end);

    if (!isHalfDayBool && workingDays <= 0) {
      return res.status(400).json({
        message: "Selected dates contain only Sundays or holidays",
      });
    }

    const leave = await Leave.create({
      faculty: req.user.id,
      department: user.department,
      leaveType,
      isHalfDay: isHalfDayBool,
      halfDaySession: isHalfDayBool ? halfDaySession : null,
      fromDate,
      toDate,
      reason,
      document: req.file ? req.file.filename : null,
    });

    await LeaveHistory.create({
      leave: leave._id,
      action: "applied",
      performedBy: req.user.id,
    });

    // Notify HOD
    const hodUsers = await User.find({
      role: "hod",
      department: user.department,
    });

    for (let hod of hodUsers) {
      await sendRealtimeNotification(req, {
        recipient: hod._id,
        message: `${user.name} applied for ${leaveType} leave`,
        type: "leave_applied",
        relatedId: leave._id,
      });
    }

    res.status(201).json({
      message: "Leave applied successfully",
      leave,
      workingDays: isHalfDayBool ? 0.5 : workingDays,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= PREVIEW WORKING DAYS =================
exports.previewWorkingDays = async (req, res) => {
  try {
    const { fromDate, toDate, leaveType, isHalfDay } = req.body;

    const isHalfDayBool = isHalfDay === true || isHalfDay === "true";

    if (!fromDate || !toDate || !leaveType) {
      return res.status(400).json({
        message: "From date, To date and Leave type are required",
      });
    }

    const start = new Date(fromDate);
    const end = new Date(toDate);

    if (start > end) {
      return res.status(400).json({
        message: "From date cannot be after To date",
      });
    }

    let workingDays;

    // HALF DAY FIRST
    if (isHalfDayBool) {
      if (start.toDateString() !== end.toDateString()) {
        return res.status(400).json({
          message: "Half day leave must be single day",
        });
      }

      workingDays = 0.5;
    } else {
      workingDays = await calculateWorkingDays(start, end);

      if (workingDays <= 0) {
        return res.status(400).json({
          message: "Selected dates contain only Sundays or holidays",
        });
      }
    }

    const user = await User.findById(req.user.id);

    // NON-DEDUCTIBLE (Duty & LWP)
    if (nonDeductibleLeaves.includes(leaveType?.toLowerCase())) {
      return res.json({
        workingDays,
        deductionAmount: 0,
        currentBalance: null,
        remainingBalance: null,
      });
    }

    const balanceMap = {
      casual: "casual",
      sick: "sick",
      earned: "earned",
      maternity: "maternity",
      paternity: "paternity",
      lwp: "lwp",
    };

    const balanceField = balanceMap[leaveType?.toLowerCase()];
    const currentBalance = user.leaveBalance?.[balanceField] ?? 0;

    const deductionAmount = workingDays;
    const remainingBalance = currentBalance - deductionAmount;

    res.json({
      workingDays,
      deductionAmount,
      currentBalance,
      remainingBalance,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= APPROVE / REJECT =================
exports.updateLeaveStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;

    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ message: "Leave not found" });
    }

    if (leave.status !== "pending") {
      return res.status(400).json({
        message: "Leave already processed",
      });
    }

    //  Ensure department always exists
    if (!leave.department) {
      const facultyUser = await User.findById(leave.faculty);
      leave.department = facultyUser?.department;
    }

    leave.status = status;
    leave.remarks = remarks;
    leave.approvedBy = req.user.id;

    // ================= APPROVAL LOGIC =================
    if (status === "approved") {
      if (nonDeductibleLeaves.includes(leave.leaveType?.toLowerCase())) {
        await leave.save();

        await LeaveHistory.create({
          leave: leave._id,
          action: status,
          performedBy: req.user.id,
          remarks,
        });

        await sendRealtimeNotification(req, {
          recipient: leave.faculty,
          message: `Your ${leave.leaveType} leave has been ${status}`,
          title: "Leave Status Update",
          leaveType: leave.leaveType,
          fromDate: leave.fromDate,
          toDate: leave.toDate,
          status: status,
          type: "leave_approved",
          relatedId: leave._id,
        });

        return res.json({
          message: `Leave ${status} successfully`,
          leave,
        });
      }
      const user = await User.findById(leave.faculty);

      const deductionAmount = leave.isHalfDay
        ? 0.5
        : await calculateWorkingDays(
            new Date(leave.fromDate),
            new Date(leave.toDate),
          );

      const balanceMap = {
        casual: "casual",
        sick: "sick",
        earned: "earned",
        maternity: "maternity",
        paternity: "paternity",
        lwp: "lwp",
      };

      const balanceField = balanceMap[leave.leaveType?.toLowerCase()];

      if (balanceField) {
        if ((user.leaveBalance?.[balanceField] ?? 0) < deductionAmount) {
          return res.status(400).json({
            message: `Insufficient ${leave.leaveType} leave balance`,
          });
        }

        user.leaveBalance[balanceField] -= deductionAmount;
        await user.save();
      }
    }

    await leave.save();

    await LeaveHistory.create({
      leave: leave._id,
      action: status,
      performedBy: req.user.id,
      remarks,
    });

    await sendRealtimeNotification(req, {
      recipient: leave.faculty,

      // REQUIRED FIELD
      message: `Your ${leave.leaveType} leave has been ${status}`,

      title: "Leave Status Update",
      leaveType: leave.leaveType,
      fromDate: leave.fromDate,
      toDate: leave.toDate,
      status: status,
      type: status === "approved" ? "leave_approved" : "leave_rejected",
      relatedId: leave._id,
    });
    res.json({
      message: `Leave ${status} successfully`,
      leave,
    });
  } catch (error) {
    console.error("Update Leave Error:", error);
    res.status(500).json({ message: error.message });
  }
};
// ================= CANCEL LEAVE =================
exports.cancelLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });

    if (leave.faculty.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You can cancel only your own leave" });
    }

    if (leave.status !== "pending") {
      return res
        .status(400)
        .json({ message: "Only pending leave can be cancelled" });
    }

    const user = await User.findById(req.user.id);

    leave.status = "cancelled";
    await leave.save();

    await LeaveHistory.create({
      leave: leave._id,
      action: "cancelled",
      performedBy: req.user.id,
    });

    const hodUsers = await User.find({
      role: "hod",
      department: user.department,
    });

    for (let hod of hodUsers) {
      await sendRealtimeNotification(req, {
        recipient: hod._id,
        message: `Leave cancelled by ${user.name}`,
        type: "leave_cancelled",
        relatedId: leave._id,
      });
    }

    res.json({
      message: "Leave cancelled successfully",
      leave,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// ================= GET MY LEAVES =================
exports.getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ faculty: req.user.id }).sort({
      createdAt: -1,
    });

    res.json({ count: leaves.length, leaves });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= GET ALL LEAVES =================
exports.getAllLeaves = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, status, department, type, fromDate, toDate } = req.query;

    let filter = {};

    // HOD department restriction
    if (req.user.role === "hod") {
      const hod = await User.findById(req.user.id);
      filter.department = hod.department;
    }

    // Status filter
    if (status) filter.status = status;

    // Department filter
    if (department) filter.department = department;

    // Type filter
    if (type) filter.leaveType = type;

    // Date overlap filter
    if (fromDate || toDate) {
      filter.$and = [];

      if (fromDate) {
        filter.$and.push({
          toDate: { $gte: new Date(fromDate) },
        });
      }

      if (toDate) {
        filter.$and.push({
          fromDate: { $lte: new Date(toDate) },
        });
      }
    }

    // PROPER SEARCH IMPLEMENTATION
    if (search) {
      const matchingUsers = await User.find({
        name: { $regex: search, $options: "i" },
      }).select("_id");

      const userIds = matchingUsers.map((user) => user._id);

      filter.faculty = { $in: userIds };
    }

    // Get total count AFTER all filters
    const totalRecords = await Leave.countDocuments(filter);

    const leaves = await Leave.find(filter)
      .populate("faculty", "name email department role")
      .populate("approvedBy", "name role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
      currentPage: page,
      leaves,
    });
  } catch (error) {
    console.error("Get All Leaves Error:", error);
    res.status(500).json({ message: error.message });
  }
};
// ================= GET PENDING LEAVES =================
exports.getPendingLeaves = async (req, res) => {
  try {
    let leaves;

    if (req.user.role === "admin") {
      leaves = await Leave.find({ status: "pending" })
        .populate("faculty", "name email department role")
        .sort({ createdAt: -1 });
    }

    if (req.user.role === "hod") {
      const hod = await User.findById(req.user.id);

      // Direct DB filtering using leave.department
      leaves = await Leave.find({
        status: "pending",
        department: hod.department,
      })
        .populate("faculty", "name email department role")
        .sort({ createdAt: -1 });
    }

    res.json({ count: leaves.length, leaves });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// ================= GET LEAVE STATS =================
exports.getLeaveStats = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "hod") {
      const hod = await User.findById(req.user.id);
      filter.department = hod.department;
    }

    const total = await Leave.countDocuments({
      ...filter,
      status: { $in: ["pending", "approved", "rejected"] },
    });

    const pending = await Leave.countDocuments({
      ...filter,
      status: "pending",
    });

    const approved = await Leave.countDocuments({
      ...filter,
      status: "approved",
    });

    const rejected = await Leave.countDocuments({
      ...filter,
      status: "rejected",
    });

    res.json({ total, pending, approved, rejected });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// ================= GET RECENT LEAVES =================
exports.getRecentLeaves = async (req, res) => {
  try {
    let leaves;

    // ===== ADMIN  =====
    if (req.user.role === "admin") {
      leaves = await Leave.find()
        .populate("faculty", "name department")
        .sort({ createdAt: -1 })
        .limit(5);
    }

    // ===== HOD =====
    if (req.user.role === "hod") {
      const hod = await User.findById(req.user.id);

      // Direct DB filtering by department
      leaves = await Leave.find({ department: hod.department })
        .populate("faculty", "name department")
        .sort({ updatedAt: -1 })
        .limit(5);
    }

    const formatted = leaves.map((leave) => ({
      _id: leave._id,
      facultyName: leave.faculty?.name || "Unknown",
      leaveType: leave.leaveType,
      fromDate: leave.fromDate,
      toDate: leave.toDate,
      status: leave.status,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("Recent leaves error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= GET LEAVE HISTORY =================
exports.getLeaveHistory = async (req, res) => {
  try {
    const history = await LeaveHistory.find({ leave: req.params.id })
      .populate("performedBy", "name role")
      .sort({ createdAt: -1 });

    res.json({ count: history.length, history });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ================= HOD CALENDAR VIEW =================
exports.getLeaveCalendar = async (req, res) => {
  try {
    if (req.user.role !== "hod" && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    let leaves;

    if (req.user.role === "hod") {
      const hod = await User.findById(req.user.id);

      leaves = await Leave.find()
        .populate({
          path: "faculty",
          match: { department: hod.department },
          select: "name department",
        })
        .select(
          "_id leaveType fromDate toDate status faculty reason isHalfDay halfDaySession",
        );

      // Remove null faculty (important)
      leaves = leaves.filter((leave) => leave.faculty !== null);
    }

    if (req.user.role === "admin") {
      leaves = await Leave.find()
        .populate("faculty", "name department")
        .select(
          "_id leaveType fromDate toDate status faculty reason isHalfDay halfDaySession",
        );
    }

    const formattedLeaves = leaves.map((leave) => ({
      _id: leave._id,
      facultyName: leave.faculty?.name || "Unknown",
      leaveType: leave.leaveType,
      fromDate: leave.fromDate,
      toDate: leave.toDate,
      status: leave.status,
      reason: leave.reason,
      isHalfDay: leave.isHalfDay,
      halfDaySession: leave.halfDaySession,
    }));

    res.json(formattedLeaves);
  } catch (error) {
    console.error("Calendar Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ================= ADMIN - GET ALL LEAVES =================
exports.getAllLeavesAdmin = async (req, res) => {
  try {
    const {
      status,
      department,
      startDate,
      endDate,
      search,
      page = 1,
      limit = 10,
      format,
    } = req.query;

    const skip = (page - 1) * limit;

    let filter = {};

    // Status filter
    if (status) filter.status = status;

    // Department filter
    if (department) filter.department = department;

    // Date range filter
    if (startDate && endDate) {
      filter.fromDate = { $gte: new Date(startDate) };
      filter.toDate = { $lte: new Date(endDate) };
    }

    let leaves = await Leave.find(filter)
      .populate("faculty", "name email")
      .populate("department", "name")
      .populate("approvedBy", "name")
      .sort({ createdAt: -1 });

    // Search filter
    if (search) {
      leaves = leaves.filter((l) =>
        l.faculty?.name.toLowerCase().includes(search.toLowerCase()),
      );
    }

    /* ================= EXPORT EXCEL ================= */

    if (format === "excel") {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Leave Records");

      worksheet.columns = [
        { header: "Faculty", key: "faculty", width: 25 },
        { header: "Department", key: "department", width: 20 },
        { header: "Leave Type", key: "type", width: 15 },
        { header: "From Date", key: "from", width: 18 },
        { header: "To Date", key: "to", width: 18 },
        { header: "Status", key: "status", width: 15 },
      ];

      // Bold header
      worksheet.getRow(1).font = { bold: true };

      leaves.forEach((l) => {
        worksheet.addRow({
          faculty: l.faculty?.name || "-",
          department: l.department?.name || "-",
          type: l.leaveType,
          from: new Date(l.fromDate).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          to: new Date(l.toDate).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          status: l.status,
        });
      });

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      );

      res.setHeader(
        "Content-Disposition",
        "attachment; filename=leave-records.xlsx",
      );

      await workbook.xlsx.write(res);
      return res.end();
    }

    /* ================= PAGINATION ================= */

    const totalRecords = leaves.length;
    const totalPages = Math.ceil(totalRecords / limit);

    const paginatedLeaves = leaves.slice(skip, skip + parseInt(limit));

    res.json({
      leaves: paginatedLeaves,
      totalPages,
      totalRecords,
    });
  } catch (error) {
    console.error("Admin leave fetch error:", error);
    res.status(500).json({ message: "Failed to fetch leave records" });
  }
};

// ================= ADMIN - TODAY ON LEAVE =================
exports.getTodayLeavesAdmin = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const leaves = await Leave.find({
      status: "approved",
      fromDate: { $lte: today },
      toDate: { $gte: today },
    })
      .populate("faculty", "name email")
      .populate("department", "name")
      .sort({ fromDate: 1 });

    res.json({
      count: leaves.length,
      leaves,
    });
  } catch (error) {
    console.error("Today Leave Fetch Error:", error);
    res.status(500).json({ message: "Failed to fetch today's leaves" });
  }
};

// ================= ADMIN - MONTHLY REPORT =================
exports.getMonthlyReport = async (req, res) => {
  try {
    const { month, year, department, format } = req.query;

    if (!month || !year) {
      return res.status(400).json({ message: "Month and year required" });
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const filter = {
      fromDate: { $gte: startDate, $lte: endDate },
    };

    if (department) {
      filter.department = department;
    }

    const leaves = await Leave.find(filter)
      .populate("faculty", "name")
      .populate("department", "name")
      .sort({ fromDate: 1 });

    // ================= CALCULATE TOTAL DAYS =================
    const calculateDays = (from, to) => {
      const diff = new Date(to) - new Date(from);
      return Math.floor(diff / (1000 * 60 * 60 * 24)) + 1;
    };

    let totalLeaveDays = 0;
    const facultyTotals = {};

    leaves.forEach((leave) => {
      const days = leave.isHalfDay
        ? 0.5
        : calculateDays(leave.fromDate, leave.toDate);

      totalLeaveDays += days;

      const facultyName = leave.faculty?.name || "Unknown";

      if (!facultyTotals[facultyName]) {
        facultyTotals[facultyName] = 0;
      }

      facultyTotals[facultyName] += days;
    });

    const summary = {
      total: leaves.length,
      approved: leaves.filter((l) => l.status === "approved").length,
      pending: leaves.filter((l) => l.status === "pending").length,
      rejected: leaves.filter((l) => l.status === "rejected").length,
      cancelled: leaves.filter((l) => l.status === "cancelled").length,
      totalLeaveDays,
    };

    // ================= EXPORT EXCEL =================
    if (format === "excel") {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Monthly Leave Report");

      worksheet.columns = [
        { header: "Faculty", key: "faculty", width: 25 },
        { header: "Department", key: "department", width: 20 },
        { header: "Leave Type", key: "type", width: 15 },
        { header: "From Date", key: "from", width: 15 },
        { header: "To Date", key: "to", width: 15 },
        { header: "Status", key: "status", width: 15 },
      ];

      worksheet.getRow(1).font = { bold: true };

      leaves.forEach((l) => {
        worksheet.addRow({
          faculty: l.faculty?.name || "-",
          department: l.department?.name || "-",
          type: l.leaveType,
          from: new Date(l.fromDate).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          to: new Date(l.toDate).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          status: l.status,
        });
      });

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      );

      res.setHeader(
        "Content-Disposition",
        `attachment; filename=monthly-leave-report-${month}-${year}.xlsx`,
      );

      await workbook.xlsx.write(res);

      return res.end();
    }

    res.json({
      summary,
      leaves,
      facultyTotals,
    });
  } catch (error) {
    console.error("Monthly Report Error:", error);
    res.status(500).json({ message: "Failed to generate report" });
  }
};

// ================= ADMIN - FACULTY SUMMARY =================
exports.getFacultySummary = async (req, res) => {
  try {
    const { startDate, endDate, department } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        message: "Start date and end date required",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    // 1️⃣ Fetch ALL faculty users
    const facultyFilter = { role: "faculty" };

    if (department) {
      facultyFilter.department = department;
    }

    const facultyList = await User.find(facultyFilter).populate(
      "department",
      "name",
    );

    // 2️⃣ Fetch approved leaves in range
    const leaveFilter = {
      status: "approved",
      fromDate: { $lte: end },
      toDate: { $gte: start },
    };

    if (department) {
      leaveFilter.department = department;
    }

    const leaves = await Leave.find(leaveFilter);

    // 3️⃣ Initialize summary map with ALL faculty
    const summaryMap = {};

    facultyList.forEach((faculty) => {
      summaryMap[faculty._id.toString()] = {
        faculty: faculty.name,
        department: faculty.department?.name || "N/A",
        casual: 0,
        sick: 0,
        earned: 0,
        duty: 0,
        maternity: 0,
        paternity: 0,
        lwp: 0,
        totalDays: 0,
        remainingBalance: faculty.leaveBalance || {},
      };
    });

    // 4️⃣ Add leave data
    const calculateDays = (from, to, isHalfDay) => {
      if (isHalfDay) return 0.5;
      const diff = new Date(to) - new Date(from);
      return Math.floor(diff / (1000 * 60 * 60 * 24)) + 1;
    };

    leaves.forEach((leave) => {
      const facultyId = leave.faculty.toString();
      const days = calculateDays(leave.fromDate, leave.toDate, leave.isHalfDay);

      if (!summaryMap[facultyId]) return;

      const type = leave.leaveType.toLowerCase();

      if (summaryMap[facultyId][type] !== undefined) {
        summaryMap[facultyId][type] += days;
      }

      summaryMap[facultyId].totalDays += days;
    });

    res.json(Object.values(summaryMap));
  } catch (error) {
    console.error("Faculty Summary Error:", error);
    res.status(500).json({ message: "Failed to generate faculty summary" });
  }
};
