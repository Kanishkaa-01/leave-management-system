import React, { useEffect, useState, useCallback } from "react";
import AdminLayout from "../layouts/AdminLayout";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, Users, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

function AdminDepartments() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  // ================= FETCH DEPARTMENTS =================
  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/departments",
        {
          headers: { Authorization: "Bearer " + token },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        console.error("Failed to fetch departments");
        return;
      }

      setDepartments(data);
    } catch (error) {
      console.error("Fetch Departments Error:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  // ================= DELETE =================
  const handleDeleteDepartment = async () => {
    try {
      const res = await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/departments/${selectedDepartment._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        },
      );

      const data = await res.json();

      if (res.ok) {
        toast.success("Department deleted successfully");

        setDepartments((prev) =>
          prev.filter((d) => d._id !== selectedDepartment._id),
        );

        setShowDeleteModal(false);
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Failed to delete department");
    }
  };

  return (
    <AdminLayout>
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Departments</h1>
          <p className="text-gray-500 text-md mt-1">
            Manage and monitor institutional departments
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchDepartments}
            disabled={loading}
            className="p-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            onClick={() => navigate("/admin/departments/add")}
            className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition"
          >
            <Plus size={18} /> Add Department
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white shadow rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100 text-gray-600 text-sm uppercase tracking-wide">
              <tr>
                <th className="px-6 py-4 text-left">Department</th>
                <th className="px-6 py-4 text-left">HOD</th>
                <th className="px-6 py-4 text-center">Total Faculty</th>
                <th className="px-6 py-4 text-center">Active Faculty</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-gray-500">
                    Loading departments...
                  </td>
                </tr>
              ) : departments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-gray-400">
                    No departments found
                  </td>
                </tr>
              ) : (
                departments.map((dept) => (
                  <tr
                    key={dept._id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 font-semibold text-gray-800">
                      {dept.name}
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {dept.hod?.name || "Not Assigned"}
                    </td>

                    <td className="px-6 py-4 text-center font-medium">
                      {dept.totalFaculty || 0}
                    </td>

                    <td className="px-6 py-4 text-center font-medium">
                      {dept.activeFaculty || 0}
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase ${
                          dept.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {dept.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() =>
                            navigate(`/admin/departments/edit/${dept._id}`)
                          }
                          className="p-2 rounded-lg hover:bg-blue-100 transition"
                          title="Edit Department"
                        >
                          <Pencil size={18} className="text-blue-600" />
                        </button>

                        <button
                          onClick={() =>
                            navigate(`/admin/departments/faculty/${dept._id}`)
                          }
                          className="p-2 rounded-lg hover:bg-purple-100 transition"
                          title="View Faculty"
                        >
                          <Users size={18} className="text-purple-600" />
                        </button>

                        <button
                          onClick={() => {
                            setSelectedDepartment(dept);
                            setShowDeleteModal(true);
                          }}
                          className="p-2 rounded-lg hover:bg-red-100 transition"
                          title="Delete Department"
                        >
                          <Trash2 size={18} className="text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {showDeleteModal && selectedDepartment && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
          onClick={() => setShowDeleteModal(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-[420px] p-6 animate-scaleIn"
            onClick={(e) => e.stopPropagation()}
          >
            {/* ICON */}
            <div className="flex justify-center mb-4">
              <div className="w-14 h-14 flex items-center justify-center rounded-full bg-red-100 text-red-600 text-2xl">
                🗑
              </div>
            </div>

            <h2 className="text-xl font-bold text-center text-gray-800 mb-2">
              Delete Department
            </h2>

            <p className="text-center text-gray-500 mb-6">
              Are you sure you want to delete
              <span className="font-semibold text-gray-700">
                {" "}
                {selectedDepartment.name}{" "}
              </span>
              department?
            </p>

            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-lg border text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteDepartment}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminDepartments;
