const jwt = require("jsonwebtoken");
const User = require("../models/User");


// ================== PROTECT ROUTES ==================
exports.protect = async (req, res, next) => {
  try {

    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "Not authorized, token missing" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get full user from DB
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;

    next();

  } catch (error) {
    return res.status(401).json({ message: "Token invalid or expired" });
  }
};


// ================== ADMIN ONLY ==================
exports.adminOnly = (req, res, next) => {

  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      message: "Access denied. Administrator privileges required."
    });
  }

  next();
};



// ================== HOD ONLY ==================
exports.hodOnly = (req, res, next) => {

  if (!req.user || req.user.role !== "hod") {
    return res.status(403).json({
      message: "Access denied. HOD privileges required."
    });
  }

  next();
};



// ================== FACULTY ONLY ==================
exports.facultyOnly = (req, res, next) => {

  if (!req.user || req.user.role !== "faculty") {
    return res.status(403).json({
      message: "Access denied. Faculty access only."
    });
  }

  next();
};