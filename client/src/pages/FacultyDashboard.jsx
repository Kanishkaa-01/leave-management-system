import React, { useEffect, useState } from "react";
import FacultyLayout from "../layouts/FacultyLayout";
import socket from "../socket";

function FacultyDashboard() {
  const [leaves, setLeaves] = useState([]);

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
      const leavesRes = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/leaves/my",
        {
          headers: { Authorization: "Bearer " + token },
        },
      );

      if (!leavesRes.ok) {
        throw new Error("Failed to fetch leaves");
      }

      const leavesData = await leavesRes.json();
      setLeaves(leavesData.leaves || []);
    } catch (error) {
      console.error("Dashboard fetch error:", error);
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

  const pending = leaves.filter((l) => l.status === "pending").length;
  const approved = leaves.filter((l) => l.status === "approved").length;
  const rejected = leaves.filter((l) => l.status === "rejected").length;

  return (
    <FacultyLayout>
      <div className="p-8 bg-gray-100 min-h-screen">
        {/* ================= HEADER ================= */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 text-white p-8 rounded-2xl shadow-lg mb-10 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">
              {greeting}, {user?.name}!
            </h1>
            <p className="text-lg opacity-90 mt-1">
              Here's your leave management overview.
            </p>
          </div>
          <div className="text-right text-sm opacity-90">{today}</div>
        </div>

        {/* ================= STAT CARDS ================= */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <StatCard title="Total Leaves" value={leaves.length} color="indigo" />
          <StatCard title="Pending" value={pending} color="yellow" />
          <StatCard title="Approved" value={approved} color="green" />
          <StatCard title="Rejected" value={rejected} color="red" />
        </div>

        {/* ================= RECENT LEAVES ================= */}
        <div>
          <div className="bg-white rounded-2xl shadow-md border border-gray-100">
            {/* Header */}
            <div className="px-6 py-5 border-b flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">
                Recent Leave Applications
              </h2>
              <span className="text-sm text-gray-400">Last 5 Records</span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 text-gray-700 text-sm">
                    <th className="text-left py-4 px-6 font-medium">TYPE</th>
                    <th className="text-left py-4 px-6 font-medium">FROM</th>
                    <th className="text-left py-4 px-6 font-medium">TO</th>
                    <th className="text-left py-4 px-6 font-medium">STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {leaves.length === 0 ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="text-center py-10 text-gray-400"
                      >
                        No leave records found
                      </td>
                    </tr>
                  ) : (
                    leaves.slice(0, 5).map((leave) => (
                      <tr
                        key={leave._id}
                        className="border-t hover:bg-gray-50 transition"
                      >
                        <td className="py-4 px-6 capitalize text-gray-700">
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
    </FacultyLayout>
  );
}

/* ================= STAT CARD ================= */
function StatCard({ title, value, color }) {
  const colors = {
    indigo: "bg-indigo-100 text-indigo-700",
    yellow: "bg-yellow-100 text-yellow-700",
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
  };

  return (
    <div className={`${colors[color]} p-6 rounded-2xl shadow-sm`}>
      <p className="text-sm font-medium">{title}</p>
      <p className="text-3xl font-bold mt-3 text-gray-800">{value}</p>
    </div>
  );
}

/* ================= STATUS BADGE ================= */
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
      {normalized?.toUpperCase()}
    </span>
  );
}

export default FacultyDashboard;
