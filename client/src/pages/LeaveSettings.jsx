import React, { useEffect, useState, useCallback } from "react";
import AdminLayout from "../layouts/AdminLayout";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";

function LeaveSettings() {
  const token = localStorage.getItem("token");

  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    code: "",
    defaultDays: 0,
    maxCarryForward: 0,
    isPaid: true,
    requiresApproval: true,
  });

  // ================= FETCH =================
  const fetchLeaveTypes = useCallback(async () => {
    try {
      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/leave-types",
        {
          headers: { Authorization: "Bearer " + token },
        },
      );

      const data = await res.json();
      setLeaveTypes(data);
    } catch (error) {
      console.error("Fetch Leave Types Error:", error);
      toast.error("Failed to load leave types");
    }
  }, [token]);

  useEffect(() => {
    fetchLeaveTypes();
  }, [fetchLeaveTypes]);

  // ================= VALIDATION =================
  const validate = () => {
    if (!form.name.trim()) {
      toast.error("Leave name is required");
      return false;
    }

    if (!form.code.trim()) {
      toast.error("Leave code is required");
      return false;
    }

    if (form.defaultDays < 0) {
      toast.error("Default days cannot be negative");
      return false;
    }

    if (form.maxCarryForward < 0) {
      toast.error("Carry forward cannot be negative");
      return false;
    }

    return true;
  };

  // ================= CREATE =================
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    try {
      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/leave-types",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({
            ...form,
            name: form.name.trim(),
            code: form.code.trim().toUpperCase(),
          }),
        },
      );

      if (!res.ok) {
        toast.error("Creation failed");
        return;
      }

      toast.success("Leave Type Created");

      setForm({
        name: "",
        code: "",
        defaultDays: 0,
        maxCarryForward: 0,
        isPaid: true,
        requiresApproval: true,
      });

      fetchLeaveTypes();
    } catch {
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  // ================= DELETE =================
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this leave type?")) return;

    try {
      await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/leave-types/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: "Bearer " + token },
        },
      );

      toast.success("Leave Type Deleted");
      fetchLeaveTypes();
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Leave Settings</h1>

        {/* CREATE FORM */}
        <form
          onSubmit={handleCreate}
          className="bg-white p-6 rounded-2xl shadow mb-8 space-y-6"
        >
          <h2 className="text-lg font-semibold">Add Leave Type</h2>

          {/* Name */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Leave Name *
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="border p-3 w-full rounded-lg"
            />
          </div>

          {/* Code */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Leave Code *
            </label>
            <input
              value={form.code}
              onChange={(e) =>
                setForm({ ...form, code: e.target.value.toUpperCase() })
              }
              className="border p-3 w-full rounded-lg"
            />
          </div>

          {/* Default Days */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Default Days
            </label>
            <input
              type="number"
              value={form.defaultDays}
              onChange={(e) =>
                setForm({ ...form, defaultDays: Number(e.target.value) })
              }
              className="border p-3 w-full rounded-lg"
            />
          </div>

          {/* Carry Forward */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Max Carry Forward
            </label>
            <input
              type="number"
              value={form.maxCarryForward}
              onChange={(e) =>
                setForm({
                  ...form,
                  maxCarryForward: Number(e.target.value),
                })
              }
              className="border p-3 w-full rounded-lg"
            />
          </div>

          {/* Toggles */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isPaid}
                onChange={(e) => setForm({ ...form, isPaid: e.target.checked })}
              />
              Paid Leave
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.requiresApproval}
                onChange={(e) =>
                  setForm({
                    ...form,
                    requiresApproval: e.target.checked,
                  })
                }
              />
              Requires Approval
            </label>
          </div>

          <button
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg"
          >
            {loading ? "Creating..." : "Add Leave Type"}
          </button>
        </form>

        {/* TABLE */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Existing Leave Types</h2>

          <table className="w-full text-left">
            <thead className="bg-gray-100 text-sm">
              <tr>
                <th className="p-3">Name</th>
                <th>Code</th>
                <th>Default Days</th>
                <th>Carry Forward</th>
                <th>Paid</th>
                <th>Status</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {leaveTypes.map((lt) => (
                <tr key={lt._id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{lt.name}</td>
                  <td>{lt.code}</td>
                  <td>{lt.defaultDays}</td>
                  <td>{lt.maxCarryForward}</td>
                  <td>{lt.isPaid ? "Yes" : "No"}</td>

                  <td>
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        lt.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {lt.status}
                    </span>
                  </td>

                  <td className="text-center">
                    <button
                      onClick={() => handleDelete(lt._id)}
                      className="p-2 rounded hover:bg-red-100 transition"
                      title="Delete"
                    >
                      <Trash2 size={18} className="text-red-600" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

export default LeaveSettings;
