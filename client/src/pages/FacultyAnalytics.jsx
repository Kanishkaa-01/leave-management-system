import React, { useEffect, useState } from "react";
import FacultyLayout from "../layouts/FacultyLayout";
import { Pie, Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
);

function FacultyAnalytics() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetch(
      "https://leave-management-system-cp8o.onrender.com/api/reports/analytics/faculty",
      {
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      },
    )
      .then((res) => res.json())
      .then((data) => {
        setAnalytics(data);
      })
      .catch((err) => console.error(err));
  }, []);

  if (!analytics) {
    return (
      <FacultyLayout>
        <div className="p-10 text-center text-gray-500">
          Loading analytics...
        </div>
      </FacultyLayout>
    );
  }

  if (!analytics.typeDistribution || analytics.typeDistribution.length === 0) {
    return (
      <FacultyLayout>
        <div className="p-10 text-center text-gray-500">
          No leave data available yet.
        </div>
      </FacultyLayout>
    );
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
  };

  // ================= TYPE BREAKDOWN =================
  const typeData = {
    labels: analytics.typeDistribution.map((t) => t._id),
    datasets: [
      {
        data: analytics.typeDistribution.map((t) => t.count),
        backgroundColor: [
          "#6366f1",
          "#f97316",
          "#10b981",
          "#e11d48",
          "#a855f7",
        ],
        borderWidth: 2,
        borderColor: "#ffffff",
      },
    ],
  };

  // ================= YEARLY TREND =================
  const monthNames = [
    "",
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const yearlyData = {
    labels: analytics.yearlyTrend.map((m) => monthNames[m._id]),
    datasets: [
      {
        label: "Leaves",
        data: analytics.yearlyTrend.map((m) => m.count),
        backgroundColor: "#3b82f6",
        borderRadius: 6,
      },
    ],
  };

  // ================= LEAVE BALANCE INFO =================
  const taken = analytics.leaveBalanceInfo?.takenDays || 0;
  const remaining = analytics.leaveBalanceInfo?.remainingBalance || 0;
  const total = taken + remaining;

  const utilizationPercentage =
    total === 0 ? 0 : Math.round((taken / total) * 100);

  return (
    <FacultyLayout>
      {/* PAGE HEADER */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-indigo-900 tracking-tight">
          Leave Analytics
        </h1>
        <p className="text-xl text-gray-500 mt-2">
          Overview of your leave activity
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Leave Type Breakdown */}
        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
          <h2 className="font-semibold text-gray-800 mb-4">
            Leave Type Usage Breakdown
          </h2>
          <div className="h-64">
            <Doughnut data={typeData} options={chartOptions} />
          </div>
        </div>

        {/* Yearly Trend */}
        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
          <h2 className="font-semibold text-gray-800 mb-4">
            Yearly Leave Trend
          </h2>
          <div className="h-64">
            <Bar data={yearlyData} options={chartOptions} />
          </div>
        </div>

        {/* Leave Balance Overview */}
        <div className="bg-white p-10 rounded-3xl shadow-xl lg:col-span-2 border border-gray-100 transition hover:shadow-2xl duration-300">
          <h2 className="text-xl font-semibold text-gray-800 mb-8 text-center">
            Leave Balance Overview
          </h2>

          <div className="h-96 flex items-center justify-center">
            <Pie
              data={{
                labels: [
                  `Taken (${taken} Days)`,
                  `Remaining (${remaining} Days)`,
                ],
                datasets: [
                  {
                    data: [taken, remaining],
                    backgroundColor: ["#fbbf24", "#22c55e"],
                    borderWidth: 4,
                    borderColor: "#ffffff",
                    hoverOffset: 18,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "bottom",
                    labels: {
                      usePointStyle: true,
                      pointStyle: "circle",
                      padding: 25,
                      font: {
                        size: 15,
                        weight: "500",
                      },
                    },
                  },
                  tooltip: {
                    backgroundColor: "#111827",
                    padding: 14,
                    titleFont: { size: 14 },
                    bodyFont: { size: 14 },
                    cornerRadius: 10,
                  },
                },
                animation: {
                  animateRotate: true,
                  duration: 1400,
                },
              }}
            />
          </div>

          {/* Utilization Info Below Chart */}
          <div className="mt-6 text-center">
            <p className="text-lg font-semibold text-gray-800">
              Leave Utilized: {utilizationPercentage}%
            </p>
          </div>
        </div>
      </div>
    </FacultyLayout>
  );
}

export default FacultyAnalytics;
