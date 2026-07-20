import React, { useEffect, useState } from "react";
import HODLayout from "../layouts/HODLayout";
import toast from "react-hot-toast";
import socket from "../socket";

function PendingLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [loadingId, setLoadingId] = useState(null);
  const [loading, setLoading] = useState(true);

  // ================= FETCH PENDING LEAVES =================
  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/leaves/pending",
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        },
      );

      const data = await res.json();
      setLeaves(data.leaves || []);
    } catch (error) {
      toast.error("Failed to load pending leaves");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  // Real-time listener
  useEffect(() => {
    const handleNewNotification = (notification) => {
      if (notification.type === "leave_applied") {
        fetchLeaves();
      }
    };

    socket.on("new_notification", handleNewNotification);
    return () => socket.off("new_notification", handleNewNotification);
  }, []);

  // ================= UPDATE STATUS =================
  const updateStatus = async (id, status) => {
    try {
      setLoadingId(id);
      const res = await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/leaves/update/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
          body: JSON.stringify({ status }),
        },
      );

      const data = await res.json();

      if (res.ok) {
        toast.success(`Leave ${status} successfully`);
        // Update UI instantly
        setLeaves((prev) =>
          prev.map((leave) =>
            leave._id === id ? { ...leave, status } : leave,
          ),
        );
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <HODLayout>
      {/* ================= HEADER ================= */}
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-blue-900 tracking-tight">
          Pending Leave Requests
        </h1>
        <p className="text-gray-500 mt-2">
          Review and approve or reject faculty leave applications
        </p>
      </div>

      {/* ================= TABLE ================= */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left table-fixed">
            <thead className="bg-blue-50 text-gray-700 uppercase text-sm font-bold tracking-wider">
              <tr>
                <th className="p-5 w-1/4">Faculty</th>
                <th className="p-5 w-1/6 text-center">Type</th>
                <th className="p-5 w-1/4 text-center">Dates</th>
                <th className="p-5 w-1/4 text-center">Reason</th>
                <th className="p-5 w-1/4 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-gray-500">
                    <span className="animate-pulse">
                      Loading pending requests...
                    </span>
                  </td>
                </tr>
              ) : leaves.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-gray-500">
                    No pending leave requests found
                  </td>
                </tr>
              ) : (
                leaves.map((leave) => (
                  <tr
                    key={leave._id}
                    className="hover:bg-gray-50/80 transition-colors"
                  >
                    {/* Faculty */}
                    <td className="p-5">
                      <div className="font-bold text-gray-900">
                        {leave.faculty?.name}
                      </div>
                      <div className="text-xs text-gray-500 lowercase">
                        {leave.faculty?.email}
                      </div>
                    </td>

                    {/* Type */}
                    <td className="p-5 text-center">
                      <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold uppercase tracking-wide">
                        {leave.leaveType}
                      </span>
                    </td>

                    {/* Dates */}
                    <td className="p-5 text-center text-sm text-gray-600 font-medium">
                      <div className="whitespace-nowrap">
                        {new Date(leave.fromDate).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                        <span className="mx-2 text-gray-400">—</span>
                        {new Date(leave.toDate).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                    </td>

                    {/* Reason */}
                    <td className="p-5 text-center text-sm text-gray-600 truncate">
                      {leave.reason}
                    </td>

                    {/* Action */}
                    <td className="py-6">
                      <div className="flex justify-center items-center gap-3">
                        {leave.status === "pending" ? (
                          <>
                            <button
                              disabled={loadingId === leave._id}
                              onClick={() =>
                                updateStatus(leave._id, "approved")
                              }
                              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
                            >
                              {loadingId === leave._id ? "..." : "Approve"}
                            </button>

                            <button
                              disabled={loadingId === leave._id}
                              onClick={() =>
                                updateStatus(leave._id, "rejected")
                              }
                              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
                            >
                              {loadingId === leave._id ? "..." : "Reject"}
                            </button>
                          </>
                        ) : leave.status === "approved" ? (
                          <span className="px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-semibold">
                            ✓ APPROVED
                          </span>
                        ) : (
                          <span className="px-4 py-2 rounded-full bg-red-100 text-red-700 text-sm font-semibold">
                            ✕ REJECTED
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </HODLayout>
  );
}

export default PendingLeaves;
