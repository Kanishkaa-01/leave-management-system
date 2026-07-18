import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function FacultySidebar({ isOpen }) {
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", path: "/faculty", icon: "🏠" },
    { name: "Apply Leave", path: "/faculty/apply", icon: "📝" },
    { name: "My Leaves", path: "/faculty/my-leaves", icon: "📄" },
    { name: "Leave History", path: "/faculty/history", icon: "📊" },
    { name: "Calendar", path: "/faculty/calendar", icon: "📅" },
    { name: "Profile", path: "/faculty/profile", icon: "👤" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  };

  return (
    <div
      className={`bg-green-700 text-white h-screen transition-all duration-300 
      ${isOpen ? "w-64" : "w-16"} flex flex-col`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-green-600">
        {isOpen && <span className="font-bold text-lg">Faculty</span>}
      </div>

      {/* Menu */}
      <ul className="flex-1 mt-4">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;

          return (
            <li key={item.name}>
              <Link
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 transition 
                hover:bg-green-600 
                ${isActive ? "bg-green-600" : ""}`}
              >
                <span className="text-lg">{item.icon}</span>
                {isOpen && <span>{item.name}</span>}
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Logout */}
      <div className="p-4 border-t border-green-600">
        <button
          onClick={handleLogout}
          className="w-full bg-red-500 hover:bg-red-600 py-2 rounded transition"
        >
          {isOpen ? "🚪 Logout" : "🚪"}
        </button>
      </div>
    </div>
  );
}

export default FacultySidebar;
