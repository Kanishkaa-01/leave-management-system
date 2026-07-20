import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import FacultyLayout from "../layouts/FacultyLayout";

function LeaveHistory() {
  const { id } = useParams();
  const [history, setHistory] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!id) return;
    fetch(
      `https://leave-management-system-cp8o.onrender.com/api/leaves/history/${id}`,
      {
        headers: {
          Authorization: "Bearer " + token,
        },
      },
    )
      .then((res) => res.json())
      .then((data) => setHistory(data.history || []));
  }, [id, token]);

  return (
    <FacultyLayout>
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-8 text-indigo-900">
          Leave History Timeline
        </h1>

        <div className="relative border-l-4 border-indigo-500 ml-6">
          {history.map((item, index) => (
            <div key={index} className="mb-10 ml-6">
              {/* Dot */}
              <span className="absolute -left-3 flex items-center justify-center w-6 h-6 bg-indigo-600 rounded-full ring-4 ring-white"></span>

              {/* Card */}
              <div className="bg-white shadow-lg rounded-lg p-5">
                <h3 className="text-lg font-semibold capitalize">
                  {item.action}
                </h3>

                <p className="text-gray-600 text-sm">
                  By: {item.performedBy?.name} (
                  {item.performedBy?.role === "hod"
                    ? "HOD"
                    : item.performedBy?.role?.charAt(0).toUpperCase() +
                      item.performedBy?.role?.slice(1)}
                  )
                </p>

                {item.remarks && (
                  <p className="mt-2 text-gray-700">
                    <span className="font-semibold">Remarks:</span>{" "}
                    {item.remarks}
                  </p>
                )}

                <p className="text-xs text-gray-700 mt-2">
                  {new Date(item.createdAt).toLocaleString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </p>
              </div>
            </div>
          ))}

          {history.length === 0 && (
            <p className="ml-6 text-gray-500">No history found.</p>
          )}
        </div>
      </div>
    </FacultyLayout>
  );
}

export default LeaveHistory;
