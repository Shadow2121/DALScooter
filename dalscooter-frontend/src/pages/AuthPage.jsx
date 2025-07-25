import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import AuthHandler from '../components/auth/AuthHandler';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AuthPage = ({ initialView }) => {
  const { isAuthenticated, isAdmin, isCustomer, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      if (isAdmin) {
        navigate('/dashboard', { replace: true });
      } else if (isCustomer) {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isLoading, isAuthenticated, isAdmin, isCustomer, navigate]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-lg text-gray-700">
        <p>Loading authentication state...</p>
      </div>
    );
  }

  if (isAuthenticated && initialView !== 'dashboard') {
      return (
        <div className="flex justify-center items-center h-96">
          <p className="text-lg text-gray-700">You are already logged in. Redirecting...</p>
        </div>
      );
  }

  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-64px)]">
      {/* Applying Tailwind classes directly to AuthHandler's container */}
      <AuthHandler initialView={initialView} className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full" />
    </div>
  );
};

AuthPage.propTypes = {
  initialView: PropTypes.string,
};

export default AuthPage;