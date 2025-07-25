// src/pages/MyBookingsPage.jsx
import React from 'react';

const BikeManagementPage = () => {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">My Bookings</h1>
      <p className="text-lg text-gray-600 mb-4">This page will show your booking history.</p>
      <div className="bg-white p-4 rounded-lg shadow-md">
        <p>Loading bookings...</p> {/* Placeholder */}
      </div>
    </div>
  );
};

export default BikeManagementPage;