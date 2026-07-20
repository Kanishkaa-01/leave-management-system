import React, { useState } from "react";
import AdminLayout from "../layouts/AdminLayout";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

function AddDepartment() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(false);
  const [hodName, setHodName] = useState("");

  const [form, setForm] = useState({
    name: "",
    code: "",
    description: "",
    status: "Active",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "code") {
      setForm({ ...form, code: value.toUpperCase().replace(/\s/g, "") });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const validate = () => {
    if (!form.name.trim()) {
      toast.error("Department name is required");
      return false;
    }

    if (form.name.trim().length < 3) {
      toast.error("Department name must be at least 3 characters");
      return false;
    }

    if (form.code && form.code.length > 10) {
      toast.error("Department code cannot exceed 10 characters");
      return false;
    }

    if (hodName && hodName.trim().length < 3) {
      toast.error("Enter valid HOD name");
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
        "https://leave-management-system-cp8o.onrender.com/api/departments",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({
            ...form,
            name: form.name.trim(),
            hodName: hodName.trim(),
          }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Creation failed");
        return;
      }

      toast.success("Department created successfully");
      navigate("/admin/departments");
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
          <h1 className="text-3xl font-bold text-gray-800">Add Department</h1>

          <p className="text-sm md:text-lg text-gray-500 mt-1">
            Create and manage academic departments for the institution.
          </p>
        </div>

        {/* FULL PAGE SECTION */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          {/* TOP BANNER */}
          <div className="bg-gradient-to-r from-slate-800 via-slate-900 to-slate-800 px-10 py-6">
            <h2 className="text-2xl font-semibold text-white">
              Department Details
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
                {/* DEPARTMENT NAME */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Department Name *
                  </label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter department name"
                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none transition"
                  />
                </div>

                {/* DEPARTMENT CODE */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Department Code
                  </label>

                  <input
                    name="code"
                    value={form.code}
                    onChange={handleChange}
                    placeholder="e.g. CS, IT, BAF"
                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none transition"
                  />
                </div>
              </div>
            </div>

            {/* DESCRIPTION */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-6">
                Description
              </h3>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="5"
                placeholder="Enter department description..."
                className="w-full border border-gray-300 p-4 rounded-xl resize-none focus:ring-2 focus:ring-slate-500 outline-none transition"
              />
            </div>

            {/* ADMIN SETTINGS */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-6">
                Administrative Settings
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* HOD */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Assign HOD
                  </label>

                  <input
                    value={hodName}
                    onChange={(e) => setHodName(e.target.value)}
                    placeholder="Enter HOD full name"
                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none transition"
                  />
                </div>

                {/* STATUS */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Department Status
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
                onClick={() => navigate("/admin/departments")}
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
                {loading ? "Creating..." : "Create Department"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AddDepartment;
