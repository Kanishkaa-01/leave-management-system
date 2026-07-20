import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FacultyLayout from "../layouts/FacultyLayout";
import socket from "../socket";
import toast from "react-hot-toast";

function MyLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [fromDateFilter, setFromDateFilter] = useState("");
  const [toDateFilter, setToDateFilter] = useState("");
  const [search, setSearch] = useState("");

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  // ================= PAGINATION =================
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const token = localStorage.getItem("token");

  // ================= FETCH =================
  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const res = await fetch(
          "https://leave-management-system-cp8o.onrender.com/api/leaves/my",
          {
            headers: { Authorization: "Bearer " + token },
          },
        );

        const data = await res.json();
        setLeaves(data.leaves || []);
        setCurrentPage(1);
      } catch (error) {
        console.error("Error fetching leaves:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaves();
  }, [token]);

  // ================= REALTIME STATUS UPDATE =================
  useEffect(() => {
    const handleLeaveStatusUpdate = (notification) => {
      if (
        notification.type === "leave_approved" ||
        notification.type === "leave_rejected"
      ) {
        setLeaves((prev) =>
          prev.map((leave) =>
            leave._id === notification.relatedId
              ? { ...leave, status: notification.status }
              : leave,
          ),
        );
      }
    };

    socket.on("new_notification", handleLeaveStatusUpdate);

    return () => {
      socket.off("new_notification", handleLeaveStatusUpdate);
    };
  }, []);

  // ================= CANCEL =================
  const cancelLeave = async () => {
    setCancelling(true);
    try {
      const response = await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/leaves/cancel/${selectedLeave._id}`,
        {
          method: "PUT",
          headers: {
            Authorization: "Bearer " + token,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.message || "Failed to cancel leave");
        return;
      }

      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/leaves/my",
        {
          headers: { Authorization: "Bearer " + token },
        },
      );

      const data = await res.json();
      setLeaves(data.leaves || []);
      toast.success("Leave cancelled successfully");

      setShowCancelModal(false);
      setSelectedLeave(null);
    } catch (error) {
      console.error("Cancel failed:", error);
      toast.error("Failed to cancel leave");
    } finally {
      setCancelling(false);
    }
  };

  const resetFilters = () => {
    setStatusFilter("all");
    setTypeFilter("all");
    setFromDateFilter("");
    setToDateFilter("");
    setSearch("");
    setCurrentPage(1);
  };

  const filteredLeaves = leaves.filter((leave) => {
    const matchStatus = statusFilter === "all" || leave.status === statusFilter;

    const matchType = typeFilter === "all" || leave.leaveType === typeFilter;

    const leaveFrom = new Date(leave.fromDate);

    const matchFrom = !fromDateFilter || leaveFrom >= new Date(fromDateFilter);

    const matchTo = !toDateFilter || leaveFrom <= new Date(toDateFilter);

    const matchSearch =
      leave.leaveType.toLowerCase().includes(search.toLowerCase()) ||
      leave.reason?.toLowerCase().includes(search.toLowerCase());

    return matchStatus && matchType && matchFrom && matchTo && matchSearch;
  });

  // ================= PAGINATION LOGIC =================
  const totalRecords = filteredLeaves.length;

  const totalPages = Math.ceil(totalRecords / pageSize);

  const paginatedLeaves = filteredLeaves.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const showingFrom = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min(currentPage * pageSize, totalRecords);

  // ================= SMART PAGINATION =================
  const getPaginationGroup = () => {
    const range = [];
    const delta = 2;

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        range.push(i);
      } else if (
        i === currentPage - delta - 1 ||
        i === currentPage + delta + 1
      ) {
        range.push("...");
      }
    }

    return range.filter((item, index) => range.indexOf(item) === index);
  };

  // ================= PAGE RESET SAFETY =================
  useEffect(() => {
    if (currentPage > totalPages && totalPages !== 0) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  return (
    <FacultyLayout>
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-indigo-900 tracking-tight">
          Leave Requests
        </h1>
        <p className="text-xl text-gray-500 mt-2">
          View and manage your leave applications
        </p>
      </div>

      {/* FILTER CARD */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-8">
        <div className="flex flex-wrap gap-4 items-center">
          <input
            type="text"
            placeholder="🔍 Search by type..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm w-56 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            <option value="all">Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            <option value="all">Leave Type</option>
            <option value="casual">Casual</option>
            <option value="sick">Sick</option>
            <option value="earned">Earned</option>
            <option value="duty">Duty</option>
            <option value="lwp">LWP</option>
            <option value="maternity">Maternity</option>
            <option value="paternity">Paternity</option>
          </select>

          <input
            type="date"
            value={fromDateFilter}
            onChange={(e) => {
              setFromDateFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm"
          />

          <input
            type="date"
            value={toDateFilter}
            onChange={(e) => {
              setToDateFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm"
          />

          <button
            onClick={resetFilters}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <thead>
              <tr className="bg-gray-50 text-gray-800 text-sm">
                <th className="w-[24%] text-left py-4 px-6 font-medium">
                  TYPE
                </th>

                <th className="w-[18%] text-center py-4 px-6 font-medium">
                  FROM
                </th>

                <th className="w-[18%] text-center py-4 px-6 font-medium">
                  TO
                </th>

                <th className="w-[20%] text-center py-4 px-6 font-medium">
                  STATUS
                </th>

                <th className="w-[20%] text-center py-4 px-6 font-medium">
                  ACTIONS
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : filteredLeaves.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-gray-400">
                    No records found
                  </td>
                </tr>
              ) : (
                paginatedLeaves.map((leave) => {
                  const formattedSession =
                    leave.halfDaySession?.charAt(0).toUpperCase() +
                    leave.halfDaySession?.slice(1);

                  return (
                    <tr
                      key={leave._id}
                      className="border-t hover:bg-gray-50 transition"
                    >
                      {/* TYPE COLUMN */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-800 capitalize">
                            {leave.leaveType}
                          </span>

                          {leave.isHalfDay && (
                            <span className="px-2 py-1 text-xs bg-amber-100 text-amber-700 rounded-full font-medium whitespace-nowrap">
                              Half Day - {formattedSession}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-6 text-center text-gray-600">
                        {new Date(leave.fromDate).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      <td className="py-4 px-6 text-center text-gray-600">
                        {new Date(leave.toDate).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      <td className="py-4 px-6 text-center">
                        <StatusBadge status={leave.status} />
                      </td>

                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center gap-2 w-full">
                          <button
                            onClick={() =>
                              navigate(`/faculty/history/${leave._id}`)
                            }
                            className="inline-flex w-20 justify-center bg-indigo-100 text-indigo-600 hover:bg-indigo-200 px-3 py-1.5 rounded-lg text-sm font-medium transition"
                          >
                            History
                          </button>

                          {leave.status === "pending" && (
                            <button
                              onClick={() => {
                                setSelectedLeave(leave);
                                setShowCancelModal(true);
                              }}
                              className="inline-flex w-20 justify-center bg-red-100 text-red-600 hover:bg-red-200 px-3 py-1.5 rounded-lg text-sm font-medium transition"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row justify-between items-center p-6 border-t bg-gray-50 gap-4">
            {/* RECORD INFO */}
            <div className="text-sm text-gray-600">
              Showing
              <span className="font-semibold text-gray-800 mx-1">
                {showingFrom}–{showingTo}
              </span>
              of
              <span className="font-semibold text-gray-800 mx-1">
                {totalRecords}
              </span>
              records
            </div>

            {/* PAGE BUTTONS */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-lg border text-sm font-medium ${
                  currentPage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white hover:bg-gray-100"
                }`}
              >
                Previous
              </button>

              {getPaginationGroup().map((item, index) => (
                <button
                  key={index}
                  onClick={() =>
                    typeof item === "number" && setCurrentPage(item)
                  }
                  disabled={item === "..."}
                  className={`px-3.5 py-2 rounded-lg border text-sm font-medium ${
                    currentPage === item
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : item === "..."
                        ? "bg-transparent border-transparent text-gray-400 cursor-default"
                        : "bg-white hover:bg-gray-100"
                  }`}
                >
                  {item}
                </button>
              ))}

              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className={`px-4 py-2 rounded-lg border text-sm font-medium ${
                  currentPage === totalPages
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white hover:bg-gray-100"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
      {showCancelModal && selectedLeave && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={() => {
            setShowCancelModal(false);
            setSelectedLeave(null);
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-[420px] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold text-gray-800 text-center mb-4">
              Cancel Leave
            </h2>

            <p className="text-gray-600 text-center mb-6">
              Are you sure you want to cancel your
              <span className="font-semibold">
                {" "}
                {selectedLeave.leaveType.charAt(0).toUpperCase() +
                  selectedLeave.leaveType.slice(1)}
              </span>{" "}
              leave request?
            </p>

            <div className="flex justify-center gap-4">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setSelectedLeave(null);
                }}
                className="px-5 py-2 rounded-lg border border-gray-300 hover:bg-gray-100"
              >
                No
              </button>

              <button
                onClick={cancelLeave}
                disabled={cancelling}
                className="px-5 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300"
              >
                {cancelling ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </FacultyLayout>
  );
}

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
      className={`inline-flex w-24 justify-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
        styles[normalized] || "bg-gray-100 text-gray-700"
      }`}
    >
      {normalized.toUpperCase()}
    </span>
  );
}

export default MyLeaves;
