import React, { useEffect, useState } from "react";
import HODLayout from "../layouts/HODLayout";
import socket from "../socket";

function HODDashboard() {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const [recentLeaves, setRecentLeaves] = useState([]);

  const user = JSON.parse(localStorage.getItem("user"));

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const hour = new Date().getHours();
  let greeting = "Welcome";
  if (hour < 12) greeting = "Good Morning";
  else if (hour < 17) greeting = "Good Afternoon";
  else greeting = "Good Evening";

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    const token = localStorage.getItem("token");

    try {
      // Fetch stats
      const statsRes = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/leaves/stats",
        {
          headers: { Authorization: "Bearer " + token },
        },
      );

      const statsData = await statsRes.json();
      setStats(statsData);

      // Fetch recent leaves
      const recentRes = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/leaves/recent",
        {
          headers: { Authorization: "Bearer " + token },
        },
      );

      const recentData = await recentRes.json();
      setRecentLeaves(recentData);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    }
  };

  // ================= REALTIME DASHBOARD UPDATE =================
  useEffect(() => {
    const handleRealtimeUpdate = () => {
      fetchDashboardData(); // updates cards + table
    };

    socket.on("new_notification", handleRealtimeUpdate);

    return () => {
      socket.off("new_notification", handleRealtimeUpdate);
    };
  }, []);

  return (
    <HODLayout>
      <div className="p-8 bg-gray-100 min-h-screen">
        {/* HEADER */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-8 rounded-2xl shadow-lg mb-10 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">
              {greeting}, {user?.name}!
            </h1>
            <p className="text-sm opacity-90 mt-1">
              Here's your Department Leave Overview.
            </p>
          </div>
          <div className="text-right text-sm opacity-90">{today}</div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card
            title="Total Leaves"
            value={stats.total}
            bg="bg-blue-100"
            text="text-blue-700"
          />
          <Card
            title="Pending"
            value={stats.pending}
            bg="bg-yellow-100"
            text="text-yellow-700"
          />
          <Card
            title="Approved"
            value={stats.approved}
            bg="bg-green-100"
            text="text-green-700"
          />
          <Card
            title="Rejected"
            value={stats.rejected}
            bg="bg-red-100"
            text="text-red-700"
          />
        </div>

        {/* RECENT LEAVES */}
        <div>
          <div className="bg-white rounded-2xl shadow-md border border-gray-100">
            {/* Header */}
            <div className="px-6 py-5 border-b flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">
                Recent Leave Requests
              </h2>
              <span className="text-sm text-gray-400">Last 5 Applications</span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 text-gray-700 text-sm">
                    <th className="text-left py-4 px-6 font-medium">FACULTY</th>
                    <th className="text-left py-4 px-6 font-medium">TYPE</th>
                    <th className="text-left py-4 px-6 font-medium">FROM</th>
                    <th className="text-left py-4 px-6 font-medium">TO</th>
                    <th className="text-left py-4 px-6 font-medium">STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {recentLeaves.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-10 text-gray-400"
                      >
                        No recent leave requests
                      </td>
                    </tr>
                  ) : (
                    recentLeaves.map((leave) => (
                      <tr
                        key={leave._id}
                        className="border-t hover:bg-gray-50 transition"
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold">
                              {leave.facultyName?.charAt(0)}
                            </div>
                            <span className="font-medium text-gray-800">
                              {leave.facultyName}
                            </span>
                          </div>
                        </td>

                        <td className="py-4 px-6 capitalize text-gray-600">
                          {leave.leaveType}
                        </td>

                        <td className="py-4 px-6 text-gray-600">
                          {new Date(leave.fromDate).toLocaleDateString(
                            "en-GB",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </td>

                        <td className="py-4 px-6 text-gray-600">
                          {new Date(leave.toDate).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>

                        <td className="py-4 px-6">
                          <StatusBadge status={leave.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </HODLayout>
  );
}

/* SUMMARY CARD */
function Card({ title, value, bg, text }) {
  return (
    <div className={`${bg} p-6 rounded-2xl shadow-md`}>
      <h2 className={`font-semibold ${text}`}>{title}</h2>
      <p className="text-3xl font-bold mt-3 text-gray-800">{value}</p>
    </div>
  );
}

/* STATUS BADGE */
function StatusBadge({ status }) {
  const normalized = status?.toLowerCase();

  const styles = {
    approved: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    rejected: "bg-red-100 text-red-700",
    cancelled: "bg-gray-200 text-gray-700",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${
        styles[normalized] || "bg-gray-100 text-gray-700"
      }`}
    >
      {normalized.toUpperCase()}
    </span>
  );
}

export default HODDashboard;
