import React from "react";
import { Link, useLocation } from "react-router-dom";

function Sidebar({ isOpen }) {
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/hod" },
    { name: "Pending Requests", path: "/pending" },
    { name: "All Requests", path: "/all-requests" },
    { name: "Leave Calendar", path: "/calendar" },
    { name: "Faculty", path: "/faculty-list" },
    { name: "Reports", path: "/reports" },
    { name: "Notifications", path: "/notifications" },
    { name: "Settings", path: "/settings" },
  ];

  return (
    <div
      className={`bg-blue-800 text-white transition-all duration-300 ${
        isOpen ? "w-64" : "w-0 overflow-hidden"
      }`}
    >
      <div className="p-6 font-bold text-xl">HOD Panel</div>

      <ul>
        {menuItems.map((item) => (
          <li key={item.name}>
            <Link
              to={item.path}
              className={`block px-6 py-3 hover:bg-blue-600 ${
                location.pathname === item.path ? "bg-blue-600" : ""
              }`}
            >
              {item.name}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 px-6">
        <button
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.removeItem("userId");
            window.location.href = "/";
          }}
          className="bg-red-500 w-full py-2 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
