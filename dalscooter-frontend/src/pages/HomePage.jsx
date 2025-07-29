import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import BikeDetailsModal from '../components/bikes/BikeDetailsModal';
import BookBikeModal from '../components/bikes/BookBikeModal';
import { useAuth } from '../context/AuthContext'; // Ensure useAuth is imported

const HomePage = () => {
  // MODIFIED LINE: Add 'user' to destructuring
  const { isAuthenticated, isCustomer, isLoading: authLoading, user } = useAuth(); 
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBike, setSelectedBike] = useState(null);
  const [bikeToBook, setBikeToBook] = useState(null);

  const [locationFilter, setLocationFilter] = useState('');
  const [modelFilter, setModelFilter] = useState('');
  const [allUniqueLocations, setAllUniqueLocations] = useState([]);
  const [allUniqueModels, setAllUniqueModels] = useState([]);

  const fetchBikes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const allBikesResponse = await api.get('/bikes/availability');
      const allFetchedBikes = allBikesResponse.data.bikes;

      setBikes(allFetchedBikes);

      const locations = new Set();
      const models = new Set();
      allFetchedBikes.forEach(bike => {
        locations.add(bike.location);
        models.add(bike.model);
      });
      setAllUniqueLocations(Array.from(locations).sort());
      setAllUniqueModels(Array.from(models).sort());

    } catch (err) {
      console.error("Error fetching bikes:", err);
      setError("Failed to load bikes. Please check your API URL and network connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBikes();
  }, [fetchBikes]);

  const handleBikeCardClick = (bike) => {
    setSelectedBike(bike);
  };

  const handleCloseDetailsModal = () => {
    setSelectedBike(null);
    fetchBikes();
  };

  const handleOpenBookModal = (bike) => {
    setBikeToBook(bike);
  };

  const handleCloseBookModal = () => {
    setBikeToBook(null);
  };

  const handleBookingSuccess = () => {
    handleCloseBookModal();
    fetchBikes();
  };

  const filteredBikes = bikes.filter(bike => {
    const matchesLocation = locationFilter === '' || bike.location === locationFilter;
    const matchesModel = modelFilter === '' || bike.model === modelFilter;
    return matchesLocation && matchesModel;
  });

  if (authLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-lg text-gray-700">
        <p>Loading application...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Welcome to DALScooter!</h1>
      {isAuthenticated ? (
        // 'user' is now defined
        <p className="text-lg text-gray-700 mb-4 text-center">Hello, {user?.username || 'Authenticated User'}! You are a {isCustomer ? 'Customer' : 'Franchise Operator'}.</p>
      ) : (
        <p className="text-lg text-gray-600 mb-4 text-center">Browse our available bikes below, or sign in/register to book a scooter.</p>
      )}

      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4 border-b pb-2">Available Bikes</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label htmlFor="locationFilter" className="block text-sm font-medium text-gray-700 mb-1">Filter by Location:</label>
            <select
              id="locationFilter"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Locations</option>
              {allUniqueLocations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="modelFilter" className="block text-sm font-medium text-gray-700 mb-1">Filter by Model Type:</label>
            <select
              id="modelFilter"
              value={modelFilter}
              onChange={(e) => setModelFilter(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Models</option>
              {allUniqueModels.map(model => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p className="text-gray-600 text-center text-lg p-4">Loading bikes...</p>
        ) : error ? (
          <p className="text-red-500 text-center text-lg p-4">{error}</p>
        ) : filteredBikes.length === 0 ? (
          <p className="text-gray-600 text-center text-lg p-4">No bikes found matching your criteria.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBikes.map((bike) => (
              <div 
                key={bike.bikeId} 
                className="bg-gray-50 p-4 rounded-lg shadow-md border border-gray-200 cursor-pointer hover:shadow-lg transition-shadow duration-200 flex flex-col justify-between"
                onClick={() => handleBikeCardClick(bike)}
              >
                <div>
                  <h3 className="text-xl font-semibold text-blue-700 mb-2">{bike.model}</h3>
                  <p className="text-gray-700 text-sm"><strong>Location:</strong> {bike.location}</p>
                  <p className="text-gray-700 text-sm"><strong>Rate:</strong> ${bike.ratePerHour ? parseFloat(bike.ratePerHour).toFixed(2) : 'N/A'} / hour</p>
                  <p className="text-gray-600 text-sm mt-2 line-clamp-2">{bike.description || 'No description available.'}</p>
                  <p className={`mt-2 font-bold ${bike.status === 'available' ? 'text-green-600' : 'text-red-600'}`}>
                    {bike.status === 'available' ? 'Available for Booking' : `Status: ${bike.status.replace(/_/g, ' ').replace(/^./, str => str.toUpperCase())}`}
                  </p>
                </div>

                {isAuthenticated && isCustomer && bike.status === 'available' && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleOpenBookModal(bike); }}
                    className="mt-4 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition-colors"
                  >
                    Book Now
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedBike && (
        <BikeDetailsModal bike={selectedBike} onClose={handleCloseDetailsModal} />
      )}

      {bikeToBook && (
        <BookBikeModal 
          bike={bikeToBook} 
          onClose={handleCloseBookModal} 
          onBookingSuccess={handleBookingSuccess} 
        />
      )}
    </div>
  );
};

export default HomePage;