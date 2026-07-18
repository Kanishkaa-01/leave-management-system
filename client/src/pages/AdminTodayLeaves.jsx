import React, { useEffect, useState, useCallback } from "react";
import AdminLayout from "../layouts/AdminLayout";
import toast from "react-hot-toast";

function AdminTodayLeaves() {
  const token = localStorage.getItem("token");

  const [leaves, setLeaves] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // ================= FETCH TODAY LEAVES =================
  const fetchTodayLeaves = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch(
        "http://localhost:5000/api/leaves/admin/today",
        {
          headers: { Authorization: "Bearer " + token },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Failed to fetch data");
        return;
      }

      setLeaves(data.leaves || []);
      setCount(data.count || 0);
    } catch (error) {
      console.error(error);
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  }, [token]);

  // ================= LOAD ON MOUNT =================
  useEffect(() => {
    fetchTodayLeaves();
  }, [fetchTodayLeaves]);

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Today On Leave</h1>
        <p className="text-gray-600 mt-2">
          {count} faculty member{count !== 1 && "s"} on leave today
        </p>
      </div>

      {loading ? (
        <div className="text-gray-500">Loading...</div>
      ) : leaves.length === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow text-center text-gray-500">
          No faculty on leave today.
        </div>
      ) : (
        <div className="bg-white shadow rounded-xl overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">Faculty</th>
                <th>Department</th>
                <th>Leave Type</th>
                <th>Half Day</th>
                <th>From</th>
                <th>To</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((l) => (
                <tr key={l._id} className="border-t hover:bg-gray-50">
                  <td className="p-4 font-medium">
                    {l.faculty?.name || "-"}
                  </td>
                  <td>{l.department?.name || "-"}</td>
                  <td className="capitalize">{l.leaveType}</td>
                  <td>
                    {l.isHalfDay
                      ? `Yes (${l.halfDaySession})`
                      : "No"}
                  </td>
                  <td>
                    {new Date(l.fromDate).toLocaleDateString()}
                  </td>
                  <td>
                    {new Date(l.toDate).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminTodayLeaves;