import React from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");

  //  Authentication check
  if (!token) {
    return <Navigate to="/" replace />;
  }

  //  Role validation (only if roles provided)
  if (allowedRoles && allowedRoles.length > 0) {
    const userString = localStorage.getItem("user");

    if (!userString) {
      // If token exists but user missing, allow render
      return children;
    }

    try {
      const user = JSON.parse(userString);

      if (!user?.role) {
        return children;
      }

      const userRole = user.role.toLowerCase();
      const normalizedAllowedRoles = allowedRoles.map((role) =>
        role.toLowerCase()
      );

      if (!normalizedAllowedRoles.includes(userRole)) {
        return <Navigate to="/" replace />;
      }

    } catch (error) {
      console.error("User parsing error:", error);
      return children; // Don't logout on parsing error
    }
  }

  return children;
}

export default ProtectedRoute;