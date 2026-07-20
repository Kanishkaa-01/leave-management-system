import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import toast from "react-hot-toast";

function AdminViewFaculty() {
  const { id } = useParams();

  const [faculty, setFaculty] = useState([]);
  const [search, setSearch] = useState("");
  const [departmentName, setDepartmentName] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // ================= FETCH FACULTY =================

  const fetchFaculty = useCallback(async () => {
    try {
      const res = await fetch(
        `https://leave-management-system-cp8o.onrender.com/api/users/department/${id}`,
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        },
      );

      if (!res.ok) throw new Error();

      const data = await res.json();

      const users = data.users || [];

      setFaculty(users);

      if (users.length > 0 && users[0].department?.name) {
        setDepartmentName(users[0].department.name);
      }
    } catch {
      toast.error("Failed to load faculty");
    }
  }, [id]);

  useEffect(() => {
    fetchFaculty();
  }, [fetchFaculty]);

  // ================= SEARCH FILTER =================

  const filteredFaculty = faculty.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase()),
  );

  // ================= ANALYTICS =================

  const activeFaculty = faculty.filter((f) => f.status === "Active").length;
  const inactiveFaculty = faculty.filter((f) => f.status === "Inactive").length;

  return (
    <AdminLayout>
      {/* PAGE HEADER */}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Department Faculty
          </h1>

          <p className="text-gray-500 text-sm mt-1">
            View and manage faculty members in this department
          </p>
        </div>

        <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold">
          {faculty.length} Faculties
        </div>
      </div>

      {/* ================= DEPARTMENT HEADER CARD ================= */}

      <div className="bg-white shadow rounded-xl p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <p className="text-gray-500 text-sm">Department</p>
            <h2 className="text-xl font-bold text-slate-900">
              {departmentName || "Department"}
            </h2>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Total Faculty</p>
            <h2 className="text-xl font-bold text-gray-800">
              {faculty.length}
            </h2>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Active Faculty</p>
            <h2 className="text-xl font-bold text-green-600">
              {activeFaculty}
            </h2>
          </div>

          <div>
            <p className="text-gray-500 text-sm">Inactive Faculty</p>
            <h2 className="text-xl font-bold text-red-600">
              {inactiveFaculty}
            </h2>
          </div>
        </div>
      </div>

      {/* ================= SEARCH BAR ================= */}

      <div className="mb-5">
        <input
          type="text"
          placeholder="Search faculty..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-80 border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
        />
      </div>

      {/* ================= FACULTY TABLE ================= */}

      <div className="bg-white rounded-2xl shadow overflow-hidden">
        {filteredFaculty.length === 0 ? (
          <div className="text-center py-14 text-gray-500">
            <p className="text-lg font-medium">
              No faculty found in this department
            </p>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wide">
              <tr>
                <th className="px-6 py-4">Faculty</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4 text-center">Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredFaculty.map((user) => (
                <tr
                  key={user._id}
                  onClick={() => {
                    setSelectedFaculty(user);
                    setShowModal(true);
                  }}
                  className="border-t hover:bg-blue-50 transition cursor-pointer"
                >
                  {/* FACULTY NAME */}

                  <td className="px-6 py-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>

                    <div className="font-medium text-gray-800">{user.name}</div>
                  </td>

                  {/* EMAIL */}

                  <td className="px-6 py-4 text-gray-600">{user.email}</td>

                  {/* ROLE */}

                  <td className="px-6 py-4 capitalize text-gray-700">
                    {user.role}
                  </td>

                  {/* STATUS */}

                  <td className="px-6 py-4 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold
                      ${
                        user.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {user.status || "Active"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && selectedFaculty && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-[500px] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}

            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-900">
                Faculty Profile
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-red-500"
              >
                ✕
              </button>
            </div>

            {/* Profile Avatar */}

            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-full bg-blue-500 text-white flex items-center justify-center text-lg font-bold">
                {selectedFaculty.name?.charAt(0).toUpperCase()}
              </div>

              <div>
                <h3 className="text-lg font-semibold">
                  {selectedFaculty.name}
                </h3>

                <p className="text-gray-500 text-sm">{selectedFaculty.email}</p>
              </div>
            </div>

            {/* Faculty Details */}

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Phone</p>
                <p className="font-medium">{selectedFaculty.phone || "-"}</p>
              </div>

              <div>
                <p className="text-gray-500">Designation</p>
                <p className="font-medium">
                  {selectedFaculty.designation || "-"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Qualification</p>
                <p className="font-medium">
                  {selectedFaculty.qualification || "-"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Employment Type</p>
                <p className="font-medium">
                  {selectedFaculty.employmentType || "-"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Joining Date</p>
                <p className="font-medium">
                  {selectedFaculty.dateOfJoining
                    ? new Date(
                        selectedFaculty.dateOfJoining,
                      ).toLocaleDateString()
                    : "-"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Status</p>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold
          ${
            selectedFaculty.status === "Active"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
                >
                  {selectedFaculty.status || "Active"}
                </span>
              </div>
            </div>

            {/* Leave Balance */}

            <div className="mt-6">
              <h3 className="font-semibold text-gray-700 mb-3">
                Leave Balance
              </h3>

              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="bg-blue-50 p-3 rounded-lg text-center">
                  Casual
                  <div className="font-bold">
                    {selectedFaculty.leaveBalance?.casual ?? 0}
                  </div>
                </div>

                <div className="bg-green-50 p-3 rounded-lg text-center">
                  Sick
                  <div className="font-bold">
                    {selectedFaculty.leaveBalance?.sick ?? 0}
                  </div>
                </div>

                <div className="bg-purple-50 p-3 rounded-lg text-center">
                  Earned
                  <div className="font-bold">
                    {selectedFaculty.leaveBalance?.earned ?? 0}
                  </div>
                </div>

                <div className="bg-yellow-50 p-3 rounded-lg text-center">
                  Duty
                  <div className="font-bold">
                    {selectedFaculty.leaveBalance?.duty ?? 0}
                  </div>
                </div>

                <div className="bg-pink-50 p-3 rounded-lg text-center">
                  Maternity
                  <div className="font-bold">
                    {selectedFaculty.leaveBalance?.maternity ?? 0}
                  </div>
                </div>

                <div className="bg-gray-100 p-3 rounded-lg text-center">
                  LWP
                  <div className="font-bold">
                    {selectedFaculty.leaveBalance?.lwp ?? 0}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminViewFaculty;
