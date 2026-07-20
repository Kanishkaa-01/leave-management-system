import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import socket from "../socket";
import {
  LayoutDashboard,
  Users,
  Building2,
  BarChart3,
  User,
  ClipboardList,
  LogOut,
} from "lucide-react";

function AdminLayout({ children }) {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    socket.disconnect();
    navigate("/");
  };

  // Register for realtime notifications
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (userId) socket.emit("register", userId);
    return () => socket.off("new_notification");
  }, []);

  const menuItems = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Users", path: "/admin/users", icon: Users },
    { name: "Departments", path: "/admin/departments", icon: Building2 },
    {
      name: "Leave Records",
      path: "/admin/leave-records",
      icon: ClipboardList,
    },
    { name: "Reports", path: "/admin/monthly-report", icon: BarChart3 },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* ================= SIDEBAR ================= */}
      <div
        className={`${
          open ? "w-72" : "w-20"
        } bg-gradient-to-b from-slate-900 to-slate-800 
        text-white transition-all duration-300 ease-out 
        flex flex-col shadow-2xl`}
      >
        {/* PROFILE SECTION */}
        <div className="p-6 border-b border-white/10 flex flex-col items-center relative">
          {open && (
            <>
              <div className="relative">
                <img
                  src={
                    user?.profilePhoto
                      ? `https://leave-management-system-cp8o.onrender.com/uploads/${user.profilePhoto}`
                      : `https://ui-avatars.com/api/?name=${user?.name}&background=ef4444&color=ffffff&size=128`
                  }
                  alt="Profile"
                  className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                />

                {/* Online Dot */}
                <span className="absolute bottom-2 right-2 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse"></span>
              </div>

              <p className="mt-4 text-lg font-semibold tracking-wide">
                {user?.name}
              </p>

              {/* Admin Badge */}
              <span className="bg-red-500 text-xs px-4 py-1 rounded-full mt-2 shadow-md">
                ADMIN
              </span>
            </>
          )}

          {/* Toggle */}
          <button
            onClick={() => setOpen(!open)}
            className={`mt-6 text-2xl transition-transform duration-300 ${
              open ? "" : "rotate-180"
            }`}
          >
            ☰
          </button>
        </div>

        <nav className="flex-1 flex flex-col justify-between px-4 mt-6">
          {/* MENU ITEMS */}
          <div className="space-y-2">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-4 px-4 py-3 rounded-lg 
          transition-all duration-200 ${
            isActive
              ? "bg-white/10 border-l-4 border-red-500 shadow-md"
              : "hover:bg-white/5 hover:translate-x-1"
          }`}
                >
                  <Icon size={22} strokeWidth={2} />
                  {open && <span>{item.name}</span>}
                </Link>
              );
            })}
          </div>

          {/* LOGOUT BUTTON */}
          <button
            onClick={() => setShowLogoutModal(true)}
            className="flex items-center gap-4 px-4 py-3 rounded-lg text-red-400 hover:bg-red-600 hover:text-white transition mt-6"
          >
            <LogOut size={22} strokeWidth={2} />
            {open && <span>Logout</span>}
          </button>
        </nav>
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="flex-1 flex flex-col">
        {/* TOP NAVBAR */}
        <div className="bg-white shadow px-8 py-4 flex justify-end items-center">
          <button
            onClick={() => navigate("/admin/profile")}
            className="w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center shadow-md hover:scale-105 transition"
          >
            <User size={18} />
          </button>
        </div>

        {/* PAGE CONTENT */}
        <div className="flex-1 p-8 overflow-auto">{children}</div>
        {/* ================= PREMIUM LOGOUT MODAL ================= */}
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
    </div>
  );
}

export default AdminLayout;
