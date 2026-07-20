import React, { useEffect, useState } from "react";
import HODLayout from "../layouts/HODLayout";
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

function HODCalendar() {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [view, setView] = useState("month");
  const [date, setDate] = useState(new Date());
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedEvent, setSelectedEvent] = useState(null);

  // ================= FETCH =================
  useEffect(() => {
    const fetchCalendar = async () => {
      try {
        const res = await fetch(
          "https://leave-management-system-cp8o.onrender.com/api/leaves/calendar",
          {
            headers: {
              Authorization: "Bearer " + localStorage.getItem("token"),
            },
          },
        );

        const data = await res.json();

        const formatted = data.map((leave) => {
          const isHalfDay = leave.isHalfDay;
          const session = leave.halfDaySession;

          return {
            id: leave._id,
            title: isHalfDay
              ? `${leave.facultyName} (${leave.leaveType} - ½ ${session})`
              : `${leave.facultyName} (${leave.leaveType})`,
            start: new Date(leave.fromDate),

            end: new Date(
              new Date(leave.toDate).setDate(
                new Date(leave.toDate).getDate() + 1,
              ),
            ),

            leaveType: leave.leaveType,
            status: leave.status,
            facultyName: leave.facultyName,
            reason: leave.reason,
            isHalfDay,
            halfDaySession: session,
            allDay: true,
          };
        });

        setEvents(formatted);
        setFilteredEvents(formatted);
      } catch (err) {
        console.error("Calendar fetch failed", err);
      }
    };

    fetchCalendar();
  }, []);

  // ================= FILTER =================
  useEffect(() => {
    let filtered = [...events];

    if (typeFilter !== "all") {
      filtered = filtered.filter((event) => event.leaveType === typeFilter);
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((event) => event.status === statusFilter);
    }

    setFilteredEvents(filtered);
  }, [events, typeFilter, statusFilter]);

  // ================= COUNTS =================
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

  // ================= EVENT COLORS =================
  const eventStyleGetter = (event) => {
    let backgroundColor = "#6366f1";

    if (event.status === "pending") backgroundColor = "#facc15";
    else if (event.status === "rejected") backgroundColor = "#9ca3af";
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

  // ================= DURATION =================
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
    <HODLayout>
      <div className="p-8 bg-gray-100 min-h-screen">
        <div className="bg-white p-8 rounded-2xl shadow-md">
          {/* HEADER + FILTERS */}
          <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
            <h2 className="text-2xl font-semibold text-gray-800">
              Department Leave Calendar
            </h2>

            <div className="flex gap-3">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="border rounded-lg px-4 py-2 text-sm"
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
                className="border rounded-lg px-4 py-2 text-sm"
              >
                <option value="all">All Status</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* SUMMARY */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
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
              color="bg-gray-200"
            />
          </div>

          {/* LEGEND */}
          <div className="flex flex-wrap gap-6 mb-6 text-sm border-t pt-4">
            <LegendItem color="bg-yellow-400" label="Pending" />
            <LegendItem color="bg-gray-400" label="Rejected" />
            <LegendItem color="bg-green-500" label="Casual" />
            <LegendItem color="bg-red-500" label="Sick" />
            <LegendItem color="bg-purple-500" label="Earned" />
            <LegendItem color="bg-orange-500" label="Duty" />
            <LegendItem color="bg-slate-500" label="LWP" />
            <LegendItem color="bg-pink-500" label="Maternity" />
            <LegendItem color="bg-blue-500" label="Paternity" />
          </div>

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
          <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex justify-center items-center z-50">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
              {/* HEADER */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 flex justify-between items-center">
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
                {/* Faculty */}
                <div>
                  <p className="text-sm text-gray-500">Faculty</p>
                  <p className="text-lg font-semibold text-gray-800">
                    {selectedEvent.facultyName}
                  </p>
                </div>

                {/* Leave Type + Status */}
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
                    {selectedEvent.reason || "No reason provided"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </HODLayout>
  );
}

const SummaryCard = ({ title, value, color }) => (
  <div className={`${color} p-4 rounded-xl text-center`}>
    <p className="text-sm text-gray-600">{title}</p>
    <p className="text-xl font-bold">{value}</p>
  </div>
);

const LegendItem = ({ color, label }) => (
  <div className="flex items-center gap-2">
    <span className={`w-4 h-4 rounded-full ${color}`}></span>
    <span>{label}</span>
  </div>
);

export default HODCalendar;
