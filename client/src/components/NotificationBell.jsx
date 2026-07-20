import React, { useEffect, useState, useContext, useCallback } from "react";
import { Bell } from "lucide-react";
import toast from "react-hot-toast";
import socket from "../socket";
import { useNavigate } from "react-router-dom";
import { NotificationContext } from "../context/NotificationContext";

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const {
    notifications,
    setNotifications,
    unreadCount,
    setUnreadCount,
    decrementUnread,
    resetUnread,
  } = useContext(NotificationContext);

  // ================= FETCH NOTIFICATIONS =================
  const fetchNotifications = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/notifications",
        {
          headers: {
            Authorization: "Bearer " + token,
          },
        },
      );

      if (res.status === 401) return;

      const data = await res.json();

      if (res.ok) {
        const list = data.notifications || [];

        setNotifications(list);
        setUnreadCount(list.filter((n) => !n.read).length);
      }
    } catch (error) {
      console.error("Notification fetch error:", error);
      toast.error("Failed to load notifications");
    }
  }, [setNotifications, setUnreadCount]);

  // ================= SOCKET + INITIAL LOAD =================
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");

    if (!token || !userId) return;

    fetchNotifications();

    socket.emit("register", userId);

    const handleNewNotification = (newNotification) => {
      setNotifications((prev) => {
        const exists = prev.some((n) => n._id === newNotification._id);
        if (exists) return prev;

        toast.success(newNotification.message || "New notification 🔔");

        return [newNotification, ...prev];
      });
    };

    socket.off("new_notification");
    socket.on("new_notification", handleNewNotification);

    return () => {
      socket.off("new_notification", handleNewNotification);
    };
  }, [fetchNotifications, setNotifications]);

  // ================= MARK SINGLE AS READ =================
  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/notifications/read/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: "Bearer " + token,
          },
        },
      );

      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n)),
      );

      if (unreadCount > 0) {
        decrementUnread();
      }
    } catch {
      toast.error("Failed to mark as read");
    }
  };

  // ================= MARK ALL AS READ =================
  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/notifications/read-all",
        {
          method: "PUT",
          headers: {
            Authorization: "Bearer " + token,
          },
        },
      );

      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

      resetUnread();
    } catch {
      toast.error("Failed to mark all as read");
    }
  };

  return (
    <div className="relative">
      {/* 🔔 Bell Button */}
      <button onClick={() => setOpen(!open)} className="relative">
        <Bell size={22} />

        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-3 w-80 bg-white shadow-xl rounded-xl p-4 z-50">
          {/* Header */}
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold">Notifications</h3>

            {notifications.length > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-sm text-blue-600 hover:underline"
              >
                Mark all as read
              </button>
            )}
          </div>

          {/* Empty State */}
          {notifications.length === 0 ? (
            <div className="text-gray-500 text-sm">No notifications</div>
          ) : (
            <div className="max-h-80 overflow-y-auto space-y-2">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  onClick={async () => {
                    if (!n.read) {
                      await markAsRead(n._id);
                    }

                    setOpen(false);

                    const user = JSON.parse(localStorage.getItem("user"));
                    const role = user?.role?.toLowerCase();

                    navigate(`/${role}/notifications`, {
                      state: { highlightId: n._id },
                    });
                  }}
                  className={`p-3 rounded-lg cursor-pointer text-sm transition ${
                    n.read ? "bg-gray-100" : "bg-blue-100 font-medium"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span>{n.message}</span>

                    {!n.read && (
                      <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">
                        New
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
