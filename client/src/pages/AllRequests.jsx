import React, { useEffect, useState, useCallback } from "react";
import HODLayout from "../layouts/HODLayout";

function AllRequests() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================= PAGINATION STATES =================
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // ================= FILTER STATES =================
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // ================= EXPORT FUNCTION =================
  const downloadReport = async () => {
    try {
      const query = new URLSearchParams({
        search,
        status: statusFilter,
        type: typeFilter,
        fromDate,
        toDate,
        format: "excel",
      });

      const res = await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/reports/leaves?${query.toString()}`,
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        },
      );

      if (!res.ok) {
        alert("Failed to download report");
        return;
      }

      const blob = await res.blob();

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "leave-report.xlsx";

      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download error:", error);
    }
  };

  // ================= FETCH LEAVES =================
  const fetchLeaves = useCallback(async () => {
    try {
      setLoading(true);

      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: pageSize,
        search: search || "",
        status: statusFilter || "",
        type: typeFilter || "",
        fromDate: fromDate || "",
        toDate: toDate || "",
      });

      const res = await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/leaves/all?${queryParams}`,
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        },
      );

      const data = await res.json();

      if (res.ok) {
        setLeaves(data.leaves || []);
        setTotalPages(data.totalPages || 1);
        setTotalRecords(data.totalRecords || 0);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, statusFilter, typeFilter, fromDate, toDate]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  // ================= RESET FILTERS =================
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("");
    setTypeFilter("");
    setFromDate("");
    setToDate("");
    setCurrentPage(1);
  };

  // ================= PAGINATION GROUP =================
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

  // ================= STATUS BADGE =================
  const getStatusBadge = (status) => {
    const styles = {
      approved: "bg-green-100 text-green-700",
      rejected: "bg-red-100 text-red-700",
      cancelled: "bg-gray-200 text-gray-700",
      pending: "bg-yellow-100 text-yellow-700",
    };

    const currentStyle = styles[status] || styles.pending;
    const label = status ? status.toUpperCase() : "PENDING";

    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-semibold ${currentStyle}`}
      >
        {status === "approved" && "✓ "}
        {status === "rejected" && "✕ "}
        {label}
      </span>
    );
  };

  const showingFrom = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min(currentPage * pageSize, totalRecords);

  return (
    <HODLayout>
      {/* ================= HEADER ================= */}
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-blue-900 tracking-tight">
          All Leave Requests
        </h1>
        <p className="text-gray-500 mt-2">
          View complete leave history of your department
        </p>
      </div>

      {/* ================= FILTER SECTION ================= */}
      <div className="bg-white p-6 rounded-2xl shadow-md mb-6">
        <div className="flex items-center gap-4 overflow-x-auto pb-2">
          <input
            type="text"
            placeholder="🔍 Search by faculty..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="border p-3 rounded-lg w-64 min-w-[220px] focus:outline-blue-500"
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="border p-3 rounded-lg min-w-[150px]"
          >
            <option value="">Status</option>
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
            className="border p-3 rounded-lg min-w-[150px]"
          >
            <option value="">Leave Type</option>
            <option value="casual">Casual</option>
            <option value="sick">Sick</option>
            <option value="earned">Earned</option>
            <option value="duty">Duty</option>
            <option value="maternity">Maternity</option>
            <option value="paternity">Paternity</option>
            <option value="lwp">LWP</option>
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setCurrentPage(1);
            }}
            className="border p-3 rounded-lg"
          />

          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setCurrentPage(1);
            }}
            className="border p-3 rounded-lg"
          />

          <button
            onClick={resetFilters}
            className="bg-gray-200 hover:bg-gray-300 px-5 py-3 rounded-lg whitespace-nowrap transition-colors"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* ================= EXPORT BUTTONS ================= */}
      <div className="flex justify-end gap-3 mb-4">
        <button
          onClick={() => downloadReport("excel")}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Export Excel
        </button>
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
                <th className="p-5 w-1/6 text-center">Status</th>
                <th className="p-5 w-1/6 text-center">Document</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-gray-500">
                    <span className="animate-pulse">Loading records...</span>
                  </td>
                </tr>
              ) : leaves.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-gray-500">
                    No leave requests found
                  </td>
                </tr>
              ) : (
                leaves.map((leave) => (
                  <tr
                    key={leave._id}
                    className="hover:bg-gray-50/80 transition-colors"
                  >
                    <td className="p-5">
                      <div className="font-bold text-gray-900">
                        {leave.faculty?.name}
                      </div>
                      <div className="text-xs text-gray-500 lowercase">
                        {leave.faculty?.email}
                      </div>
                    </td>

                    <td className="p-5 text-center">
                      <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold uppercase tracking-wide">
                        {leave.leaveType}
                      </span>
                    </td>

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

                    <td className="p-5 text-center">
                      <div className="flex justify-center">
                        {getStatusBadge(leave.status)}
                      </div>
                    </td>

                    <td className="p-5 text-center">
                      {leave.document ? (
                        <a
                          href={`https://leave-management-system-cp8o.onrender.com/uploads/${leave.document}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-bold transition-colors"
                        >
                          View
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                            />
                          </svg>
                        </a>
                      ) : (
                        <span className="text-gray-300 text-xs italic">
                          None
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ================= PAGINATION ================= */}
        <div className="flex flex-col sm:flex-row justify-between items-center p-6 border-t bg-gray-50 gap-4">
          <div className="text-sm text-gray-600">
            Showing{" "}
            <span className="font-semibold text-gray-800">
              {showingFrom}–{showingTo}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-800">{totalRecords}</span>{" "}
            records
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                currentPage === 1
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                  : "bg-white hover:bg-gray-100 text-gray-700 border-gray-300"
              }`}
            >
              Previous
            </button>

            <div className="flex items-center gap-1">
              {getPaginationGroup().map((item, index) => (
                <button
                  key={index}
                  onClick={() =>
                    typeof item === "number" && setCurrentPage(item)
                  }
                  disabled={item === "..."}
                  className={`px-3.5 py-2 rounded-lg border text-sm font-medium transition-all ${
                    currentPage === item
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                      : item === "..."
                        ? "bg-transparent border-transparent text-gray-400 cursor-default"
                        : "bg-white hover:bg-gray-100 text-gray-700 border-gray-300"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                currentPage === totalPages
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                  : "bg-white hover:bg-gray-100 text-gray-700 border-gray-300"
              }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </HODLayout>
  );
}

export default AllRequests;
