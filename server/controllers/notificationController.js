const Notification = require("../models/Notification");

// ================= GET MY NOTIFICATIONS =================
exports.getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user.id,
    }).sort({ createdAt: -1 });

    res.json({
      count: notifications.length,
      notifications,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ================= MARK AS READ =================
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    // 🔒 Security check
    if (notification.recipient.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    notification.read = true; 
    await notification.save();

    res.json({ message: "Marked as read" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ================= MARK ALL AS READ =================
exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id, read: false },
      { $set: { read: true } }
    );

    res.json({ message: "All notifications marked as read" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ================= DELETE NOTIFICATION =================
exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    // 🔒 Security check
    if (notification.recipient.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    await notification.deleteOne();

    res.json({ message: "Notification deleted successfully" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
