import React, { useEffect, useState } from "react";
import FacultyLayout from "../layouts/FacultyLayout";
import toast from "react-hot-toast";

function ApplyLeave() {
  const [form, setForm] = useState({
    leaveType: "casual",
    fromDate: "",
    toDate: "",
    reason: "",
    isHalfDay: false,
    halfDaySession: "",
  });

  const [document, setDocument] = useState(null);
  const [leaveBalance, setLeaveBalance] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  // ================= FETCH PROFILE =================
  const fetchProfile = async () => {
    try {
      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/users/profile",
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        },
      );

      const data = await res.json();

      if (res.ok) {
        setLeaveBalance(data.leaveBalance);
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Failed to load leave balance");
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // ================= LIVE PREVIEW =================
  useEffect(() => {
    const fetchPreview = async () => {
      if (!form.fromDate || !form.toDate) {
        setPreview(null);
        return;
      }

      try {
        const res = await fetch(
          "https://leave-management-system-cp8o.onrender.com/api/leaves/preview-days",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + localStorage.getItem("token"),
            },
            body: JSON.stringify(form),
          },
        );

        const data = await res.json();

        if (res.ok) {
          setPreview(data);
        }
      } catch {
        console.log("Preview failed");
      }
    };

    fetchPreview();
  }, [form]);

  // ================= HANDLE INPUT =================
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // ================= HANDLE FILE =================
  const handleFileChange = (e) => {
    setDocument(e.target.files[0]);
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (preview?.remainingBalance < 0) {
      toast.error("Insufficient leave balance");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      Object.keys(form).forEach((key) => {
        formData.append(key, form[key]);
      });

      if (document) {
        formData.append("document", document);
      }

      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/leaves/apply",
        {
          method: "POST",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
          body: formData,
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message);
        return;
      }

      toast.success("Leave applied successfully");

      setForm({
        leaveType: "casual",
        fromDate: "",
        toDate: "",
        reason: "",
        isHalfDay: false,
        halfDaySession: "",
      });

      setPreview(null);
      setDocument(null);
      fetchProfile();
    } catch {
      toast.error("Failed to apply leave");
    } finally {
      setLoading(false);
    }
  };

  const leaveColors = {
    casual: "bg-blue-100 text-blue-800",
    sick: "bg-green-100 text-green-800",
    earned: "bg-purple-100 text-purple-800",
    duty: "bg-yellow-100 text-yellow-800",
    maternity: "bg-pink-100 text-pink-800",
    paternity: "bg-indigo-100 text-indigo-800",
    lwp: "bg-gray-200 text-gray-800",
  };

  return (
    <FacultyLayout>
      <div className="grid md:grid-cols-3 gap-6">
        {/* ================= APPLY FORM ================= */}
        <div className="md:col-span-2 bg-white p-8 rounded-xl shadow-lg">
          <h1 className="text-2xl font-bold mb-6 text-indigo-900">
            Apply Leave
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <select
              name="leaveType"
              value={form.leaveType}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg"
              required
            >
              <option value="casual">Casual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="earned">Earned Leave</option>
              <option value="duty">Duty Leave</option>
              <option value="maternity">Maternity Leave</option>
              <option value="paternity">Paternity Leave</option>
              <option value="lwp">Leave Without Pay</option>
            </select>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                name="isHalfDay"
                checked={form.isHalfDay}
                onChange={(e) => {
                  const checked = e.target.checked;

                  setForm((prev) => ({
                    ...prev,
                    isHalfDay: checked,
                    toDate: checked ? prev.fromDate : prev.toDate,
                  }));
                }}
              />
              <label className="text-sm font-medium">Apply as Half Day</label>
            </div>

            {form.isHalfDay && (
              <select
                name="halfDaySession"
                value={form.halfDaySession}
                onChange={handleChange}
                className="w-full border p-3 rounded-lg"
                required
              >
                <option value="">Select Session</option>
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
              </select>
            )}

            <input
              type="date"
              name="fromDate"
              value={form.fromDate}
              onChange={(e) => {
                const value = e.target.value;

                setForm((prev) => ({
                  ...prev,
                  fromDate: value,
                  toDate: prev.isHalfDay ? value : prev.toDate,
                }));
              }}
              className="w-full border p-3 rounded-lg"
              required
            />

            <input
              type="date"
              name="toDate"
              value={form.toDate}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg"
              required
              disabled={form.isHalfDay}
            />

            <textarea
              name="reason"
              placeholder="Reason for leave"
              value={form.reason}
              onChange={handleChange}
              className="w-full border p-3 rounded-lg"
              required
            />

            {/* ================= LIVE PREVIEW ================= */}
            {preview && (
              <div className="mt-8 bg-blue-50/40 border border-blue-100 rounded-lg px-6 py-5">
                <h3 className="text-base font-semibold text-gray-800 mb-4">
                  Leave Calculation
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Working Days</span>
                    <span className="font-medium text-gray-900">
                      {preview?.workingDays}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Deduction</span>
                    <span
                      className={`font-medium ${
                        preview?.deductionAmount === 0
                          ? "text-green-600"
                          : "text-yellow-600"
                      }`}
                    >
                      - {preview?.deductionAmount}
                    </span>
                  </div>

                  {preview?.deductionAmount === 0 ? (
                    <div className="mt-4 p-3 rounded-lg bg-blue-100 border border-blue-200 text-blue-800 text-sm font-medium">
                      ✔ This leave type does not affect your leave balance.
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Current Balance</span>
                        <span className="font-medium text-gray-900">
                          {preview?.currentBalance}
                        </span>
                      </div>

                      <div className="border-t pt-4 mt-4 flex justify-between items-center">
                        <span className="text-base font-semibold text-gray-800">
                          Remaining Balance
                        </span>
                        <span
                          className={`text-xl font-bold ${
                            preview?.remainingBalance < 0
                              ? "text-red-600"
                              : "text-green-600"
                          }`}
                        >
                          {preview?.remainingBalance}
                        </span>
                      </div>

                      {preview?.remainingBalance < 0 && (
                        <div className="mt-4 text-sm text-red-600 font-medium">
                          ⚠ Insufficient leave balance for this request.
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">
                Attach Supporting Document (Optional)
              </label>
              <input
                type="file"
                onChange={handleFileChange}
                className="w-full border p-2 rounded-lg bg-gray-50"
                accept=".pdf,.jpg,.jpeg,.png"
              />
            </div>

            <button
              type="submit"
              disabled={
                loading ||
                (preview?.deductionAmount !== 0 &&
                  preview?.remainingBalance < 0)
              }
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading ? "Applying..." : "Apply Leave"}
            </button>
          </form>
        </div>

        {/* ================= LEAVE BALANCE PANEL ================= */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-lg font-semibold mb-4 text-gray-800">
            My Leave Balance
          </h2>

          {leaveBalance ? (
            <div className="grid gap-3">
              {Object.entries(leaveBalance).map(([key, value]) => (
                <div
                  key={key}
                  className={`p-3 rounded-lg ${
                    leaveColors[key] || "bg-gray-100"
                  }`}
                >
                  <div className="capitalize font-medium">{key}</div>
                  <div className="text-xl font-bold">{value}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-500 text-sm">Loading balance...</div>
          )}
        </div>
      </div>
    </FacultyLayout>
  );
}

export default ApplyLeave;
