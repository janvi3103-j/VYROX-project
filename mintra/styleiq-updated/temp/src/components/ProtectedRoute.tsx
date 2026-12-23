import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute: React.FC<{ children: React.ReactNode; admin?: boolean }> = ({ children, admin = false }) => {
  const { user, loading } = useAuth(); const location = useLocation();
  if (loading) return <main className="max-w-3xl mx-auto px-6 py-24 text-center text-sm text-[#5C5954]">Loading account…</main>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return <>{children}</>;
};
