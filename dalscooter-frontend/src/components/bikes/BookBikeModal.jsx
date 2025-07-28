import React, { useState } from 'react';
import PropTypes from 'prop-types';
import api from '../../services/api';
import MessageBox from '../shared/MessageBox';

const BookBikeModal = ({ bike, onClose, onBookingSuccess }) => {
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (!startTime || !endTime) {
      setError("Please select both start and end times.");
      setLoading(false);
      return;
    }

    // Convert datetime-local input (local time) to UTC ISO string for the API
    const startUtc = new Date(startTime).toISOString();
    const endUtc = new Date(endTime).toISOString();

    if (new Date(startUtc) >= new Date(endUtc)) {
      setError("End time must be after start time.");
      setLoading(false);
      return;
    }

    try {
      const bookingData = {
        bikeId: bike.bikeId,
        startTime: startUtc,
        endTime: endUtc,
      };

      await api.post('/bookings', bookingData);
      setSuccess("Booking request submitted successfully! Please check 'My Bookings' for status.");
      onBookingSuccess(); // Notify parent to refresh bikes (status might change)
      setTimeout(() => onClose(), 2000); // Close modal after success
    } catch (err) {
      console.error("Error submitting booking:", err);
      setError(err.response?.data?.message || "Failed to submit booking. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!bike) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-3xl font-bold rounded-full w-10 h-10 flex items-center justify-center"
          aria-label="Close"
        >
          &times;
        </button>

        <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">Book {bike.model}</h2>
        <p className="text-gray-700 mb-4">
          Location: <span className="font-semibold">{bike.location}</span> | 
          Rate: <span className="font-semibold">${bike.ratePerHour ? parseFloat(bike.ratePerHour).toFixed(2) : 'N/A'} / hour</span>
        </p>

        {error && <MessageBox message={error} type="error" />}
        {success && <MessageBox message={success} type="success" />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-1">Start Time (Local)</label>
            <input
              type="datetime-local"
              id="startTime"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <div>
            <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-1">End Time (Local)</label>
            <input
              type="datetime-local"
              id="endTime"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition-colors disabled:opacity-50"
            disabled={loading}
          >
            {loading ? 'Submitting Booking...' : 'Book Now'}
          </button>
        </form>
      </div>
    </div>
  );
};

BookBikeModal.propTypes = {
  bike: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  onBookingSuccess: PropTypes.func.isRequired,
};

export default BookBikeModal;