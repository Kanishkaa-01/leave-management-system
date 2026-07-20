import React, { useState, useEffect } from "react";
import AdminLayout from "../layouts/AdminLayout";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

function AddUser() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "faculty",
    department: "",
    status: "Active",
  });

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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "role" && value === "admin" ? { department: "" } : {}),
    }));
  };

  const validate = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!form.name.trim()) {
      toast.error("Name is required");
      return false;
    }

    if (!emailRegex.test(form.email)) {
      toast.error("Invalid email format");
      return false;
    }

    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return false;
    }

    if (!form.role) {
      toast.error("Select a role");
      return false;
    }

    if ((form.role === "faculty" || form.role === "hod") && !form.department) {
      toast.error("Department is required for faculty/HOD");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    try {
      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/admin/users",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({
            ...form,
            name: form.name.trim(),
            email: form.email.trim(),
            role: form.role.toLowerCase(),
            department: form.role === "admin" ? null : form.department,
          }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "User creation failed");
        return;
      }

      toast.success("User created successfully");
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
          <h1 className="text-3xl font-bold text-gray-800">Add User</h1>

          <p className="text-sm md:text-lg text-gray-500 mt-1">
            Create user accounts, assign organizational roles, and manage
            department access.
          </p>
        </div>

        {/* FULL PAGE SECTION */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          {/* TOP BANNER */}
          <div className="bg-gradient-to-r from-slate-800 via-slate-900 to-slate-800 px-10 py-6">
            <h2 className="text-2xl font-semibold text-white">User Details</h2>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="p-10 space-y-10">
            {/* BASIC DETAILS */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-6">
                Basic Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* FULL NAME */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Full Name
                  </label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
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
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter official email"
                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none transition"
                  />
                </div>
              </div>
            </div>

            {/* ACCOUNT DETAILS */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-6">
                Account Details
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* PASSWORD */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Password
                  </label>

                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Create secure password"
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

            {/* ORGANIZATION DETAILS */}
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
            <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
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
                {loading ? "Creating..." : "Create User"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AddUser;
