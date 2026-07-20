const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const adminRoutes = require("./routes/adminRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const holidayRoutes = require("./routes/holidayRoutes");
const reportRoutes = require("./routes/reportRoutes");
const reportAnalyticsRoutes = require("./routes/reportAnalyticsRoutes");
const { protect } = require("./middleware/authMiddleware");
const { authorizeRoles } = require("./middleware/roleMiddleware");

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "https://elms-ruia.vercel.app", // frontend URL
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

// ================= SOCKET.IO USER MAP =================
const connectedUsers = new Map();

// When user connects
io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  socket.on("register", (userId) => {
    connectedUsers.set(userId, socket.id);
    console.log("User registered for socket:", userId);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    for (let [key, value] of connectedUsers.entries()) {
      if (value === socket.id) {
        connectedUsers.delete(key);
      }
    }
  });
});

// Make io accessible everywhere
app.set("io", io);
app.set("connectedUsers", connectedUsers);

// ================= CREATE UPLOADS FOLDER =================
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

// ================= MIDDLEWARE =================
app.use(
  cors({
    origin: "https://elms-ruia.vercel.app",
    credentials: true,
  }),
);
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// ================= ROUTES =================
app.use("/api/auth", authRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", userRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/holidays", holidayRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/reports/analytics", reportAnalyticsRoutes);

// ================= TEST ROUTE =================
app.get("/", (req, res) => {
  res.send("Backend is working!");
});

// Protected Route (Admin Only)
app.get("/api/admin", protect, authorizeRoles("admin"), (req, res) => {
  res.json({ message: "Welcome Admin!" });
});

// Protected Route (All Roles)
app.get(
  "/api/dashboard",
  protect,
  authorizeRoles("faculty", "hod", "admin"),
  (req, res) => {
    res.json({ message: `Welcome ${req.user.role} ` });
  },
);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
});
