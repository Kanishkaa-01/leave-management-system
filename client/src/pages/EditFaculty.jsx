import React, { useEffect, useState } from "react";
import HODLayout from "../layouts/HODLayout";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

const defaultLeaveBalance = {
  casual: 0,
  sick: 0,
  earned: 0,
  duty: 0,
  maternity: 0,
  paternity: 0,
  lwp: 0,
};

function EditFaculty() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [success, setSuccess] = useState(false);

  // ================= FETCH =================
  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/users/faculty", {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        });

        const data = await res.json();

        const selected = data.faculty.find((f) => f._id === id);

        setForm({
          ...selected,
          leaveBalance: {
            ...defaultLeaveBalance,
            ...(selected.leaveBalance || {}),
          },
        });
      } catch {
        toast.error("Failed to load faculty");
      }
    };

    fetchFaculty();
  }, [id]);

  if (!form)
    return (
      <HODLayout>
        <div className="p-8">Loading...</div>
      </HODLayout>
    );

  // ================= VALIDATION =================
  const validateForm = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/;

    if (!form.name || !form.name.trim()) {
      toast.error("Name is required");
      return false;
    }

    if (!emailRegex.test(form.email)) {
      toast.error("Invalid email format");
      return false;
    }

    if (!phoneRegex.test(form.phone)) {
      toast.error("Phone number must be 10 digits");
      return false;
    }

    if (!form.employeeId || !form.employeeId.trim()) {
      toast.error("Employee ID is required");
      return false;
    }

    if (password && password !== confirmPassword) {
      toast.error("Passwords do not match");
      return false;
    }

    return true;
  };

  // ================= SUBMIT =================
  const handleUpdate = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);

      // ✅ FIX: Send only the fields the backend needs — clean payload
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        employeeId: form.employeeId,   // ✅ was being sent but backend ignored it — now fixed on both sides
        designation: form.designation,
        status: form.status,
        leaveBalance: form.leaveBalance,
      };

      // Only include password if the HOD typed a new one
      if (password) {
        payload.password = password;
      }

      const res = await fetch(
        `http://localhost:5000/api/users/faculty/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message);
        return;
      }

      setSuccess(true);
      toast.success("Faculty Updated Successfully!");

      setTimeout(() => {
        navigate("/hod/faculty");
      }, 1500);
    } catch {
      toast.error("Update failed");
    } finally {
      setLoading(false);
      setShowModal(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLeaveChange = (field, value) => {
    const cleanValue = value.replace(/[^0-9]/g, "");

    setForm({
      ...form,
      leaveBalance: {
        ...form.leaveBalance,
        [field]: cleanValue === "" ? 0 : Number(cleanValue),
      },
    });
  };

  const formatLabel = (key) => {
    const labels = {
      casual: "Casual Leave (CL)",
      sick: "Sick Leave (SL)",
      earned: "Earned Leave (EL)",
      duty: "Duty Leave",
      maternity: "Maternity Leave",
      paternity: "Paternity Leave",
      lwp: "Leave Without Pay (LWP)",
    };
    return labels[key];
  };

  return (
    <HODLayout>
      <h1 className="text-2xl font-bold mb-6 text-blue-900">Edit Faculty</h1>

      <form className="bg-white p-8 rounded-xl shadow-lg space-y-8">

        {/* BASIC INFO */}
        <div>
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Basic Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="border p-3 rounded-lg"
              placeholder="Full Name"
            />
            <input
              name="email"
              value={form.email}
              onChange={handleChange}
              className="border p-3 rounded-lg"
              placeholder="Official Email"
            />
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="border p-3 rounded-lg"
              placeholder="Phone Number"
            />
            {/* ✅ employeeId field — now properly included in payload */}
            <input
              name="employeeId"
              value={form.employeeId || ""}
              onChange={handleChange}
              className="border p-3 rounded-lg"
              placeholder="Employee ID"
            />

            <select
              name="designation"
              value={form.designation}
              onChange={handleChange}
              className="border p-3 rounded-lg"
            >
              <option>Assistant Professor</option>
              <option>Associate Professor</option>
              <option>Professor</option>
            </select>
          </div>
        </div>

        {/* ACCOUNT DETAILS */}
        <div>
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Account Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="password"
              placeholder="New Password (leave blank to keep current)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border p-3 rounded-lg"
            />
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="border p-3 rounded-lg"
            />

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="border p-3 rounded-lg"
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
        </div>

        {/* LEAVE ALLOCATION */}
        <div className="bg-gray-50 p-6 rounded-xl">
          <h2 className="text-xl font-semibold mb-6 text-gray-800">
            Leave Allocation
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.entries(form.leaveBalance).map(([key, value]) => (
              <div key={key}>
                <label className="block text-sm font-medium mb-1">
                  {formatLabel(key)}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={value}
                  onChange={(e) => handleLeaveChange(key, e.target.value)}
                  className="w-full border p-3 rounded-lg bg-white focus:ring-2 focus:ring-blue-400"
                />
              </div>
            ))}
          </div>
        </div>

        {/* UPDATE BUTTON */}
        <button
          type="button"
          onClick={() => setShowModal(true)}
          disabled={loading}
          className={`px-6 py-3 rounded-lg text-white transition ${
            success
              ? "bg-green-600 animate-pulse"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading
            ? "Updating..."
            : success
            ? "Updated Successfully ✓"
            : "Update Faculty"}
        </button>
      </form>

      {/* CONFIRMATION MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-xl shadow-xl w-96">
            <h3 className="text-lg font-semibold mb-4">Confirm Update</h3>
            <p className="mb-6">
              Are you sure you want to update this faculty?
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                className="px-4 py-2 rounded bg-blue-600 text-white"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </HODLayout>
  );
}

export default EditFaculty;