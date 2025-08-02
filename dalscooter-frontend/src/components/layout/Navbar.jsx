import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Auth } from 'aws-amplify';

const Navbar = () => {
  const { isAuthenticated, isAdmin, isCustomer } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await Auth.signOut();
      navigate('/', { replace: true });
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-white text-2xl font-bold rounded-md px-2 py-1 hover:bg-blue-700 transition-colors">
          DALScooter
        </Link>
        <div className="flex space-x-4">
          {/* Public Links */}
          <Link to="/" className="text-white hover:text-blue-200 px-3 py-2 rounded-md transition-colors">
            Bikes
          </Link>

          {/* Authenticated Links */}
          {isAuthenticated ? (
            <>
              {isCustomer && (
                <>
                  <Link to="/dashboard" className="text-white hover:text-blue-200 px-3 py-2 rounded-md transition-colors">
                    Dashboard
                  </Link>
                  <Link to="/customer/my-bookings" className="text-white hover:text-blue-200 px-3 py-2 rounded-md transition-colors">
                    My Bookings
                  </Link>
                </>
              )}
              {isAdmin && (
                <>
                  <Link to="/dashboard" className="text-white hover:text-blue-200 px-3 py-2 rounded-md transition-colors">
                    Admin Dashboard
                  </Link>
                  <Link to="/admin/bikes" className="text-white hover:text-blue-200 px-3 py-2 rounded-md transition-colors">
                    Manage Bikes
                  </Link>
                  <Link to="/user-concerns" className="text-white hover:text-blue-200 px-3 py-2 rounded-md transition-colors">
                    User Concerns
                  </Link>
                  <Link to="/admin/bookings/all" className="text-white hover:text-blue-200 px-3 py-2 rounded-md transition-colors">
                    All Bookings
                  </Link>
                </>
              )}
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md transition-colors shadow-md"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              {/* Guest Links */}
              <Link to="/login" className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md transition-colors shadow-md">
                Sign In
              </Link>
              <Link to="/register" className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-md transition-colors shadow-md">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;