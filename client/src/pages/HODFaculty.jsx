import React, { useEffect, useState } from "react";
import HODLayout from "../layouts/HODLayout";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { Mail, Phone, IdCard, CircleCheck, CircleX } from "lucide-react";

function HODFaculty() {
  const [faculty, setFaculty] = useState([]);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // ================= FETCH FACULTY =================
  const fetchFaculty = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/users/faculty", {
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });

      const data = await res.json();

      if (res.ok) {
        setFaculty(data.faculty || []);
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Failed to load faculty");
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, [location]);

  // ================= DELETE =================
  const confirmDelete = async () => {
    try {
      setDeleting(true);

      const res = await fetch(
        `http://localhost:5000/api/users/faculty/${deleteModal._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message);
        return;
      }

      toast.success("Faculty marked as Inactive");
      setDeleteModal(null);
      fetchFaculty();
    } catch {
      toast.error("Error deleting faculty");
    }

    setDeleting(false);
  };

  return (
    <HODLayout>
      {/* HEADER */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-4xl font-bold text-blue-900 tracking-tight">
            Faculty Management
          </h1>
          <p className="text-gray-500 mt-2">
            View and manage faculty members in your department
          </p>
        </div>

        <button
          onClick={() => navigate("/hod/faculty/add")}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 shadow"
        >
          + Add Faculty
        </button>
      </div>

      {/* GRID */}
      {faculty.length === 0 ? (
        <div className="bg-white p-10 rounded-xl shadow text-center text-gray-500">
          No faculty found
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {faculty.map((f) => (
            <div
              key={f._id}
              className="bg-white rounded-xl shadow-md border border-gray-100 p-6
              transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
            >
              {/* PROFILE */}
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-semibold mb-2">
                  {f.name?.slice(0, 2).toUpperCase()}
                </div>

                <h3 className="font-semibold text-gray-800 text-lg">
                  {f.name}
                </h3>

                <p className="text-sm text-gray-900">{f.designation}</p>
              </div>

              {/* DIVIDER BEFORE DETAILS */}
              <div className="border-t my-4"></div>

              {/* DETAILS */}

              <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                {/* EMAIL */}
                <div className="flex items-center gap-2 text-gray-900">
                  <Mail size={16} className="text-gray-400" />
                  <span className="truncate">{f.email}</span>
                </div>

                {/* PHONE */}
                <div className="flex items-center gap-2 text-gray-900">
                  <Phone size={16} className="text-gray-400" />
                  <span>{f.phone}</span>
                </div>

                {/* EMPLOYEE ID */}
                <div className="flex items-center gap-2 text-gray-900">
                  <IdCard size={16} className="text-gray-400" />
                  <span>ID: {f.employeeId}</span>
                </div>

                {/* STATUS */}
                <div className="flex items-center gap-2">
                  {f.status === "Active" ? (
                    <CircleCheck size={16} className="text-green-500" />
                  ) : (
                    <CircleX size={16} className="text-red-500" />
                  )}

                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      f.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {f.status}
                  </span>
                </div>
              </div>

              {/* DIVIDER BEFORE LEAVE BALANCE */}
              <div className="border-t my-4"></div>

              {/* LEAVE BALANCE */}
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide text-center mb-3">
                  Leave Balance
                </h4>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="bg-blue-50 text-blue-700 p-2 rounded text-center">
                    CL
                    <br />
                    <span className="font-semibold">
                      {f.leaveBalance?.casual || 0}
                    </span>
                  </div>

                  <div className="bg-green-50 text-green-700 p-2 rounded text-center">
                    SL
                    <br />
                    <span className="font-semibold">
                      {f.leaveBalance?.sick || 0}
                    </span>
                  </div>

                  <div className="bg-purple-50 text-purple-700 p-2 rounded text-center">
                    EL
                    <br />
                    <span className="font-semibold">
                      {f.leaveBalance?.earned || 0}
                    </span>
                  </div>

                  <div className="bg-yellow-50 text-yellow-700 p-2 rounded text-center">
                    DL
                    <br />
                    <span className="font-semibold">
                      {f.leaveBalance?.duty || 0}
                    </span>
                  </div>

                  <div className="bg-pink-50 text-pink-700 p-2 rounded text-center">
                    ML
                    <br />
                    <span className="font-semibold">
                      {f.leaveBalance?.maternity || 0}
                    </span>
                  </div>

                  <div className="bg-indigo-50 text-indigo-700 p-2 rounded text-center">
                    PL
                    <br />
                    <span className="font-semibold">
                      {f.leaveBalance?.paternity || 0}
                    </span>
                  </div>
                </div>

                <div className="bg-gray-100 text-gray-700 text-xs p-2 rounded text-center mt-2">
                  LWP:{" "}
                  <span className="font-semibold">
                    {f.leaveBalance?.lwp || 0}
                  </span>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex justify-center gap-3 mt-5">
                <button
                  onClick={() => navigate(`/hod/faculty/edit/${f._id}`)}
                  className="bg-yellow-400 hover:bg-yellow-500 text-sm px-4 py-1 rounded"
                >
                  Edit
                </button>

                {f.status === "Active" && (
                  <button
                    onClick={() => setDeleteModal(f)}
                    className="bg-red-500 hover:bg-red-600 text-white text-sm px-4 py-1 rounded"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-96">
            <h3 className="text-xl font-semibold text-red-600 mb-3">
              Delete Faculty
            </h3>

            <p className="text-gray-700 mb-5">
              Are you sure you want to mark{" "}
              <span className="font-semibold">{deleteModal.name}</span> as
              Inactive?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteModal(null)}
                className="px-4 py-2 rounded-lg bg-gray-300 hover:bg-gray-400"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </HODLayout>
  );
}

export default HODFaculty;
