import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import HODDashboard from "./pages/HODDashboard";
import FacultyDashboard from "./pages/FacultyDashboard";
import ApplyLeave from "./pages/ApplyLeave";
import PendingLeaves from "./pages/PendingLeaves";
import MyLeaves from "./pages/MyLeaves";
import LeaveHistory from "./pages/LeaveHistory";
import FacultyCalendar from "./pages/FacultyCalendar";
import Profile from "./pages/Profile";
import { Toaster } from "react-hot-toast";
import ProtectedRoute from "./components/ProtectedRoute";
import AllRequests from "./pages/AllRequests";
import HODFaculty from "./pages/HODFaculty";
import AddFaculty from "./pages/AddFaculty";
import EditFaculty from "./pages/EditFaculty";
import HODProfile from "./pages/HODProfile";
import HODCalendar from "./pages/HODCalendar";
import AdminDepartments from "./pages/AdminDepartments";
import AddDepartment from "./pages/AddDepartment";
import AdminUsers from "./pages/AdminUsers";
import AddUser from "./pages/AddUser";
import EditUser from "./pages/EditUser";
import EditDepartment from "./pages/EditDepartment";
import LeaveSettings from "./pages/LeaveSettings";
import Reports from "./pages/Reports";
import FacultyAnalytics from "./pages/FacultyAnalytics";
import Notifications from "./pages/Notifications";
import AdminTodayLeaves from "./pages/AdminTodayLeaves";
import AdminLeaveRecords from "./pages/AdminLeaveRecords";
import AdminMonthlyReport from "./pages/AdminMonthlyReport";
import AdminProfile from "./pages/AdminProfile";
import ForgotPassword from "./pages/ForgotPassword";
import { useEffect, useContext } from "react";
import socket from "./socket";
import toast from "react-hot-toast";
import { NotificationContext } from "./context/NotificationContext";
import AdminViewFaculty from "./pages/AdminViewFaculty";

function App() {
  const { setNotifications, addNotification } = useContext(NotificationContext);
  useEffect(() => {
    const fetchNotifications = async () => {
      const token = localStorage.getItem("token");

      if (!token) return;

      try {
        const res = await fetch(
          "https://leave-management-system-cp8o.onrender.com/api/notifications",
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          },
        );

        const data = await res.json();

        if (res.ok) {
          setNotifications(data.notifications || []);
        }
      } catch (error) {
        console.error("Notification fetch error:", error);
      }
    };

    fetchNotifications();
  }, [setNotifications]);

  useEffect(() => {
    const userId = localStorage.getItem("userId");

    if (!userId) return;

    //Disconnect previous socket if exists
    if (socket.connected) {
      socket.disconnect();
    }

    //Reconnect socket
    socket.connect();

    socket.emit("register", userId);

    const handleNotification = (notification) => {
      addNotification(notification);

      toast.success(notification.message || "New notification 🔔");
    };

    socket.off("new_notification");
    socket.on("new_notification", handleNotification);

    return () => {
      socket.off("new_notification", handleNotification);
    };
  }, [addNotification]);

  return (
    <Router>
      <Toaster position="top-right" reverseOrder={false} />

      <Routes>
        {/* Public Route */}
        <Route path="/" element={<Login />} />

        {/* Admin Route */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* HOD Dashboard */}
        <Route
          path="/hod"
          element={
            <ProtectedRoute allowedRoles={["hod"]}>
              <HODDashboard />
            </ProtectedRoute>
          }
        />

        {/* HOD Pending */}
        <Route
          path="/pending"
          element={
            <ProtectedRoute allowedRoles={["hod"]}>
              <PendingLeaves />
            </ProtectedRoute>
          }
        />

        {/* Faculty Dashboard */}
        <Route
          path="/faculty"
          element={
            <ProtectedRoute allowedRoles={["faculty"]}>
              <FacultyDashboard />
            </ProtectedRoute>
          }
        />

        {/* Faculty Apply Leave */}
        <Route
          path="/faculty/apply"
          element={
            <ProtectedRoute allowedRoles={["faculty"]}>
              <ApplyLeave />
            </ProtectedRoute>
          }
        />

        {/* Faculty My Leaves */}
        <Route
          path="/faculty/my-leaves"
          element={
            <ProtectedRoute allowedRoles={["faculty"]}>
              <MyLeaves />
            </ProtectedRoute>
          }
        />

        {/* Faculty Leave History */}
        <Route
          path="/faculty/history/:id"
          element={
            <ProtectedRoute allowedRoles={["faculty"]}>
              <LeaveHistory />
            </ProtectedRoute>
          }
        />

        {/* Faculty Calendar */}
        <Route
          path="/faculty/calendar"
          element={
            <ProtectedRoute allowedRoles={["faculty"]}>
              <FacultyCalendar />
            </ProtectedRoute>
          }
        />

        {/* Faculty Profile */}
        <Route
          path="/faculty/profile"
          element={
            <ProtectedRoute allowedRoles={["faculty"]}>
              <Profile />
            </ProtectedRoute>
          }
        />
        {/* Faculty Analytics */}
        <Route
          path="/faculty/analytics"
          element={
            <ProtectedRoute allowedRoles={["faculty"]}>
              <FacultyAnalytics />
            </ProtectedRoute>
          }
        />
        {/* Faculty Notifications */}
        <Route
          path="/faculty/notifications"
          element={
            <ProtectedRoute allowedRoles={["faculty"]}>
              <Notifications />
            </ProtectedRoute>
          }
        />

        {/* HOD All Requests */}
        <Route
          path="/hod/all"
          element={
            <ProtectedRoute allowedRoles={["hod"]}>
              <AllRequests />
            </ProtectedRoute>
          }
        />

        {/* HOD Faculty Management */}
        <Route
          path="/hod/faculty"
          element={
            <ProtectedRoute allowedRoles={["hod"]}>
              <HODFaculty />
            </ProtectedRoute>
          }
        />

        {/* HOD Add Faculty */}
        <Route
          path="/hod/faculty/add"
          element={
            <ProtectedRoute allowedRoles={["hod"]}>
              <AddFaculty />
            </ProtectedRoute>
          }
        />

        {/* HOD Edit Faculty */}
        <Route
          path="/hod/faculty/edit/:id"
          element={
            <ProtectedRoute allowedRoles={["hod"]}>
              <EditFaculty />
            </ProtectedRoute>
          }
        />

        {/* HOD Profile */}
        <Route
          path="/hod/profile"
          element={
            <ProtectedRoute allowedRoles={["hod"]}>
              <HODProfile />
            </ProtectedRoute>
          }
        />
        {/* HOD Calendar View */}
        <Route
          path="/hod/calendar"
          element={
            <ProtectedRoute allowedRoles={["hod"]}>
              <HODCalendar />
            </ProtectedRoute>
          }
        />
        {/* HOD Notifications */}
        <Route
          path="/hod/notifications"
          element={
            <ProtectedRoute allowedRoles={["hod"]}>
              <Notifications />
            </ProtectedRoute>
          }
        />

        {/* Admin Department Management */}
        <Route
          path="/admin/departments"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDepartments />
            </ProtectedRoute>
          }
        />

        {/* Admin Add Department */}
        <Route
          path="/admin/departments/add"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AddDepartment />
            </ProtectedRoute>
          }
        />

        {/* Admin User Management */}
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />

        {/* Admin Add User */}
        <Route
          path="/admin/users/add"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AddUser />
            </ProtectedRoute>
          }
        />

        {/*Admin Edit User */}
        <Route
          path="/admin/users/edit/:id"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <EditUser />
            </ProtectedRoute>
          }
        />

        {/* Admin Notifications */}
        <Route
          path="/admin/notifications"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Notifications />
            </ProtectedRoute>
          }
        />

        {/* Edit Department */}
        <Route
          path="/admin/departments/edit/:id"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <EditDepartment />
            </ProtectedRoute>
          }
        />
        {/* Leave Settings */}
        <Route
          path="/admin/leave-settings"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <LeaveSettings />
            </ProtectedRoute>
          }
        />
        {/* Reports */}
        <Route
          path="/hod/reports"
          element={
            <ProtectedRoute allowedRoles={["hod"]}>
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* Admin Today Leaves */}
        <Route
          path="/admin/today"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminTodayLeaves />
            </ProtectedRoute>
          }
        />
        {/* Admin Leave Records */}
        <Route
          path="/admin/leave-records"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminLeaveRecords />
            </ProtectedRoute>
          }
        />
        {/* Admin Monthly Report */}
        <Route
          path="/admin/monthly-report"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminMonthlyReport />
            </ProtectedRoute>
          }
        />

        {/* Admin Profile */}
        <Route
          path="/admin/profile"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminProfile />
            </ProtectedRoute>
          }
        />

        {/* Admin View Faculty */}
        <Route
          path="/admin/departments/faculty/:id"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminViewFaculty />
            </ProtectedRoute>
          }
        />

        {/* Forgot Password */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Routes>
    </Router>
  );
}

export default App;
