import React, { useEffect, useState, useCallback } from "react";
import AdminLayout from "../layouts/AdminLayout";
import { Plus, Trash2, Pencil } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

function AdminUsers() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // ================= FILTER STATES =================
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");

  // ================= PAGINATION =================
  const [page, setPage] = useState(1);
  const usersPerPage = 8;

  // ================= FETCH USERS =================
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/admin/users",
        {
          headers: { Authorization: "Bearer " + token },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Failed to fetch users");
        return;
      }

      setUsers(data);
    } catch {
      toast.error("Server error while fetching users");
    } finally {
      setLoading(false);
    }
  }, [token]);

  // ================= FETCH DEPARTMENTS =================
  const fetchDepartments = useCallback(async () => {
    try {
      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/departments",
        {
          headers: { Authorization: "Bearer " + token },
        },
      );

      const data = await res.json();

      if (!res.ok) return;

      setDepartments(data);
    } catch {
      console.error("Failed to fetch departments");
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
  }, [fetchUsers, fetchDepartments]);

  // ================= FILTER USERS =================
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());

    const matchesRole = roleFilter ? user.role === roleFilter : true;

    const matchesDepartment = departmentFilter
      ? user.department?._id === departmentFilter
      : true;

    return matchesSearch && matchesRole && matchesDepartment;
  });

  // ================= PAGINATION =================
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const startIndex = (page - 1) * usersPerPage;

  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + usersPerPage,
  );

  useEffect(() => {
    if (page > totalPages && totalPages !== 0) {
      setPage(1);
    }
  }, [totalPages, page]);

  // ================= DELETE USER =================
  const handleDeleteUser = async () => {
    try {
      setDeleting(true);

      const res = await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/admin/users/${selectedUser._id}`,
        {
          method: "DELETE",
          headers: { Authorization: "Bearer " + token },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Delete failed");
        return;
      }

      toast.success("User deleted successfully");

      setUsers((prev) => prev.filter((user) => user._id !== selectedUser._id));

      setShowDeleteModal(false);
      setSelectedUser(null);
    } catch {
      toast.error("Server error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout>
      {/* HEADER */}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">User Management</h1>

          <p className="text-gray-500 text-md mt-1">
            Manage administrators, HODs and faculty users
          </p>
        </div>

        <button
          onClick={() => navigate("/admin/users/add")}
          className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-900 transition"
        >
          <Plus size={18} /> Add User
        </button>
      </div>

      {/* SEARCH + FILTERS */}

      <div className="bg-white p-4 rounded-xl shadow mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* SEARCH */}

        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="border p-2 rounded-lg focus:ring-2 focus:ring-blue-500"
        />

        {/* ROLE FILTER */}

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="border p-2 rounded-lg"
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="hod">HOD</option>
          <option value="faculty">Faculty</option>
        </select>

        {/* DEPARTMENT FILTER */}

        <select
          value={departmentFilter}
          onChange={(e) => {
            setDepartmentFilter(e.target.value);
            setPage(1);
          }}
          className="border p-2 rounded-lg"
        >
          <option value="">All Departments</option>

          {departments.map((dept) => (
            <option key={dept._id} value={dept._id}>
              {dept.name}
            </option>
          ))}
        </select>

        {/* RESET FILTERS */}

        <button
          onClick={() => {
            setSearch("");
            setRoleFilter("");
            setDepartmentFilter("");
            setPage(1);
          }}
          className="bg-gray-100 hover:bg-gray-200 rounded-lg px-4 py-2 font-medium"
        >
          Reset Filters
        </button>
      </div>

      {/* USERS TABLE */}

      <div className="bg-white shadow rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wide">
              <tr>
                <th className="px-6 py-4 text-left">User</th>
                <th className="px-6 py-4 text-left">Email</th>
                <th className="px-6 py-4 text-center">Role</th>
                <th className="px-6 py-4 text-center">Department</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-gray-500">
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-gray-500">
                    No users found
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold text-sm">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>

                      <span className="font-medium text-gray-800">
                        {user.name}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-gray-600">{user.email}</td>

                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase
                          ${
                            user.role === "admin"
                              ? "bg-red-100 text-red-700"
                              : user.role === "hod"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-indigo-100 text-indigo-700"
                          }`}
                      >
                        {user.role === "hod"
                          ? "HOD"
                          : user.role.charAt(0).toUpperCase() +
                            user.role.slice(1)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-center">
                      {user.department?.name || "—"}
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase ${
                          user.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        {/* EDIT BUTTON */}
                        <button
                          onClick={() =>
                            navigate(`/admin/users/edit/${user._id}`)
                          }
                          className="p-2 rounded-lg hover:bg-blue-100"
                        >
                          <Pencil size={18} className="text-blue-600" />
                        </button>

                        {/* DELETE BUTTON */}
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowDeleteModal(true);
                          }}
                          className="p-2 rounded-lg hover:bg-red-100"
                        >
                          <Trash2 size={18} className="text-red-500" />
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

      {/* PAGINATION */}

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-40"
          >
            Previous
          </button>

          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`px-4 py-2 rounded ${
                page === i + 1
                  ? "bg-slate-800 text-white"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {i + 1}
            </button>
          ))}

          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* DELETE MODAL */}

      {showDeleteModal && selectedUser && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
          onClick={() => setShowDeleteModal(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-[420px] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold text-center mb-4">Delete User</h2>

            <p className="text-center text-gray-500 mb-6">
              Are you sure you want to delete
              <span className="font-semibold text-gray-700">
                {" "}
                {selectedUser.name}{" "}
              </span>
              ?
            </p>

            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-lg border"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteUser}
                disabled={deleting}
                className="px-4 py-2 rounded-lg bg-red-600 text-white"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminUsers;
