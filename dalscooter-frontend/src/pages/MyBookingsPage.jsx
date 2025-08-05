import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import MessageBox from '../components/shared/MessageBox';
import UpdateBookingModal from '../components/bookings/UpdateBookingModal';
import ConcernModal from '../model/ConcernModal';

const MyBookingsPage = () => {
  const { isAuthenticated, isCustomer, isLoading: authLoading} = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [accessCodeModal, setAccessCodeModal] = useState({ show: false, code: '', error: '' });
  const [cancelConfirmationModal, setCancelConfirmationModal] = useState({ show: false, bookingRefCode: null, message: '' });
  const [updateBookingModal, setUpdateBookingModal] = useState({ show: false, bookingToUpdate: null });
  const [concernModal, setConcernModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState({});

  const fetchMyBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const response = await api.get('/bookings/history');
      setBookings(response.data.bookings || []);
    } catch (err) {
      console.error("Error fetching my bookings:", err);
      setError(err.response?.data?.message || "Failed to load your bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated && isCustomer) {
      fetchMyBookings();
    } else if (!authLoading && (!isAuthenticated || !isCustomer)) {
      setError("You must be logged in as a Customer to view your bookings.");
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, isCustomer, fetchMyBookings]);

  const formatStatusName = (status) => {
    if (!status) return 'N/A';
    return status.replace(/_/g, ' ').replace(/-/g, ' ').replace(/^./, str => str.toUpperCase());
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

  const handleGetAccessCode = async (bookingRefCode) => {
    setAccessCodeModal({ show: true, code: 'Loading...', error: '' });
    try {
      const response = await api.get(`/bookings/${bookingRefCode}/access-code`);
      setAccessCodeModal({ show: true, code: response.data.accessCode, error: '' });
    } catch (err) {
      console.error("Error getting access code:", err);
      setAccessCodeModal({ show: true, code: '', error: err.response?.data?.message || "Failed to get access code." });
    }
  };

  const handleCancelBooking = async () => {
    if (!cancelConfirmationModal.bookingRefCode) return;

    setCancelConfirmationModal(prev => ({ ...prev, message: 'Cancelling...', show: true }));
    setSuccessMessage(null);
    setError(null);

    try {
      await api.delete(`/bookings/${cancelConfirmationModal.bookingRefCode}`);
      setCancelConfirmationModal({ show: false, bookingRefCode: null, message: '' });
      setSuccessMessage("Booking cancelled successfully!");
      fetchMyBookings();
      setTimeout(() => setSuccessMessage(null), 3000); 
    } catch (err) {
      console.error("Error cancelling booking:", err);
      setCancelConfirmationModal({ show: false, bookingRefCode: null, message: '' });
      setError(err.response?.data?.message || "Failed to cancel booking.");
      setTimeout(() => setError(null), 5000);
    }
  };

  const handleOpenUpdateModal = (booking) => {
    setUpdateBookingModal({ show: true, bookingToUpdate: booking });
  };

  const handleCloseUpdateModal = () => {
    setUpdateBookingModal({ show: false, bookingToUpdate: null });
  };

  const handleUpdateSuccess = () => {
    handleCloseUpdateModal();
    setSuccessMessage("Booking updated successfully!");
    fetchMyBookings();
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-xl text-gray-700">
        <p>{authLoading ? 'Checking authentication...' : 'Loading your bookings...'}</p>
      </div>
    );
  }

  if (!isAuthenticated || !isCustomer) {
    return (
      <div className="p-6 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-md shadow-md text-center">
        <p className="text-lg">Access Denied: You must be logged in as a Customer to view your bookings.</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h1 className="text-3xl font-bold text-gray-800">My Bookings</h1>
      </div>

      {error && <MessageBox message={error} type="error" />}
      {successMessage && <MessageBox message={successMessage} type="success" />}

      {bookings.length === 0 ? (
        <p className="text-gray-600 text-center text-lg p-4">You have no bookings yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
            <thead className="bg-gray-100">
              <tr>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Booking Ref Code</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Bike Type</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Bike Location</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Start Time (UTC)</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">End Time (UTC)</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Status</th>{/*
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Rate per Hour</th>{/* NEW HEADER
                */}<th className="py-3 px-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Total Cost</th>{/* NEW HEADER
                */}<th className="py-3 px-4 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider border-b">Actions</th>{/*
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
                  <tr key={booking.bookingReferenceCode} className="hover:bg-gray-50 border-b last:border-b-0">
                    <td className="py-3 px-4 text-sm text-gray-700">{booking.bookingReferenceCode || 'N/A'}</td>
                    <td className="py-3 px-4 text-sm text-gray-700">{booking.bikeType || 'N/A'}</td>
                    <td className="py-3 px-4 text-sm text-gray-700">{booking.location || 'N/A'}</td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      {booking.startTime ? new Date(booking.startTime).toLocaleString('en-US', dateTimeOptions) : 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      {booking.endTime ? new Date(booking.endTime).toLocaleString('en-US', dateTimeOptions) : 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        booking.status === 'active' ? 'bg-green-100 text-green-800' :
                        booking.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-800' :
                        booking.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                        booking.status === 'cancelled' || booking.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {formatStatusName(booking.status)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      ${booking.ratePerHour ? parseFloat(booking.ratePerHour).toFixed(2) : 'N/A'} {/* NEW COLUMN */}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      ${totalCost} {/* NEW COLUMN */}
                    </td>
                    <td className="py-3 px-4 text-sm space-x-8">

                      <div className= 'flex space-x-2'>
                        {/* Get Access Code Button */}
                      {(booking.status === 'approved' || booking.status === 'active') && (
                          <button
                            onClick={() => handleGetAccessCode(booking.bookingReferenceCode)}
                            className="bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold py-1 px-2 rounded-md transition-colors"
                          >
                            Get Code
                          </button>
                      )}
                
                      {/* Cancel Booking Button */}
                      {(booking.status === 'pending_approval' || booking.status === 'approved') && (
                        <button
                          onClick={() => setCancelConfirmationModal({ show: true, bookingRefCode: booking.bookingReferenceCode, message: 'Are you sure you want to cancel this booking?' })}
                          className="bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-1 px-2 rounded-md transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                      
                      {(booking.status === 'pending_approval' || booking.status === 'approved') && (
                        <button
                          onClick={() => handleOpenUpdateModal(booking)}
                          className="bg-gray-500 hover:bg-gray-600 text-white text-xs font-bold py-1 px-2 rounded-md transition-colors"
                        >
                          Update
                        </button> 
                      )}
                      </div>

                      <button
                        className="mt-2 text-blue-600 hover:underline"
                        onClick={() => {
                          setSelectedBooking(booking)
                          setConcernModal(true)
                        }}
                      >
                        View Messages / Raise Concern
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}


      {concernModal && <ConcernModal 
      bookingId={selectedBooking.bookingReferenceCode} 
      onClose={() => {
        setSelectedBooking({})
        setConcernModal(false)
      }} />}

      {/* Access Code Modal */}
      {accessCodeModal.show && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6 relative text-center">
            <button
              onClick={() => setAccessCodeModal({ show: false, code: '', error: '' })}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-3xl font-bold rounded-full w-8 h-8 flex items-center justify-center"
              aria-label="Close"
            >
              &times;
            </button>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Access Code</h2>
            {accessCodeModal.error ? (
              <MessageBox message={accessCodeModal.error} type="error" />
            ) : (
              <p className="text-4xl font-extrabold text-blue-600">{accessCodeModal.code}</p>
            )}
            <p className="text-sm text-gray-500 mt-2">Use this code to unlock your bike.</p>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelConfirmationModal.show && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6 relative text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Confirm Cancellation</h2>
            <p className="text-gray-700 mb-6">{cancelConfirmationModal.message}</p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setCancelConfirmationModal({ show: false, bookingRefCode: null, message: '' })}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-md transition-colors"
              >
                No, Keep It
              </button>
              <button
                onClick={handleCancelBooking}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Booking Modal */}
      {updateBookingModal.show && (
        <UpdateBookingModal 
          booking={updateBookingModal.bookingToUpdate}
          onClose={handleCloseUpdateModal}
          onUpdateSuccess={handleUpdateSuccess}
        />
      )}
    </div>
  );
};

export default MyBookingsPage;