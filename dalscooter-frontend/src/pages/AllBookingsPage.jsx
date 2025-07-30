import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import MessageBox from '../components/shared/MessageBox';
import BookingDetailsModal from '../components/bookings/BookingDetailsModal';

const AllBookingsPage = () => {
  const { isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBookingRefCode, setSelectedBookingRefCode] = useState(null);

  const fetchAllBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/bookings/all');
      setBookings(response.data.bookings || []); 
    } catch (err) {
      console.error("Error fetching all bookings:", err);
      setError(err.response?.data?.message || "Failed to load all bookings. Please ensure you are logged in as an Admin and the API is working.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated && isAdmin) {
      fetchAllBookings();
    } else if (!authLoading && (!isAuthenticated || !isAdmin)) {
      setError("You do not have permission to view this page.");
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, isAdmin, fetchAllBookings]);

  const formatStatusName = (status) => {
    if (!status) return 'N/A';
    return status.replace(/_/g, ' ').replace(/-/g, ' ').replace(/^./, str => str.toUpperCase());
  };

  const handleRowClick = (bookingRefCode) => {
    setSelectedBookingRefCode(bookingRefCode);
  };

  const handleCloseModal = () => {
    setSelectedBookingRefCode(null);
    // fetchAllBookings(); // Optionally re-fetch if you expect changes from modal interaction
  };

  const dateTimeOptions = { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit', 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: false,
    timeZone: 'UTC'
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-xl text-gray-700">
        <p>{authLoading ? 'Checking authentication...' : 'Loading all bookings...'}</p>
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
        <p className="text-lg">Access Denied: You must be an administrator to view all bookings.</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h1 className="text-3xl font-bold text-gray-800">All Bookings</h1>
      </div>

      {bookings.length === 0 ? (
        <p className="text-gray-600 text-center text-lg p-4">No bookings found in the system.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
            <thead className="bg-gray-100">
              <tr>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Booking Ref Code</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">User ID</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Bike ID</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Bike Type</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Start Time (UTC)</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">End Time (UTC)</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Status</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Rate per Hour</th>{/* NEW HEADER
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Total Cost</th>{/* NEW HEADER
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Access Code</th>{/*
              */}</tr>
            </thead>
            <tbody>
              {bookings.map((booking) => {
                // Calculate duration and total cost
                let durationInHours = 'N/A';
                let totalCost = 'N/A';
                if (booking.startTime && booking.endTime && booking.ratePerHour) {
                  try {
                    const start = new Date(booking.startTime);
                    const end = new Date(booking.endTime);
                    const durationMs = end.getTime() - start.getTime();
                    if (durationMs > 0) {
                      durationInHours = durationMs / (1000 * 60 * 60); // Convert milliseconds to hours
                      totalCost = (durationInHours * parseFloat(booking.ratePerHour)).toFixed(2);
                    } else {
                      durationInHours = '0';
                      totalCost = '0.00';
                    }
                  } catch (e) {
                    console.error("Error calculating duration/cost for booking:", booking, e);
                  }
                }

                return (
                  <tr 
                    key={booking.bookingReferenceCode} 
                    className="hover:bg-gray-50 border-b last:border-b-0 cursor-pointer" 
                    onClick={() => handleRowClick(booking.bookingReferenceCode)} 
                  >{/*
                    */}<td className="py-3 px-4 text-sm text-gray-700">{booking.bookingReferenceCode || 'N/A'}</td>{/*
                    */}<td className="py-3 px-4 text-sm text-gray-700">{booking.userId || 'N/A'}</td>{/*
                    */}<td className="py-3 px-4 text-sm text-gray-700">{booking.bikeId || 'N/A'}</td>{/*
                    */}<td className="py-3 px-4 text-sm text-gray-700">{booking.bikeType || 'N/A'}</td>{/*
                    */}<td className="py-3 px-4 text-sm text-gray-700">
                      {booking.startTime ? new Date(booking.startTime).toLocaleString('en-US', dateTimeOptions) : 'N/A'}
                    </td>{/*
                    */}<td className="py-3 px-4 text-sm text-gray-700">
                      {booking.endTime ? new Date(booking.endTime).toLocaleString('en-US', dateTimeOptions) : 'N/A'}
                    </td>{/*
                    */}<td className="py-3 px-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        booking.status === 'active' ? 'bg-green-100 text-green-800' :
                        booking.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-800' :
                        booking.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                        booking.status === 'cancelled' || booking.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {formatStatusName(booking.status)}
                      </span>
                    </td>{/*
                    */}<td className="py-3 px-4 text-sm text-gray-700">
                      ${booking.ratePerHour ? parseFloat(booking.ratePerHour).toFixed(2) : 'N/A'} {/* NEW COLUMN */}
                    </td>{/*
                    */}<td className="py-3 px-4 text-sm text-gray-700">
                      ${totalCost} {/* NEW COLUMN */}
                    </td>{/*
                    */}<td className="py-3 px-4 text-sm text-gray-700">{booking.accessCode || 'N/A'}</td>{/*
                  */}</tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedBookingRefCode && (
        <BookingDetailsModal 
          bookingReferenceCode={selectedBookingRefCode} 
          onClose={handleCloseModal} 
        />
      )}
    </div>
  );
};

export default AllBookingsPage;