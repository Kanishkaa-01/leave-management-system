import React, { useEffect, useState } from "react";
import AdminLayout from "../layouts/AdminLayout";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDepartments: 0,
    totalLeaves: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const [todayLeaves, setTodayLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await fetch(
          "https://leave-management-system-cp8o.onrender.com/api/admin/dashboard",
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          },
        );

        const data = await res.json();

        if (res.ok) {
          setStats(data);
        } else {
          console.error(data.message);
        }
      } catch (error) {
        console.error("Dashboard Fetch Error:", error);
      }
    };

    const fetchTodayLeaves = async () => {
      try {
        const res = await fetch(
          "https://leave-management-system-cp8o.onrender.com/api/leaves/today",
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          },
        );

        const data = await res.json();

        if (res.ok) {
          setTodayLeaves(data.leaves || []);
        }
      } catch (err) {
        console.error("Today Leave Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
    fetchTodayLeaves();
  }, [token]);

  // ===== DATE FORMAT =====
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <AdminLayout>
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>

        <p className="text-gray-500 mt-1">Institutional Control Center</p>
      </div>

      {/* LOADING STATE */}
      {loading ? (
        <div className="text-gray-500">Loading dashboard data...</div>
      ) : (
        <>
          {/* ================= STAT CARDS ================= */}

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
            <StatCard
              title="Total Leaves"
              value={stats.totalLeaves}
              color="bg-slate-900"
            />

            <StatCard
              title="Pending"
              value={stats.pending}
              color="bg-yellow-500"
            />

            <StatCard
              title="Approved"
              value={stats.approved}
              color="bg-green-600"
            />

            <StatCard
              title="Rejected"
              value={stats.rejected}
              color="bg-red-600"
            />

            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              color="bg-blue-600"
            />

            <StatCard
              title="Departments"
              value={stats.totalDepartments}
              color="bg-purple-600"
            />
          </div>

          {/* ================= TODAY ON LEAVE ================= */}
          <div className="bg-white rounded-2xl shadow-md mt-10 p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-800">
                Today on Leave
              </h2>
              <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {todayLeaves.length} FACULTY
              </span>
            </div>

            <div className="w-full">
              {/* HEADER ROW */}
              <div className="grid grid-cols-[1.5fr_1fr_1fr_1.2fr] bg-gray-50 rounded-lg text-gray-800 mb-2 border border-gray-100 px-4">
                <div className="py-3 text-sm font-bold uppercase tracking-wider">
                  Faculty
                </div>
                <div className="py-3 text-sm font-bold uppercase tracking-wider">
                  Department
                </div>
                <div className="py-3 text-sm font-bold uppercase tracking-wider">
                  Leave Type
                </div>
                <div className="py-3 text-sm font-bold uppercase tracking-wider">
                  Duration
                </div>
              </div>

              {/* DATA ROWS */}
              <div className="divide-y divide-gray-100">
                {todayLeaves.length === 0 ? (
                  <div className="py-10 text-center text-gray-400">
                    No faculty on leave today
                  </div>
                ) : (
                  todayLeaves.map((leave) => (
                    <div
                      key={leave._id}
                      className="grid grid-cols-[1.5fr_1fr_1fr_1.2fr] items-center py-4 px-4 hover:bg-gray-50 transition"
                    >
                      {/* COLUMN 1: Faculty */}
                      <div className="flex items-center">
                        <div className="w-9 h-9 flex-shrink-0 mr-3">
                          <img
                            src={`https://ui-avatars.com/api/?name=${leave.faculty?.name}&background=4f46e5&color=fff`}
                            alt="avatar"
                            className="w-full h-full rounded-full"
                          />
                        </div>
                        <span className="font-semibold text-gray-800 truncate">
                          {leave.faculty?.name}
                        </span>
                      </div>

                      {/* COLUMN 2: Department */}
                      <div>
                        <span className="bg-blue-50 text-blue-600 text-[11px] px-3 py-1 rounded-full font-bold uppercase tracking-tight inline-block">
                          {leave.department?.name || "N/A"}
                        </span>
                      </div>

                      {/* COLUMN 3: Leave Type */}
                      <div>
                        <LeaveTypeBadge type={leave.leaveType} />
                      </div>

                      {/* COLUMN 4: Duration */}
                      <div className="text-gray-500 text-sm font-medium whitespace-nowrap">
                        {leave.fromDate === leave.toDate
                          ? formatDate(leave.fromDate)
                          : `${formatDate(leave.fromDate)} - ${formatDate(leave.toDate)}`}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}

function StatCard({ title, value, color }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition duration-200">
      <p className="text-gray-500 text-sm">{title}</p>

      <div className="flex items-center justify-between mt-3">
        <p className="text-3xl font-bold text-gray-800">{value}</p>

        <div className={`${color} w-3 h-10 rounded-md`} />
      </div>
    </div>
  );
}

function LeaveTypeBadge({ type }) {
  const styles = {
    casual: "bg-indigo-100 text-indigo-700",
    sick: "bg-red-100 text-red-700",
    earned: "bg-green-100 text-green-700",
    duty: "bg-yellow-100 text-yellow-700",
    maternity: "bg-pink-100 text-pink-700",
    paternity: "bg-purple-100 text-purple-700",
    lwp: "bg-gray-200 text-gray-700",
  };

  return (
    <span
      className={`text-xs px-3 py-1 rounded-full font-medium capitalize ${styles[type] || "bg-gray-100 text-gray-700"}`}
    >
      {type}
    </span>
  );
}
export default AdminDashboard;
