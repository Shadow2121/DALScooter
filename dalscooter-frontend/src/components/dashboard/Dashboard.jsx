import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

const Dashboard = ({ userType, onLogout }) => {
  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-2xl mx-auto text-center">
      <h1 className="text-3xl font-bold text-gray-800 mb-4">
        Welcome to your Dashboard, {userType}!
      </h1>
      <p className="text-lg text-gray-600 mb-6">
        You are logged in as a {userType}.
      </p>

      {userType === 'Admin' && (
        <div className="mt-8 space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Admin Actions</h2>
          <Link
            to="/admin/bikes"
            className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md shadow-md transition-colors"
          >
            Manage Bikes
          </Link>
          <Link
            to="/admin/bookings/all"
            className="block w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-md shadow-md transition-colors"
          >
            View All Bookings
          </Link>
          {/* Add more admin links here later, e.g., export feedback */}
        </div>
      )}

      {userType === 'Customer' && (
        <div className="mt-8 space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Customer Actions</h2>
          <Link
            to="/customer/my-bookings"
            className="block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-md shadow-md transition-colors"
          >
            My Bookings
          </Link>
          {/* Add more customer links here later, e.g., view available bikes with booking option */}
        </div>
      )}

      <button
        onClick={onLogout}
        className="mt-8 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-md shadow-md transition-colors"
      >
        Logout
      </button>
    </div>
  );
};

Dashboard.propTypes = {
  userType: PropTypes.string.isRequired,
  onLogout: PropTypes.func.isRequired,
};

export default Dashboard;