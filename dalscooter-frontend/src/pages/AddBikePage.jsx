// src/pages/AddBikePage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import MessageBox from '../components/shared/MessageBox';
import DynamicKeyValueInput from '../components/shared/DynamicKeyValueInput';

const AddBikePage = () => {
  const { isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [model, setModel] = useState('');
  const [location, setLocation] = useState('');
  const [ratePerHour, setRatePerHour] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('available');
  // Initialized with one empty pair, ensuring 'value' is always an array
  const [detailsArray, setDetailsArray] = useState([{ key: '', value: '' }]); 

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Predefined scooter types
  const scooterTypes = ['Gyroscooter', 'eBikes', 'Segway'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (!model || !location || !ratePerHour || !status) {
      setError("Please fill in all required fields (Model, Location, Rate, Status).");
      setLoading(false);
      return;
    }

    const detailsObject = {};
    detailsArray.forEach(pair => {
      if (pair.key.trim() !== '') {
        detailsObject[pair.key.trim()] = pair.value.trim();
      }
    });

    const keys = detailsArray.map(pair => pair.key.trim()).filter(key => key !== '');
    if (new Set(keys).size !== keys.length) {
        setError("Duplicate keys found in Details. Please ensure all keys are unique.");
        setLoading(false);
        return;
    }

    try {
      const newBikeData = {
        model,
        location,
        ratePerHour: parseFloat(ratePerHour),
        description,
        status,
        details: detailsObject,
      };

      await api.post('/bikes', newBikeData);
      setSuccess("Bike added successfully!");
      // Clear form
      setModel('');
      setLocation('');
      setRatePerHour('');
      setDescription('');
      setStatus('available');
      setDetailsArray([{ key: '', value: '' }]); // Reset dynamic fields

      setTimeout(() => {
        navigate('/admin/bikes');
      }, 1500);

    } catch (err) {
      console.error("Error adding bike:", err);
      setError(err.response?.data?.message || "Failed to add bike. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-xl text-gray-700">
        <p>Checking authentication...</p>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="p-6 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-md shadow-md text-center">
        <p className="text-lg">Access Denied: You must be an administrator to add bikes.</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-4">Add New Bike</h1>

      {error && <MessageBox message={error} type="error" />}
      {success && <MessageBox message={success} type="success" />}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="model" className="block text-sm font-medium text-gray-700 mb-1">Scooter Type <span className="text-red-500">*</span></label>
          <select
            id="model"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Select a type</option>
            {scooterTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location <span className="text-red-500">*</span></label>
          <input
            type="text"
            id="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        <div>
          <label htmlFor="ratePerHour" className="block text-sm font-medium text-gray-700 mb-1">Rate per Hour ($) <span className="text-red-500">*</span></label>
          <input
            type="number"
            id="ratePerHour"
            value={ratePerHour}
            onChange={(e) => setRatePerHour(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            step="0.01"
            required
          />
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            id="description"
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g., Our latest model with enhanced battery life..."
          ></textarea>
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">Status <span className="text-red-500">*</span></label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="available">Available</option>
            <option value="in_maintenance">In Maintenance</option>
            <option value="rented">Rented</option>
            <option value="retired">Retired</option>
          </select>
        </div>

        <DynamicKeyValueInput
          label="Details (Specifications)"
          value={detailsArray} // Correctly passing detailsArray as 'value'
          onChange={setDetailsArray} // Correctly passing setDetailsArray as 'onChange'
          placeholderKey="Key (e.g., maxSpeed)"
          placeholderValue="Value (e.g., 25 km/h)"
        />

        <button
          type="submit"
          className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition-colors disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Adding Bike...' : 'Add Bike'}
        </button>
      </form>
    </div>
  );
};

export default AddBikePage;