import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api'; // Import your API service
import { useAuth } from '../context/AuthContext'; // To ensure admin access

const BikeManagementPage = () => {
  const { isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Function to fetch all bikes
  const fetchAllBikes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Call the new API endpoint to get all bikes
      const response = await api.get('/bikes/all');
      setBikes(response.data.bikes);
    } catch (err) {
      console.error("Error fetching all bikes:", err);
      setError("Failed to load bikes. Please ensure you are logged in as an Admin and the API is working.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Only fetch if authenticated as admin
    if (!authLoading && isAuthenticated && isAdmin) {
      fetchAllBikes();
    } else if (!authLoading && (!isAuthenticated || !isAdmin)) {
      // If not admin, set error or redirect (handled by ProtectedRoute, but good to have fallback)
      setError("You do not have permission to view this page.");
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, isAdmin, fetchAllBikes]); // Depend on auth states and fetch function

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-xl text-gray-700">
        <p>{authLoading ? 'Checking authentication...' : 'Loading bikes...'}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-100 border border-red-400 text-red-700 rounded-md shadow-md text-center">
        <p className="text-lg">{error}</p>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="p-6 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-md shadow-md text-center">
        <p className="text-lg">Access Denied: You must be an administrator to view this page.</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h1 className="text-3xl font-bold text-gray-800">Bike Management</h1>
        <Link 
          to="/admin/bikes/new" 
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition-colors"
        >
          Add New Bike
        </Link>
      </div>

      {bikes.length === 0 ? (
        <p className="text-gray-600 text-center text-lg p-4">No bikes found in the system. Add one!</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Bike ID</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Model</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Location</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Rate/Hr</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Status</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bikes.map((bike) => (
                <tr key={bike.bikeId} className="hover:bg-gray-50 border-b last:border-b-0">
                  <td className="py-3 px-4 text-sm text-gray-700">{bike.bikeId.substring(0, 8)}...</td>
                  <td className="py-3 px-4 text-sm text-gray-700">{bike.model}</td>
                  <td className="py-3 px-4 text-sm text-gray-700">{bike.location}</td>
                  <td className="py-3 px-4 text-sm text-gray-700">${bike.ratePerHour ? parseFloat(bike.ratePerHour).toFixed(2) : 'N/A'}</td>
                  <td className="py-3 px-4 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      bike.status === 'available' ? 'bg-green-100 text-green-800' :
                      bike.status === 'in_maintenance' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {bike.status.replace(/_/g, ' ').replace(/^./, str => str.toUpperCase())}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm">
                    <Link 
                      to={`/admin/bikes/${bike.bikeId}/edit`}
                      state={{ bikeData: bike }} 
                      className="text-indigo-600 hover:text-indigo-900 font-semibold"
                    >
                      Edit
                    </Link>
                    {/* Add Delete button later if needed */}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BikeManagementPage;