import React, { useEffect, useState } from "react";
import HODLayout from "../layouts/HODLayout";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
);

function Reports() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetch(
      "https://leave-management-system-cp8o.onrender.com/api/reports/analytics/hod",
      {
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      },
    )
      .then((res) => res.json())
      .then((data) => setAnalytics(data))
      .catch((err) => console.error(err));
  }, []);

  if (!analytics) {
    return (
      <HODLayout>
        <div className="p-10 text-center text-gray-500">
          Loading analytics...
        </div>
      </HODLayout>
    );
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
  };

  // ================= MONTHLY =================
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

  const monthlyData = {
    labels: analytics.monthlyTrend.map((m) => monthNames[m._id]),
    datasets: [
      {
        label: "Leaves",
        data: analytics.monthlyTrend.map((m) => m.count),
        backgroundColor: "#3b82f6",
      },
    ],
  };

  // ================= TYPE =================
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
      },
    ],
  };

  // ================= FACULTY =================
  const facultyData = {
    labels: analytics.facultyWise.map((f) => f.name),
    datasets: [
      {
        label: "Total Leaves",
        data: analytics.facultyWise.map((f) => f.count),
        backgroundColor: "#6366f1",
      },
    ],
  };

  // ================= DURATION =================
  const durationData = {
    labels: Object.keys(analytics.durationBuckets),
    datasets: [
      {
        label: "Leave Count",
        data: Object.values(analytics.durationBuckets),
        backgroundColor: "#10b981",
      },
    ],
  };

  // ================= YEAR OVER YEAR =================
  const months = [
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
  const yearMap = {};

  analytics.yearlyData.forEach((item) => {
    const { year, month } = item._id;
    if (!yearMap[year]) yearMap[year] = Array(12).fill(0);
    yearMap[year][month - 1] = item.count;
  });

  const yearComparisonData = {
    labels: months,
    datasets: Object.keys(yearMap).map((year, index) => ({
      label: year,
      data: yearMap[year],
      borderColor: index === 0 ? "#3b82f6" : "#ef4444",
      backgroundColor: "transparent",
      tension: 0.4,
    })),
  };

  return (
    <HODLayout>
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-blue-900 tracking-tight">
          Department Leave Analytics
        </h1>
        <p className="text-gray-500 mt-2">
          Overview of leave patterns and trends in your department
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="mb-4 font-semibold">Monthly Leave Trend</h2>
          <div className="h-64">
            <Bar data={monthlyData} options={chartOptions} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="mb-4 font-semibold">Leave Type Distribution</h2>
          <div className="h-64">
            <Doughnut data={typeData} options={chartOptions} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="mb-4 font-semibold">
            {" "}
            Faculty-wise Leave Distribution
          </h2>
          <div className="h-64">
            <Bar data={facultyData} options={chartOptions} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="mb-4 font-semibold">Leave Duration Analysis</h2>
          <div className="h-64">
            <Bar data={durationData} options={chartOptions} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow lg:col-span-2">
          <h2 className="mb-4 font-semibold">Year-over-Year Comparison</h2>
          <div className="h-72">
            <Line data={yearComparisonData} options={chartOptions} />
          </div>
        </div>
      </div>
    </HODLayout>
  );
}

export default Reports;
