const Leave = require("../models/Leave");
const User = require("../models/User");
const PDFDocument = require("pdfkit");
const ExcelJS = require("exceljs");

exports.exportLeaveReport = async (req, res) => {
  try {
    const { search, status, type, fromDate, toDate, format } = req.query;

    let filter = {};

    // Restrict HOD to department
    if (req.user.role === "hod") {
      const hod = await User.findById(req.user.id);
      filter.department = hod.department;
    }

    if (status) filter.status = status;
    if (type) filter.leaveType = type;

    // Date overlap filter
    if (fromDate || toDate) {
      filter.$and = [];

      if (fromDate) {
        filter.$and.push({ toDate: { $gte: new Date(fromDate) } });
      }

      if (toDate) {
        filter.$and.push({ fromDate: { $lte: new Date(toDate) } });
      }
    }

    // Search filter
    if (search) {
      const users = await User.find({
        name: { $regex: search, $options: "i" },
      }).select("_id");

      filter.faculty = { $in: users.map(u => u._id) };
    }

    const leaves = await Leave.find(filter)
      .populate("faculty", "name email")
      .sort({ createdAt: -1 });

    if (format === "pdf") {
      return generatePDF(res, leaves);
    }

    if (format === "excel") {
      return generateExcel(res, leaves);
    }

    res.status(400).json({ message: "Invalid format" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// ================= PDF =================
const generatePDF = (res, leaves) => {
  const doc = new PDFDocument({ margin: 30 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=leave-report.pdf");

  doc.pipe(res);

  doc.fontSize(18).text("Leave Report", { align: "center" });
  doc.moveDown();

  leaves.forEach((leave, index) => {
    doc
      .fontSize(12)
      .text(
        `${index + 1}. ${leave.faculty?.name} | ${leave.leaveType} | ${leave.status} | ${leave.fromDate.toDateString()} - ${leave.toDate.toDateString()}`
      );
  });

  doc.end();
};

// ================= EXCEL =================
const generateExcel = async (res, leaves) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Leave Report");

  worksheet.columns = [
    { header: "Faculty", key: "faculty", width: 20 },
    { header: "Type", key: "type", width: 15 },
    { header: "Status", key: "status", width: 15 },
    { header: "From Date", key: "from", width: 15 },
    { header: "To Date", key: "to", width: 15 },
  ];

  leaves.forEach((leave) => {
    worksheet.addRow({
      faculty: leave.faculty?.name,
      type: leave.leaveType,
      status: leave.status,
      from: leave.fromDate.toDateString(),
      to: leave.toDate.toDateString(),
    });
  });

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader(
    "Content-Disposition",
    "attachment; filename=leave-report.xlsx"
  );

  await workbook.xlsx.write(res);
  res.end();
};