import React, { useState, useEffect, useCallback } from 'react'; // Import useCallback
import api from '../services/api';
import BikeDetailsModal from '../components/bikes/BikeDetailsModal';
import { useAuth } from '../context/AuthContext';
import styles from '../styles/css/HomePage.module.css';

const HomePage = () => {
  const { isAuthenticated, isAdmin, isCustomer, isLoading: authLoading, user } = useAuth();
  const [bikes, setBikes] = useState([]); // All bikes fetched (before frontend filtering)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBike, setSelectedBike] = useState(null);

  // State for filter values
  const [locationFilter, setLocationFilter] = useState('');
  const [modelFilter, setModelFilter] = useState('');

  // States to populate dropdowns (these should come from the full set of bikes)
  const [allUniqueLocations, setAllUniqueLocations] = useState([]);
  const [allUniqueModels, setAllUniqueModels] = useState([]);

  // Function to fetch bikes, memoized with useCallback
  const fetchBikes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch all bikes first, without location filter, to get all unique locations and models
      const allBikesResponse = await api.get('/bikes/availability');
      const allFetchedBikes = allBikesResponse.data.bikes;

      setBikes(allFetchedBikes); // Store all bikes

      // Extract unique locations and models from the full set of bikes
      const locations = new Set();
      const models = new Set();
      allFetchedBikes.forEach(bike => {
        locations.add(bike.location);
        models.add(bike.model);
      });
      setAllUniqueLocations(Array.from(locations).sort()); // Sort for consistent display
      setAllUniqueModels(Array.from(models).sort()); // Sort for consistent display

    } catch (err) {
      console.error("Error fetching bikes:", err);
      setError("Failed to load bikes. Please check your API URL and network connection.");
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array means this function is created once

  // Effect to fetch bikes when component mounts
  useEffect(() => {
    fetchBikes();
  }, [fetchBikes]); // Depend on the memoized fetchBikes function

  const handleBikeClick = (bike) => {
    setSelectedBike(bike);
  };

  const handleCloseModal = () => {
    setSelectedBike(null);
    // Re-fetch all bikes after closing modal, in case a booking/feedback changed status
    // This will update the main 'bikes' state and thus the filtered list
    fetchBikes(); 
  };

  // Frontend filtering based on selected location and model
  const filteredBikes = bikes.filter(bike => {
    const matchesLocation = locationFilter === '' || bike.location === locationFilter;
    const matchesModel = modelFilter === '' || bike.model === modelFilter;
    return matchesLocation && matchesModel;
  });

  if (authLoading) {
    return (
      <div className={styles.loadingMessage}>
        <p>Loading application...</p>
      </div>
    );
  }

  return (
    <div className={styles.homePageContainer}>
      <h1 className={styles.pageTitle}>Welcome to DALScooter!</h1>
      {isAuthenticated ? (
        <p className={styles.welcomeMessage}>Hello, {user?.username || 'Authenticated User'}! You are a {isAdmin ? 'Franchise Operator' : 'Customer'}.</p>
      ) : (
        <p className={styles.welcomeMessage}>Browse our available bikes below, or sign in/register to book a scooter.</p>
      )}

      <div className={styles.bikesSection}>
        <h2 className={styles.sectionTitle}>Available Bikes</h2>

        {/* Filter Controls */}
        <div className={styles.filterControls}>
          <div>
            <label htmlFor="locationFilter" className={styles.filterLabel}>Filter by Location:</label>
            <select
              id="locationFilter"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="">All Locations</option>
              {allUniqueLocations.map(loc => ( // Use allUniqueLocations here
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="modelFilter" className={styles.filterLabel}>Filter by Model Type:</label>
            <select
              id="modelFilter"
              value={modelFilter}
              onChange={(e) => setModelFilter(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="">All Models</option>
              {allUniqueModels.map(model => ( // Use allUniqueModels here
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p className={styles.loadingMessage}>Loading bikes...</p>
        ) : error ? (
          <p className={styles.errorMessage}>{error}</p>
        ) : filteredBikes.length === 0 ? (
          <p className={styles.noBikesMessage}>No bikes found matching your criteria.</p>
        ) : (
          <div className={styles.bikeGrid}>
            {filteredBikes.map((bike) => (
              <div 
                key={bike.bikeId} 
                className={styles.bikeCard}
                onClick={() => handleBikeClick(bike)}
              >
                <h3 className={styles.bikeTitle}>{bike.model}</h3>
                <p className={styles.bikeDetail}><strong>Location:</strong> {bike.location}</p>
                <p className={styles.bikeDetail}><strong>Rate:</strong> ${bike.ratePerHour ? parseFloat(bike.ratePerHour).toFixed(2) : 'N/A'} / hour</p>
                <p className={styles.bikeDescription}>{bike.description || 'No description available.'}</p>
                <p className={`${styles.availabilityStatus} ${bike.status === 'available' ? styles.available : styles.unavailable}`}>
                  {bike.status === 'available' ? 'Available for Booking' : `Status: ${bike.status.replace(/_/g, ' ').replace(/^./, str => str.toUpperCase())}`}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedBike && (
        <BikeDetailsModal bike={selectedBike} onClose={handleCloseModal} />
      )}
    </div>
  );
};

export default HomePage;