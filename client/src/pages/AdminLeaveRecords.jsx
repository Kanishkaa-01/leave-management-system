import React, { useEffect, useState, useCallback } from "react";
import AdminLayout from "../layouts/AdminLayout";
import toast from "react-hot-toast";

function AdminLeaveRecords() {
  const token = localStorage.getItem("token") || "";

  const [leaves, setLeaves] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const limit = 10;

  const [filters, setFilters] = useState({
    search: "",
    status: "",
    department: "",
    startDate: "",
    endDate: "",
  });

  const getPageNumbers = () => {
    const pages = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (page <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (page >= totalPages - 2) {
        pages.push(
          1,
          "...",
          totalPages - 3,
          totalPages - 2,
          totalPages - 1,
          totalPages,
        );
      } else {
        pages.push(1, "...", page - 1, page, page + 1, "...", totalPages);
      }
    }

    return pages;
  };

  const fetchLeaves = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        search: filters.search,
        status: filters.status,
        department: filters.department,
        startDate: filters.startDate,
        endDate: filters.endDate,
        page,
        limit,
      });

      const res = await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/leaves/admin/all?${params.toString()}`,
        {
          headers: { Authorization: "Bearer " + token },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Failed to fetch leave records");
        return;
      }

      setLeaves(data.leaves || []);
      setTotalPages(data.totalPages || 1);
      setTotalRecords(data.totalRecords || 0);
    } catch (error) {
      console.error(error);
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  }, [filters, token, page]);

  const fetchDepartments = useCallback(async () => {
    try {
      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/departments",
        {
          headers: { Authorization: "Bearer " + token },
        },
      );

      const data = await res.json();

      if (res.ok) setDepartments(data || []);
    } catch (error) {
      console.error(error);
    }
  }, [token]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const resetFilters = () => {
    setFilters({
      search: "",
      status: "",
      department: "",
      startDate: "",
      endDate: "",
    });
    setPage(1);
  };

  const exportToExcel = async () => {
    try {
      const params = new URLSearchParams({
        search: filters.search,
        status: filters.status,
        department: filters.department,
        startDate: filters.startDate,
        endDate: filters.endDate,
        format: "excel",
      });

      const res = await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/leaves/admin/all?${params.toString()}`,
        {
          headers: {
            Authorization: "Bearer " + token,
          },
        },
      );

      if (!res.ok) {
        toast.error("Failed to download report");
        return;
      }

      const blob = await res.blob();

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");

      a.href = url;
      a.download = "leave-records.xlsx";

      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      toast.error("Server error");
    }
  };

  const startRecord = (page - 1) * limit + 1;
  const endRecord = Math.min(page * limit, totalRecords);

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Leave Records</h1>
        <p className="text-gray-500 mt-1">
          Monitor and manage all faculty leave applications
        </p>
      </div>

      <div className="bg-white p-5 rounded-xl shadow mb-6 grid grid-cols-1 md:grid-cols-6 gap-4">
        <input
          placeholder="Search Faculty..."
          className="border border-gray-200 p-2 rounded-lg focus:ring-2 focus:ring-blue-500"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />

        <select
          className="border border-gray-200 p-2 rounded-lg"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select
          className="border border-gray-200 p-2 rounded-lg"
          value={filters.department}
          onChange={(e) =>
            setFilters({ ...filters, department: e.target.value })
          }
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="border border-gray-200 p-2 rounded-lg"
          value={filters.startDate}
          onChange={(e) =>
            setFilters({ ...filters, startDate: e.target.value })
          }
        />

        <input
          type="date"
          className="border border-gray-200 p-2 rounded-lg"
          value={filters.endDate}
          onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
        />

        <button
          onClick={resetFilters}
          className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg font-medium"
        >
          Reset
        </button>
      </div>

      <div className="flex justify-end mb-4">
        <button
          onClick={exportToExcel}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg shadow font-medium"
        >
          Export Excel
        </button>
      </div>

      <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-100">
        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading leave records...
          </div>
        ) : leaves.length === 0 ? (
          <div className="p-10 text-center text-gray-400">
            No leave records found
          </div>
        ) : (
          <>
            <div className="px-6 py-4 text-sm text-gray-500 border-b">
              Showing {startRecord} – {endRecord} of {totalRecords} records
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[900px]">
                {/* HEADER ROW */}
                <div className="grid grid-cols-[1.4fr_1.3fr_1fr_1fr_1fr_1fr] bg-gray-50 text-gray-800 text-sm font-semibold uppercase tracking-wide">
                  <div className="px-6 py-4 text-left">Faculty</div>
                  <div className="px-6 py-4 text-left">Department</div>
                  <div className="px-6 py-4 text-center">Leave Type</div>
                  <div className="px-6 py-4 text-center">From</div>
                  <div className="px-6 py-4 text-center">To</div>
                  <div className="px-6 py-4 text-center">Status</div>
                </div>

                {/* BODY */}
                <div className="text-sm text-gray-700">
                  {leaves.map((l, index) => (
                    <div
                      key={l._id}
                      className={`grid grid-cols-[1.4fr_1.3fr_1fr_1fr_1fr_1fr] border-t transition items-center ${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-blue-50`}
                    >
                      <div className="px-6 py-4 flex items-center gap-3">
                        <div className="w-9 h-9 shrink-0 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
                          {l.faculty?.name?.charAt(0) || "F"}
                        </div>
                        <span className="font-medium">
                          {l.faculty?.name || "-"}
                        </span>
                      </div>

                      <div className="px-6 py-4">
                        {l.department?.name || "-"}
                      </div>

                      <div className="px-6 py-4 text-center">
                        <span className="inline-flex w-20 justify-center rounded-full bg-slate-200 text-slate-700 px-3 py-1 text-xs font-bold uppercase">
                          {l.leaveType}
                        </span>
                      </div>

                      <div className="px-6 py-4 text-center whitespace-nowrap">
                        {new Date(l.fromDate).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>

                      <div className="px-6 py-4 text-center whitespace-nowrap">
                        {new Date(l.toDate).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>

                      <div className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex w-24 justify-center rounded-full px-3 py-1 text-xs font-semibold
                ${
                  l.status === "approved"
                    ? "bg-green-100 text-green-700"
                    : l.status === "rejected"
                      ? "bg-red-100 text-red-700"
                      : l.status === "pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-200 text-gray-700"
                }`}
                        >
                          {l.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex justify-center items-center gap-3 mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-40"
        >
          Previous
        </button>

        {getPageNumbers().map((p, i) =>
          p === "..." ? (
            <span key={i} className="px-2 text-gray-500">
              ...
            </span>
          ) : (
            <button
              key={i}
              onClick={() => setPage(p)}
              className={`px-4 py-2 rounded ${
                page === p
                  ? "bg-slate-900 text-white"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {p}
            </button>
          ),
        )}

        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </AdminLayout>
  );
}

export default AdminLeaveRecords;
