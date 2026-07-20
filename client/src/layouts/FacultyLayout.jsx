import React, { useState, useEffect, useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import NotificationBell from "../components/NotificationBell";
import socket from "../socket";
import {
  LayoutDashboard,
  FilePlus,
  FileText,
  CalendarDays,
  User,
  BarChart3,
  Bell,
  LogOut,
} from "lucide-react";
import { NotificationContext } from "../context/NotificationContext";

function FacultyLayout({ children }) {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user"));
  const { unreadCount } = useContext(NotificationContext);

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    socket.disconnect();
    navigate("/");
  };

  //  REALTIME SOCKET REGISTRATION
  useEffect(() => {
    if (!user?._id) return;

    // Register immediately
    socket.emit("register", user._id);

    // Re-register if socket reconnects (after refresh/network drop)
    const handleConnect = () => {
      socket.emit("register", user._id);
    };

    socket.on("connect", handleConnect);

    return () => {
      socket.off("connect", handleConnect);
    };
  }, [user]);

  const menuItems = [
    { name: "Dashboard", path: "/faculty", icon: LayoutDashboard },
    { name: "Apply Leave", path: "/faculty/apply", icon: FilePlus },
    { name: "My Leaves", path: "/faculty/my-leaves", icon: FileText },
    { name: "Calendar", path: "/faculty/calendar", icon: CalendarDays },
    { name: "Analytics", path: "/faculty/analytics", icon: BarChart3 },
    { name: "Notifications", path: "/faculty/notifications", icon: Bell },
  ];

  const roleColor =
    user?.role === "admin"
      ? "bg-red-500"
      : user?.role === "hod"
        ? "bg-blue-500"
        : "bg-indigo-500";

  return (
    <div className="flex h-screen bg-gray-100">
      {/* ================= SIDEBAR ================= */}
      <div
        className={`${
          open ? "w-72" : "w-20"
        } bg-gradient-to-b from-indigo-700 via-indigo-700 to-indigo-900
        text-white transition-all duration-500 ease-in-out flex flex-col shadow-xl`}
      >
        {/* PROFILE SECTION */}
        <div className="p-6 border-b border-white/20 flex flex-col items-center relative">
          {open && (
            <>
              <div className="relative">
                <img
                  src={
                    user?.profilePhoto
                      ? `https://leave-management-system-cp8o.onrender.com/uploads/${user.profilePhoto}`
                      : `https://ui-avatars.com/api/?name=${user?.name}&background=ffffff&color=4f46e5&size=128`
                  }
                  alt="Profile"
                  className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                />
                <span className="absolute bottom-2 right-2 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse"></span>
              </div>

              <p className="mt-4 text-lg font-semibold tracking-wide">
                {user?.name}
              </p>

              <span
                className={`${roleColor} text-xs px-4 py-1 rounded-full mt-2 shadow-md backdrop-blur-md bg-opacity-80`}
              >
                {user?.role?.toUpperCase()}
              </span>
            </>
          )}

          <button
            onClick={() => setOpen(!open)}
            className={`mt-6 text-2xl transition-transform duration-300 ${
              open ? "" : "rotate-180"
            }`}
          >
            ☰
          </button>
        </div>

        {/* MENU */}
        <nav className="flex-1 space-y-3 px-4 mt-6">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                  isActive
                    ? "bg-white/15 border-l-4 border-white shadow-md"
                    : "hover:bg-white/10 hover:translate-x-1"
                }`}
              >
                <Icon size={22} strokeWidth={2} />
                {open && (
                  <span className="font-medium tracking-wide flex items-center gap-2">
                    {item.name}

                    {item.name === "Notifications" && unreadCount > 0 && (
                      <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        {/* LOGOUT AT BOTTOM */}
        <div className="mt-auto px-4 pb-6 pt-10">
          {/* Thin divider */}
          <div className="h-px bg-white/10 mb-8"></div>

          <button
            onClick={() => setShowLogoutModal(true)}
            className="group w-full flex items-center gap-4 px-4 py-3 rounded-xl
  bg-red-500/10 border border-red-500/30
  hover:bg-red-600 hover:border-red-600
  transition-all duration-300 shadow-md"
          >
            <LogOut
              size={22}
              strokeWidth={2}
              className="text-red-400 group-hover:text-white transition-all"
            />

            {open && (
              <span className="font-medium tracking-wide text-red-300 group-hover:text-white transition-all">
                Logout
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="flex-1 flex flex-col">
        {/* TOP NAVBAR */}
        <div className="bg-white shadow px-8 py-4 flex justify-end items-center gap-6">
          <NotificationBell />

          <button
            onClick={() => navigate("/faculty/profile")}
            className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md hover:scale-105 hover:bg-indigo-700 transition"
          >
            <User size={18} strokeWidth={2} />
          </button>
        </div>

        {/* PAGE CONTENT */}
        <div className="flex-1 p-8 overflow-auto">{children}</div>
      </div>
      {/* ================= LOGOUT MODAL ================= */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-[420px] rounded-2xl shadow-2xl p-8 transform transition-all duration-300 scale-100 animate-[fadeIn_0.2s_ease-out]"
          >
            {/* Icon */}
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <span className="text-red-600 text-lg">⏻</span>
              </div>

              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  Confirm Logout
                </h2>
                <p className="text-sm text-gray-700 mt-1">
                  Are you sure you want to logout?
                </p>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-5 py-2.5 rounded-lg bg-gray-100 hover:bg-gray-200 transition font-medium"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  setShowLogoutModal(false);
                  logout();
                }}
                className="px-5 py-2.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition font-medium shadow-md"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FacultyLayout;
