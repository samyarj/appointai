import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#f7f6f2] dark:bg-[#0f1012] gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#e6e3da] dark:border-[#2a2d34] border-t-[#2d5bff] animate-spin" />
        <span className="text-xs font-medium text-[#68665f] dark:text-[#9c9b94]">
          Loading workspace...
        </span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
