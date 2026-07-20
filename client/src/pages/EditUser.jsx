import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import toast from "react-hot-toast";

function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
    department: "",
    status: "Active",
  });

  // Fetch departments
  useEffect(() => {
    const fetchDepartments = async () => {
      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/departments",
        {
          headers: { Authorization: "Bearer " + token },
        },
      );
      const data = await res.json();
      setDepartments(data);
    };

    fetchDepartments();
  }, [token]);

  // Fetch user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(
          `https://leave-management-system-cp8o.onrender.com/api/admin/users/${id}`,
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          },
        );

        const data = await res.json();

        if (!res.ok) {
          toast.error(data.message || "Failed to fetch user");
          return;
        }

        const user = data.user || data;

        setForm({
          name: user.name || "",
          email: user.email || "",
          password: "",
          role: user.role || "faculty",
          department: user.department?._id || "",
          status: user.status || "Active",
        });
      } catch {
        toast.error("Server error while fetching user");
      }
    };

    fetchUser();
  }, [id, token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      // REMOVE EMPTY PASSWORD
      const payload = {
        name: form.name,
        email: form.email,
        role: form.role,
        department: form.role === "admin" ? null : form.department,
        status: form.status,
      };

      // ONLY SEND PASSWORD IF ENTERED
      if (form.password.trim()) {
        payload.password = form.password;
      }

      const res = await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/admin/users/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Update failed");
        return;
      }

      toast.success("User updated successfully");
      navigate("/admin/users");
    } catch {
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };
  return (
    <AdminLayout>
      <div className="min-h-screen bg-gray-100 px-8 py-6">
        {/* PAGE HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Edit User</h1>

          <p className="text-gray-500 mt-2">
            Update user account details, permissions, and department assignment.
          </p>
        </div>

        {/* FULL PAGE SECTION */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          {/* TOP BANNER */}
          <div className="bg-gradient-to-r from-slate-800 via-slate-900 to-slate-800 px-10 py-6">
            <h2 className="text-2xl font-semibold text-white">
              User Information
            </h2>
          </div>

          {/* FORM AREA */}
          <form onSubmit={handleSubmit} className="p-10 space-y-10">
            {/* BASIC DETAILS */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-6">
                Basic Details
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* FULL NAME */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Full Name
                  </label>

                  <input
                    name="name"
                    placeholder="Enter full name"
                    value={form.name}
                    onChange={handleChange}
                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none transition"
                  />
                </div>

                {/* EMAIL */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Email Address
                  </label>

                  <input
                    name="email"
                    placeholder="Enter email address"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none transition"
                  />
                </div>
              </div>
            </div>

            {/* ACCOUNT SETTINGS */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-6">
                Account Settings
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* PASSWORD */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    New Password
                  </label>

                  <input
                    type="password"
                    name="password"
                    placeholder="Leave blank to keep current password"
                    value={form.password}
                    onChange={handleChange}
                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none transition"
                  />
                </div>

                {/* ROLE */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    User Role
                  </label>

                  <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none transition"
                  >
                    <option value="faculty">Faculty</option>
                    <option value="hod">HOD</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
            </div>

            {/* ORGANIZATIONAL SETTINGS */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-6">
                Organizational Settings
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* DEPARTMENT */}
                {form.role !== "admin" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">
                      Department
                    </label>

                    <select
                      name="department"
                      value={form.department}
                      onChange={handleChange}
                      className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none transition"
                    >
                      <option value="">Select Department</option>

                      {departments.map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* STATUS */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Account Status
                  </label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none transition"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate("/admin/users")}
                className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Cancel
              </button>

              <button
                disabled={loading}
                className={`px-8 py-3 rounded-xl text-white font-medium shadow-lg transition-all duration-300 ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-slate-800 hover:bg-slate-900 hover:scale-[1.02]"
                }`}
              >
                {loading ? "Updating..." : "Update User"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}

export default EditUser;
