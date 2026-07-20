import React, { useEffect, useState } from "react";
import FacultyLayout from "../layouts/FacultyLayout";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay, differenceInDays } from "date-fns";
import enUS from "date-fns/locale/en-US";
import "react-big-calendar/lib/css/react-big-calendar.css";

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

function FacultyCalendar() {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [view, setView] = useState("month");
  const [date, setDate] = useState(new Date());

  // ================= FETCH =================
  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/leaves/my",
        {
          headers: {
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
        },
      );

      const data = await res.json();

      const formatted = (data.leaves || []).map((leave) => {
        const isHalfDay = leave.isHalfDay;
        const session = leave.halfDaySession;

        return {
          id: leave._id,

          // Add half-day label in title
          title: isHalfDay
            ? `${leave.leaveType.toUpperCase()} (½ - ${
                session?.charAt(0).toUpperCase() + session?.slice(1)
              })`
            : leave.leaveType.toUpperCase(),

          start: new Date(leave.fromDate),

          end: new Date(
            new Date(leave.toDate).setDate(
              new Date(leave.toDate).getDate() + 1,
            ),
          ),

          leaveType: leave.leaveType,
          status: leave.status,
          reason: leave.reason,
          isHalfDay: isHalfDay,
          halfDaySession: session,
          allDay: true,
        };
      });

      setEvents(formatted);
      setFilteredEvents(formatted);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  // ================= FILTER =================
  useEffect(() => {
    let filtered = events;

    if (typeFilter !== "all") {
      filtered = filtered.filter((e) => e.leaveType === typeFilter);
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((e) => e.status === statusFilter);
    }

    setFilteredEvents(filtered);
  }, [typeFilter, statusFilter, events]);

  // ================= SUMMARY COUNTS =================
  const totalCount = filteredEvents.length;
  const approvedCount = filteredEvents.filter(
    (e) => e.status === "approved",
  ).length;
  const pendingCount = filteredEvents.filter(
    (e) => e.status === "pending",
  ).length;
  const rejectedCount = filteredEvents.filter(
    (e) => e.status === "rejected",
  ).length;
  const cancelledCount = filteredEvents.filter(
    (e) => e.status === "cancelled",
  ).length;

  // ================= COLOR LOGIC =================
  const eventStyleGetter = (event) => {
    let backgroundColor = "#6366f1";

    if (event.status === "pending") backgroundColor = "#facc15";
    else if (event.status === "rejected") backgroundColor = "#ef4444";
    else if (event.status === "cancelled") backgroundColor = "#9ca3af";
    else if (event.status === "approved") {
      switch (event.leaveType) {
        case "casual":
          backgroundColor = "#22c55e";
          break;
        case "sick":
          backgroundColor = "#ef4444";
          break;
        case "earned":
          backgroundColor = "#8b5cf6";
          break;
        case "maternity":
          backgroundColor = "#ec4899";
          break;
        case "paternity":
          backgroundColor = "#3b82f6";
          break;
        case "duty":
          backgroundColor = "#f97316";
          break;
        case "lwp":
          backgroundColor = "#64748b";
          break;
        default:
          backgroundColor = "#6366f1";
      }
    }

    return {
      style: {
        backgroundColor,
        borderRadius: "8px",
        border: "none",
        color: "white",
        fontSize: "13px",
        paddingLeft: "6px",
      },
    };
  };

  const getDuration = () => {
    if (!selectedEvent) return 0;

    if (selectedEvent.isHalfDay) return 0.5;

    return (
      differenceInDays(
        new Date(selectedEvent.end.getTime() - 86400000),
        selectedEvent.start,
      ) + 1
    );
  };

  return (
    <FacultyLayout>
      <div className="p-8 bg-gray-100 min-h-screen">
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          {/* HEADER + FILTERS */}
          <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
            <h2 className="text-2xl font-semibold text-gray-800">
              My Leave Calendar
            </h2>

            <div className="flex gap-3">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="border rounded-lg px-4 py-2 text-sm shadow-sm"
              >
                <option value="all">All Types</option>
                <option value="casual">Casual</option>
                <option value="sick">Sick</option>
                <option value="earned">Earned</option>
                <option value="duty">Duty</option>
                <option value="lwp">LWP</option>
                <option value="maternity">Maternity</option>
                <option value="paternity">Paternity</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border rounded-lg px-4 py-2 text-sm shadow-sm"
              >
                <option value="all">All Status</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* SUMMARY CARDS */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <SummaryCard title="Total" value={totalCount} color="bg-blue-100" />
            <SummaryCard
              title="Approved"
              value={approvedCount}
              color="bg-green-100"
            />
            <SummaryCard
              title="Pending"
              value={pendingCount}
              color="bg-yellow-100"
            />
            <SummaryCard
              title="Rejected"
              value={rejectedCount}
              color="bg-red-100"
            />
            <SummaryCard
              title="Cancelled"
              value={cancelledCount}
              color="bg-gray-200"
            />
          </div>

          {/* LEGEND */}
          <Legend />

          {/* CALENDAR */}
          <Calendar
            localizer={localizer}
            events={filteredEvents}
            startAccessor="start"
            endAccessor="end"
            view={view}
            onView={setView}
            date={date}
            onNavigate={setDate}
            views={["month", "week", "day", "agenda"]}
            eventPropGetter={eventStyleGetter}
            onSelectEvent={(event) => setSelectedEvent(event)}
            popup
            style={{ height: 650 }}
          />
        </div>

        {/* MODAL */}
        {selectedEvent && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex justify-center items-center z-50 animate-fadeIn">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
              {/* HEADER */}
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-4 flex justify-between items-center">
                <h3 className="text-lg font-semibold tracking-wide">
                  Leave Details
                </h3>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="text-white text-xl hover:opacity-80"
                >
                  ✕
                </button>
              </div>

              {/* BODY */}
              <div className="p-6 space-y-6">
                {/* TYPE + STATUS */}
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">Leave Type</p>
                    <span className="inline-block mt-1 px-4 py-1 text-sm rounded-full bg-indigo-100 text-indigo-700 capitalize font-medium">
                      {selectedEvent.leaveType}
                    </span>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-gray-500">Status</p>
                    <span
                      className={`inline-block mt-1 px-4 py-1 text-sm rounded-full font-medium capitalize
                ${
                  selectedEvent.status === "approved"
                    ? "bg-green-100 text-green-700"
                    : selectedEvent.status === "pending"
                      ? "bg-yellow-100 text-yellow-700"
                      : selectedEvent.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-gray-200 text-gray-700"
                }`}
                    >
                      {selectedEvent.status}
                    </span>
                  </div>
                </div>

                {/* HALF DAY SESSION */}
                {selectedEvent.isHalfDay && (
                  <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                    <p className="text-sm text-gray-500 mb-1">Session</p>
                    <p className="text-sm font-semibold text-orange-600 capitalize">
                      Half Day – {selectedEvent.halfDaySession}
                    </p>
                  </div>
                )}

                {/* DATE DETAILS */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">From</span>
                    <span className="font-medium">
                      {selectedEvent.start.toDateString()}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">To</span>
                    <span className="font-medium">
                      {new Date(
                        selectedEvent.end.getTime() - 86400000,
                      ).toDateString()}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total Duration</span>
                    <span className="font-semibold text-indigo-600">
                      {getDuration()} {getDuration() === 0.5 ? "day" : "days"}
                    </span>
                  </div>
                </div>

                {/* REASON */}
                <div>
                  <p className="text-sm text-gray-500 mb-2">Reason</p>
                  <div className="bg-gray-100 rounded-xl p-3 text-sm text-gray-700">
                    {selectedEvent.reason}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </FacultyLayout>
  );
}

const SummaryCard = ({ title, value, color }) => (
  <div className={`${color} p-4 rounded-xl text-center`}>
    <p className="text-sm text-gray-600">{title}</p>
    <p className="text-xl font-bold">{value}</p>
  </div>
);

const Legend = () => (
  <div className="flex flex-wrap gap-4 mb-6 text-sm">
    <LegendItem color="bg-green-500" label="Approved" />
    <LegendItem color="bg-yellow-400" label="Pending" />
    <LegendItem color="bg-red-500" label="Rejected" />
    <LegendItem color="bg-gray-400" label="Cancelled" />
  </div>
);

const LegendItem = ({ color, label }) => (
  <span className="flex items-center gap-2">
    <span className={`w-3 h-3 rounded-full ${color}`}></span>
    {label}
  </span>
);

export default FacultyCalendar;
