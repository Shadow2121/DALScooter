import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import AuthHandler from '../components/auth/AuthHandler';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AuthPage = ({ initialView }) => {
  const { isAuthenticated, isAdmin, isCustomer, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // If user is authenticated and not trying to view 'dashboard', redirect them to dashboard.
    // This prevents authenticated users from seeing login/signup forms directly.
    if (!isLoading && isAuthenticated && initialView !== 'dashboard') {
      // Redirect to dashboard based on role, or just to /dashboard
      if (isAdmin) {
        navigate('/dashboard', { replace: true });
      } else if (isCustomer) {
        navigate('/dashboard', { replace: true });
      }
    }
    // If user is NOT authenticated and initialView is 'dashboard', redirect to login
    if (!isLoading && !isAuthenticated && initialView === 'dashboard') {
        navigate('/login', { replace: true });
    }
  }, [isLoading, isAuthenticated, isAdmin, isCustomer, initialView, navigate]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-xl text-gray-700">
        <p>Loading authentication state...</p>
      </div>
    );
  }

  // If authenticated and initialView is 'dashboard', render AuthHandler for dashboard view
  if (isAuthenticated && initialView === 'dashboard') {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-64px)]">
        <AuthHandler initialView={initialView} className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full" />
      </div>
    );
  }

  // If not authenticated, or if initialView is login/signup/verify/question/caesar, render AuthHandler
  // This ensures login/signup forms are shown if not authenticated
  if (!isAuthenticated || ['login', 'signup', 'verify', 'question', 'caesar'].includes(initialView)) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-64px)]">
        <AuthHandler initialView={initialView} className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full" />
      </div>
    );
  }

  // Fallback in case of unexpected state (should ideally not be reached)
  return (
    <div className="flex justify-center items-center h-96">
      <p className="text-lg text-gray-700">Something went wrong or you don't have access.</p>
    </div>
  );
};

AuthPage.propTypes = {
  initialView: PropTypes.string,
};

export default AuthPage;