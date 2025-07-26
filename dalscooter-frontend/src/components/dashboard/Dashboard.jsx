import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import MessageBox from '../shared/MessageBox';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const Dashboard = ({ userType, onLogout }) => {
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState(null);

  const fetchAdminStats = useCallback(async () => {
    setLoadingStats(true);
    setStatsError(null);
    try {
      const response = await api.get('/admin/stats');
      console.log("API Response Statistics:", response.data.statistics); // Keep this log for verification
      setStats(response.data.statistics);
    } catch (err) {
      console.error("Error fetching admin stats:", err);
      setStatsError(err.response?.data?.message || "Failed to load admin statistics.");
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    console.log("Dashboard userType:", userType); // Keep this log for verification
    // MODIFIED LINE: Check for 'Franchise' userType
    if (userType === 'Franchise') { 
      fetchAdminStats();
    } else {
      setLoadingStats(false); // No stats to load for non-admins
    }
  }, [userType, fetchAdminStats]);

  const formatStatusName = (status) => {
    if (!status) return 'N/A';
    return status.replace(/_/g, ' ').replace(/-/g, ' ').replace(/^./, str => str.toUpperCase());
  };

  const bikeStatusData = stats && stats.bikesByStatus 
    ? Object.entries(stats.bikesByStatus).map(([status, count]) => ({
        name: formatStatusName(status),
        value: count
      })).filter(item => item.value > 0)
    : [];

  const bookingStatusData = stats && stats.bookingsByStatus
    ? Object.entries(stats.bookingsByStatus).map(([status, count]) => ({
        name: formatStatusName(status),
        value: count
      })).filter(item => item.value > 0)
    : [];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28DFF', '#FF6B6B'];

  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-7xl mx-auto text-center">
      <h1 className="text-3xl font-bold text-gray-800 mb-4">
        Welcome to your Dashboard, {userType}!
      </h1>
      <p className="text-lg text-gray-600 mb-6">
        You are logged in as a {userType}.
      </p>

      {userType === 'Franchise' && ( // MODIFIED CONDITION HERE
        <div className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4 border-b pb-2">Admin Overview</h2>

          {loadingStats ? (
            <p className="text-gray-600 text-lg">Loading admin statistics...</p>
          ) : statsError ? (
            <MessageBox message={statsError} type="error" />
          ) : stats ? (
            <>
              {/* Key Statistics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                <div className="bg-blue-50 p-6 rounded-lg shadow-sm border border-blue-200 flex flex-col items-center justify-center">
                  <h3 className="text-xl font-semibold text-blue-800 mb-2">Total Users</h3>
                  <p className="text-5xl font-bold text-blue-600">{stats.totalUsers || 0}</p>
                </div>
                <div className="bg-green-50 p-6 rounded-lg shadow-sm border border-green-200 flex flex-col items-center justify-center">
                  <h3 className="text-xl font-semibold text-green-800 mb-2">Total Bikes</h3>
                  <p className="text-5xl font-bold text-green-600">{stats.totalBikes || 0}</p>
                </div>
                <div className="bg-indigo-50 p-6 rounded-lg shadow-sm border border-indigo-200 flex flex-col items-center justify-center">
                  <h3 className="text-xl font-semibold text-indigo-800 mb-2">Available Bikes</h3>
                  <p className="text-5xl font-bold text-indigo-600">{stats.availableBikesCount || 0}</p>
                </div>
                <div className="bg-yellow-50 p-6 rounded-lg shadow-sm border border-yellow-200 flex flex-col items-center justify-center">
                  <h3 className="text-xl font-semibold text-yellow-800 mb-2">In Maintenance Bikes</h3>
                  <p className="text-5xl font-bold text-yellow-600">{stats.bikesByStatus["in-maintenance"] || 0}</p>
                </div>
                <div className="bg-purple-50 p-6 rounded-lg shadow-sm border border-purple-200 flex flex-col items-center justify-center">
                  <h3 className="text-xl font-semibold text-purple-800 mb-2">Total Bookings</h3>
                  <p className="text-5xl font-bold text-purple-600">{stats.totalBookings || 0}</p>
                </div>
                <div className="bg-orange-50 p-6 rounded-lg shadow-sm border border-orange-200 flex flex-col items-center justify-center">
                  <h3 className="text-xl font-semibold text-orange-800 mb-2">Active Bookings</h3>
                  <p className="text-5xl font-bold text-orange-600">{stats.activeBookingsCount || 0}</p>
                </div>
                <div className="bg-teal-50 p-6 rounded-lg shadow-sm border border-teal-200 flex flex-col items-center justify-center">
                  <h3 className="text-xl font-semibold text-teal-800 mb-2">Total Feedback</h3>
                  <p className="text-5xl font-bold text-teal-600">{stats.totalFeedbackEntries || 0}</p>
                </div>
                <div className="bg-gray-50 p-6 rounded-lg shadow-sm border border-gray-200 flex flex-col items-center justify-center">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Total Revenue</h3>
                  <p className="text-5xl font-bold text-gray-600">${stats.totalRevenue ? parseFloat(stats.totalRevenue).toFixed(2) : '0.00'}</p>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">
                {/* Bike Status Pie Chart */}
                <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">Bikes by Status</h3>
                  {bikeStatusData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={bikeStatusData}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                          labelLine={false}
                          label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                        >
                          {bikeStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-gray-600">No bike status data available.</p>
                  )}
                </div>

                {/* Booking Status Pie Chart */}
                <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">Bookings by Status</h3>
                  {bookingStatusData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={bookingStatusData}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          fill="#82ca9d"
                          dataKey="value"
                          labelLine={false}
                          label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                        >
                          {bookingStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-gray-600">No booking status data available.</p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <p className="text-gray-600 text-lg">No statistics available.</p>
          )}

          <div className="mt-8 space-y-4">
            <h2 className="text-2xl font-semibold text-gray-700 mb-4 border-b pb-2">Admin Actions</h2>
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
            <button
              onClick={() => alert("Export Feedback functionality to be implemented.")}
              className="block w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-4 rounded-md shadow-md transition-colors"
            >
              Export All Feedback to S3
            </button>
          </div>
        </div>
      )}

      {userType === 'Customer' && (
        <div className="mt-8 space-y-4">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4 border-b pb-2">Customer Actions</h2>
          <Link
            to="/customer/my-bookings"
            className="block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-md shadow-md transition-colors"
          >
            My Bookings
          </Link>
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