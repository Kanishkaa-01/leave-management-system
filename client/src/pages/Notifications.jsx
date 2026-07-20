import React, { useEffect, useState, useContext, useRef } from "react";
import FacultyLayout from "../layouts/FacultyLayout";
import HODLayout from "../layouts/HODLayout";
import AdminLayout from "../layouts/AdminLayout";
import { NotificationContext } from "../context/NotificationContext";
import { Bell, CheckCircle2, XCircle, Calendar, Clock } from "lucide-react";
import { useLocation } from "react-router-dom";
import socket from "../socket";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [highlightId, setHighlightId] = useState(null);
  const location = useLocation();
  const notificationRefs = useRef({});

  const { decrementUnread, resetUnread } = useContext(NotificationContext);

  const user = JSON.parse(localStorage.getItem("user"));

  const Layout =
    user?.role === "hod"
      ? HODLayout
      : user?.role === "admin"
        ? AdminLayout
        : FacultyLayout;

  // ================= FETCH NOTIFICATIONS =================
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(
          "https://leave-management-system-cp8o.onrender.com/api/notifications",
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          },
        );

        const data = await res.json();

        const notificationsData = data.notifications || [];

        await fetch(
          "https://leave-management-system-cp8o.onrender.com/api/notifications/read-all",
          {
            method: "PUT",
            headers: {
              Authorization: "Bearer " + token,
            },
          },
        );

        const updatedNotifications = notificationsData.map((n) => ({
          ...n,
          read: true,
        }));

        setNotifications(updatedNotifications);

        resetUnread();
      } catch (error) {
        console.error("Failed to fetch notifications");
      }
    };

    fetchNotifications();
  }, [resetUnread]);

  // ================= REAL-TIME SOCKET =================
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");

    if (userId) {
      socket.emit("register", userId);
    }

    const handleNewNotification = async (newNotification) => {
      try {
        await fetch(
          `https://leave-management-system-cp8o.onrender.com/api/notifications/read/${newNotification._id}`,
          {
            method: "PUT",
            headers: {
              Authorization: "Bearer " + token,
            },
          },
        );

        const updatedNotification = {
          ...newNotification,
          read: true,
        };

        setNotifications((prev) => {
          const exists = prev.some((n) => n._id === updatedNotification._id);
          if (exists) return prev;

          return [updatedNotification, ...prev];
        });
      } catch (error) {
        console.error("Auto-read failed");
      }
    };
    socket.on("new_notification", handleNewNotification);

    return () => {
      socket.off("new_notification", handleNewNotification);
    };
  }, []);

  // ================= HIGHLIGHT FROM BELL =================
  useEffect(() => {
    if (location.state?.highlightId) {
      const id = location.state.highlightId;
      setHighlightId(id);

      const scrollTimer = setTimeout(() => {
        notificationRefs.current[id]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 300);

      const removeTimer = setTimeout(() => {
        setHighlightId(null);
      }, 4000);

      return () => {
        clearTimeout(scrollTimer);
        clearTimeout(removeTimer);
      };
    }
  }, [location]);

  // ================= MARK AS READ =================
  const markAsRead = async (id) => {
    try {
      await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/notifications/read/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        },
      );

      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n)),
      );

      decrementUnread();
    } catch (error) {
      console.error("Mark read failed");
    }
  };

  // ================= DATE HELPERS =================
  const isToday = (date) => {
    const d = new Date(date);
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  const isThisWeek = (date) => {
    const d = new Date(date);
    const now = new Date();
    const firstDay = new Date(now);
    firstDay.setDate(now.getDate() - now.getDay());
    firstDay.setHours(0, 0, 0, 0);
    return d >= firstDay;
  };

  // ================= GROUPING =================
  const todayNotifications = notifications.filter((n) => isToday(n.createdAt));

  const weekNotifications = notifications.filter(
    (n) => !isToday(n.createdAt) && isThisWeek(n.createdAt),
  );

  const earlierNotifications = notifications.filter(
    (n) => !isToday(n.createdAt) && !isThisWeek(n.createdAt),
  );

  // ================= FORMAT DATE =================
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // ================= FORMAT TIME =================
  const formatTime = (date) => {
    return new Date(date)
      .toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
      .toLowerCase();
  };

  // ================= CARD RENDER =================
  const renderNotification = (n) => {
    const isApproved = n.status === "approved";
    const isRejected = n.status === "rejected";
    const isUnread = !n.read;
    const isHighlighted = highlightId === n._id;

    return (
      <div
        key={n._id}
        ref={(el) => (notificationRefs.current[n._id] = el)}
        onClick={() => isUnread && markAsRead(n._id)}
        className={`cursor-pointer rounded-2xl shadow-md border-l-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 p-6 flex justify-between ${
          isHighlighted
            ? "bg-yellow-100 ring-2 ring-yellow-400"
            : isUnread
              ? "bg-indigo-50"
              : "bg-white"
        } ${
          isApproved
            ? "border-green-500"
            : isRejected
              ? "border-red-500"
              : "border-indigo-500"
        }`}
      >
        <div className="flex gap-4">
          {isApproved && <CheckCircle2 className="text-green-500 mt-1" />}
          {isRejected && <XCircle className="text-red-500 mt-1" />}
          {!isApproved && !isRejected && (
            <Bell className="text-indigo-500 mt-1" />
          )}

          <div>
            <p className="font-semibold text-gray-800">{n.message}</p>

            {n.fromDate && n.toDate && (
              <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                <Calendar size={14} />
                {formatDate(n.fromDate)} - {formatDate(n.toDate)}
              </div>
            )}

            <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
              <Clock size={13} />
              {formatDate(n.createdAt)} • {formatTime(n.createdAt)}
            </div>
          </div>
        </div>

        {isUnread && (
          <span className="bg-indigo-600 text-white text-xs px-3 py-1 rounded-full h-fit">
            NEW
          </span>
        )}
      </div>
    );
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-indigo-900 tracking-tight">
            Notifications
          </h1>
          <p className="text-xl text-gray-500 mt-2">
            Stay updated with leave activities
          </p>
        </div>

        {notifications.length === 0 && (
          <div className="bg-white p-12 rounded-2xl shadow text-center text-gray-500">
            No notifications yet.
          </div>
        )}

        <div className="space-y-10">
          {todayNotifications.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-4">
                Today
              </h2>
              <div className="space-y-4">
                {todayNotifications.map(renderNotification)}
              </div>
            </div>
          )}

          {weekNotifications.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-4">
                This Week
              </h2>
              <div className="space-y-4">
                {weekNotifications.map(renderNotification)}
              </div>
            </div>
          )}

          {earlierNotifications.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-4">
                Earlier
              </h2>
              <div className="space-y-4">
                {earlierNotifications.map(renderNotification)}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default Notifications;
