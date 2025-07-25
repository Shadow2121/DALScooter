// src/pages/AuthPage.jsx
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
      // If already authenticated, redirect to dashboard based on role
      if (isAdmin) {
        navigate('/dashboard', { replace: true });
      } else if (isCustomer) {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isLoading, isAuthenticated, isAdmin, isCustomer, navigate]);

  // If loading, show a loading message
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <p className="text-lg text-gray-700">Loading authentication state...</p>
      </div>
    );
  }

  // If already authenticated and trying to access login/register/verify,
  // we've already handled the redirect in the useEffect above.
  // This return is for when the user *is* authenticated but the useEffect hasn't redirected yet,
  // or if they are on /dashboard route.
  // We'll let AuthHandler render its internal dashboard view.
  if (isAuthenticated && initialView !== 'dashboard') {
      // This case should ideally be caught by the useEffect above and redirected.
      // If it somehow falls through, it means they are authenticated but on a login/register URL.
      // We can show a simple message or let the useEffect handle the eventual redirect.
      return (
        <div className="flex justify-center items-center h-96">
          <p className="text-lg text-gray-700">You are already logged in. Redirecting...</p>
        </div>
      );
  }

  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-64px)]">
      {/* Pass initialView to AuthHandler */}
      <AuthHandler initialView={initialView} className="auth-container" /> 
    </div>
  );
};

AuthPage.propTypes = {
  initialView: PropTypes.string,
};

export default AuthPage;