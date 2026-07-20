import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "../layouts/AdminLayout";
import toast from "react-hot-toast";

function AdminMonthlyReport() {
  const token = localStorage.getItem("token");

  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [department, setDepartment] = useState("");

  const [departments, setDepartments] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [summary, setSummary] = useState(null);
  const [facultyTotals, setFacultyTotals] = useState({});
  const [showFacultyTotals, setShowFacultyTotals] = useState(false);

  const fetchDepartments = useCallback(async () => {
    try {
      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/departments",
        {
          headers: { Authorization: "Bearer " + token },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error("Failed to fetch departments");
        return;
      }

      setDepartments(data);
    } catch {
      toast.error("Server error");
    }
  }, [token]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const fetchReport = useCallback(async () => {
    if (!month || !year) {
      toast.error("Select month and year");
      return;
    }

    try {
      const params = { month, year };
      if (department) params.department = department;

      const query = new URLSearchParams(params).toString();

      const res = await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/leaves/admin/monthly-report?${query}`,
        {
          headers: { Authorization: "Bearer " + token },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message);
        return;
      }

      setLeaves(data.leaves || []);
      setSummary(data.summary || null);
      setFacultyTotals(data.facultyTotals || {});
    } catch {
      toast.error("Server error");
    }
  }, [month, year, department, token]);

  const exportToExcel = async () => {
    try {
      if (!month || !year) {
        toast.error("Select month and year");
        return;
      }

      const params = new URLSearchParams({
        month,
        year,
        department: department || "",
        format: "excel",
      });

      const res = await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/leaves/admin/monthly-report?${params.toString()}`,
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
      a.download = `monthly-leave-report-${month}-${year}.xlsx`;

      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Server error");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* HEADER */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Monthly Leave Report
            </h1>
            <p className="text-gray-500 text-md mt-1">
              Analyze monthly leave patterns of faculty members
            </p>
          </div>
        </div>

        {/* FILTERS */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex flex-wrap gap-4 items-center">
            <select
              className="border border-gray-200 px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            >
              <option value="">Select Month</option>
              {[...Array(12)].map((_, i) => (
                <option key={i} value={i + 1}>
                  {new Date(0, i).toLocaleString("default", {
                    month: "long",
                  })}
                </option>
              ))}
            </select>

            <select
              className="border border-gray-200 px-3 py-2 rounded-lg text-sm"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            >
              <option value="">Select Year</option>
              {[...Array(6)].map((_, i) => {
                const currentYear = new Date().getFullYear();
                const y = currentYear - i;
                return (
                  <option key={y} value={y}>
                    {y}
                  </option>
                );
              })}
            </select>

            <select
              className="border border-gray-200 px-3 py-2 rounded-lg text-sm"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>

            <button
              onClick={fetchReport}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm shadow"
            >
              Generate Report
            </button>

            <button
              onClick={exportToExcel}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm shadow"
            >
              Export Excel
            </button>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            {[
              { label: "Total Leaves", value: summary.total, color: "blue" },
              { label: "Approved", value: summary.approved, color: "green" },
              { label: "Pending", value: summary.pending, color: "yellow" },
              { label: "Rejected", value: summary.rejected, color: "red" },
              { label: "Cancelled", value: summary.cancelled, color: "gray" },
              {
                label: "Leave Days",
                value: summary.totalLeaveDays,
                color: "purple",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow transition"
              >
                <p className="text-xs text-gray-500">{item.label}</p>
                <p className="text-2xl font-bold mt-1">{item.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* FACULTY TOTALS */}
        {Object.keys(facultyTotals).length > 0 && (
          <div>
            <button
              onClick={() => setShowFacultyTotals(!showFacultyTotals)}
              className="text-blue-600 font-medium text-sm"
            >
              {showFacultyTotals
                ? "Hide Faculty Totals"
                : "View Faculty Totals"}
            </button>

            {showFacultyTotals && (
              <div className="mt-4 grid md:grid-cols-4 gap-4">
                {Object.entries(facultyTotals).map(([name, days]) => (
                  <div
                    key={name}
                    className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow"
                  >
                    <p className="text-sm text-gray-600">{name}</p>
                    <p className="text-lg font-semibold mt-1">{days} days</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TABLE */}
        {leaves.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="max-h-[500px] overflow-y-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-4">FACULTY</th>
                    <th>DEPARTMENT</th>
                    <th>TYPE</th>
                    <th>FROM</th>
                    <th>TO</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {leaves.map((l, index) => (
                    <tr
                      key={l._id}
                      className={`border-t ${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-blue-50 transition`}
                    >
                      <td className="p-4 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-semibold">
                          {l.faculty?.name?.charAt(0)}
                        </div>
                        {l.faculty?.name}
                      </td>

                      <td>{l.department?.name}</td>

                      <td className="capitalize">{l.leaveType}</td>

                      <td>
                        {new Date(l.fromDate).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      <td>
                        {new Date(l.toDate).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      <td>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold
                  ${
                    l.status === "approved"
                      ? "bg-green-100 text-green-700"
                      : l.status === "pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : l.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-gray-200 text-gray-700"
                  }`}
                        >
                          {l.status?.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {summary && leaves.length === 0 && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center text-gray-500">
            No leave records found for selected filters.
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default AdminMonthlyReport;
