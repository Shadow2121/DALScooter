import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import MessageBox from '../components/shared/MessageBox';
import DynamicKeyValueInput from '../components/shared/DynamicKeyValueInput'; // Import the new component

const EditBikePage = () => {
  const { bikeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();

  const [model, setModel] = useState('');
  const [locationState, setLocationState] = useState('');
  const [ratePerHour, setRatePerHour] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('');
  const [detailsArray, setDetailsArray] = useState([{ key: '', value: '' }]); // State for dynamic key-value pairs

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const fetchBikeDetails = async () => {
      if (!isAuthenticated || !isAdmin) {
        setLoading(false);
        setError("Access Denied: You must be an administrator to edit bikes.");
        return;
      }

      setLoading(true);
      setError(null);

      const bikeDataFromState = location.state?.bikeData;

      if (bikeDataFromState && bikeDataFromState.bikeId === bikeId) {
        console.log("Using bike data from route state.");
        populateForm(bikeDataFromState);
        setLoading(false);
      } else {
        console.log("Bike data not in state, fetching all bikes as fallback.");
        try {
          const response = await api.get('/bikes/all');
          const bikeToEdit = response.data.bikes.find(b => b.bikeId === bikeId);

          if (bikeToEdit) {
            populateForm(bikeToEdit);
          } else {
            setError("Bike not found or you do not have permission.");
          }
        } catch (err) {
          console.error("Error fetching bike details as fallback:", err);
          setError("Failed to load bike details. Please try again.");
        } finally {
          setLoading(false);
        }
      }
    };

    const populateForm = (bike) => {
      setModel(bike.model || '');
      setLocationState(bike.location || '');
      setRatePerHour(bike.ratePerHour || '');
      setDescription(bike.description || '');
      setStatus(bike.status || 'available');

      // Convert the 'details' object from the API into an array of { key, value } pairs
      if (bike.details && typeof bike.details === 'object' && !Array.isArray(bike.details)) {
        const convertedDetails = Object.entries(bike.details).map(([key, value]) => ({
          key: String(key), // Ensure key is string
          value: String(value) // Ensure value is string
        }));
        setDetailsArray(convertedDetails.length > 0 ? convertedDetails : [{ key: '', value: '' }]);
      } else {
        setDetailsArray([{ key: '', value: '' }]); // Default empty field
      }
    };

    if (!authLoading && bikeId) {
      fetchBikeDetails();
    }
  }, [bikeId, authLoading, isAuthenticated, isAdmin, location.state]);


  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    if (!model || !locationState || !ratePerHour || !status) {
      setError("Please fill in all required fields (Model, Location, Rate, Status).");
      setSubmitting(false);
      return;
    }

    // Convert detailsArray to a JSON object for the API
    const detailsObject = {};
    detailsArray.forEach(pair => {
      if (pair.key.trim() !== '') { // Only include pairs with a non-empty key
        detailsObject[pair.key.trim()] = pair.value.trim();
      }
    });

    // Check for duplicate keys
    const keys = detailsArray.map(pair => pair.key.trim()).filter(key => key !== '');
    if (new Set(keys).size !== keys.length) {
        setError("Duplicate keys found in Details. Please ensure all keys are unique.");
        setSubmitting(false);
        return;
    }

    try {
      const updatedBikeData = {
        model,
        location: locationState,
        ratePerHour: parseFloat(ratePerHour),
        description,
        status,
        details: detailsObject, // Use the converted object
      };

      await api.put(`/bikes/${bikeId}`, updatedBikeData);
      setSuccess("Bike updated successfully!");

      setTimeout(() => {
        navigate('/admin/bikes');
      }, 1500);

    } catch (err) {
      console.error("Error updating bike:", err);
      setError(err.response?.data?.message || "Failed to update bike. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-xl text-gray-700">
        <p>{authLoading ? 'Checking authentication...' : 'Loading bike details...'}</p>
      </div>
    );
  }

  if (error && error !== "Access Denied: You must be an administrator to edit bikes.") {
    return (
      <div className="p-6 bg-red-100 border border-red-400 text-red-700 rounded-md shadow-md text-center">
        <p className="text-lg">{error}</p>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="p-6 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-md shadow-md text-center">
        <p className="text-lg">Access Denied: You must be an administrator to edit bikes.</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-4">Edit Bike</h1>

      {error && error !== "Access Denied: You must be an administrator to edit bikes." && <MessageBox message={error} type="error" />}
      {success && <MessageBox message={success} type="success" />}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="model" className="block text-sm font-medium text-gray-700 mb-1">Model <span className="text-red-500">*</span></label>
          <input
            type="text"
            id="model"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location <span className="text-red-500">*</span></label>
          <input
            type="text"
            id="location"
            value={locationState}
            onChange={(e) => setLocationState(e.target.value)}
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

        {/* Replace textarea with DynamicKeyValueInput */}
        <DynamicKeyValueInput
          label="Details (Specifications)"
          value={detailsArray}
          onChange={setDetailsArray}
          placeholderKey="Key (e.g., maxSpeed)"
          placeholderValue="Value (e.g., 25 km/h)"
        />

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition-colors disabled:opacity-50"
          disabled={submitting}
        >
          {submitting ? 'Updating Bike...' : 'Update Bike'}
        </button>
      </form>
    </div>
  );
};

export default EditBikePage;