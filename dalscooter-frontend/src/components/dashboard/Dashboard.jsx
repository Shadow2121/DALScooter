import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { Auth } from "aws-amplify";
import { useEffect, useState, useCallback } from "react";
import FeedbackTable from "./FeedbackTable";

function Dashboard({ userType, onLogout }) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [adminStats, setAdminStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [lookerStudioEmbedUrl, setLookerStudioEmbedUrl] = useState("");

  useEffect(() => {
    // Initial loading state
    setIsLoading(true);

    // Wait for lookerStudioEmbedUrl to be set before changing loading state
    if (
      lookerStudioEmbedUrl &&
      lookerStudioEmbedUrl.includes("lookerstudio.google.com")
    ) {
      // Give the iframe a moment to load
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [lookerStudioEmbedUrl]);

  // Fetch admin statistics - ONLY for Admin users
  useEffect(() => {
    const fetchAdminStats = async () => {
      // Only Admin users can see franchise statistics
      if (userType !== "Admin") return;

      setStatsLoading(true);
      try {
        const apiUrl =
          "https://n6cd9x9zw9.execute-api.us-east-1.amazonaws.com/prod";
        const response = await fetch(`${apiUrl}/admin/stats`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const result = await response.json();
          setAdminStats(result.statistics);
        }
      } catch (error) {
        console.error("Error fetching admin stats:", error);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchAdminStats();
  }, [userType]);

  const handleLogout = useCallback(async () => {
    try {
      await Auth.signOut();
      localStorage.removeItem("userInfo");
      if (onLogout) {
        onLogout();
      } else {
        navigate("/");
      }
    } catch (err) {
      console.error("Logout error:", err);
    }
  }, [navigate, onLogout]);

  useEffect(() => {
    console.log("Dashboard userType:", userType); // Keep this log for verification
    // MODIFIED LINE: Check for 'Franchise' userType
    if (userType === "Franchise") {
      // Remove the call to fetchAdminStats since it's actually logout logic
      setStatsLoading(false);
    } else {
      setStatsLoading(false); // No stats to load for non-admins
    }
  }, [userType]);

  useEffect(() => {
    // Fetch the configuration from our API
    const fetchConfig = async () => {
      try {
        // API Gateway URL with actual Gateway ID and region
        const apiUrl =
          "https://n6cd9x9zw9.execute-api.us-east-1.amazonaws.com/prod";
        const response = await fetch(`${apiUrl}/config`);

        if (!response.ok) {
          throw new Error("Failed to fetch configuration");
        }
        const data = await response.json();

        // Set the Looker Studio embed URL from configuration
        setLookerStudioEmbedUrl(data.lookerStudioUrl);
        console.log("Looker Studio URL loaded:", data.lookerStudioUrl);
        console.log("S3 Latest CSV URL:", data.feedbackCsvUrl);
      } catch (error) {
        console.error("Error fetching configuration:", error);
        setLookerStudioEmbedUrl(
          "https://lookerstudio.google.com/embed/reporting/placeholder-report-id/page/placeholder-page-id"
        );
      }
    };

    fetchConfig();
  }, []);

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        <h2 className="dashboard-heading">Welcome to DALScooter Dashboard</h2>
        <p className="dashboard-text">
          Your role: <span className="font-semibold">{userType}</span>
        </p>

        {/* Role-based welcome message */}
        {userType === "Admin" ? (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800 text-sm">
              <strong>Franchise Operator Access:</strong> You can view total
              users, login statistics, embedded analytics dashboard, and
              customer feedback data.
            </p>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-green-800 text-sm">
              <strong>Customer/Guest Access:</strong> You can view customer
              feedback data from all users in a tabular format with sentiment
              analysis results.
            </p>
          </div>
        )}

        {/* Admin Statistics Section - ONLY for Admin users */}
        {userType === "Admin" && (
          <div className="admin-stats-section mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="text-xl font-semibold mb-4 text-blue-800">
              Franchise Operator Dashboard - Total Users & Statistics
            </h3>

            {statsLoading ? (
              <div className="animate-pulse">
                <div className="h-4 bg-blue-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-blue-200 rounded w-1/2"></div>
              </div>
            ) : adminStats ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="stat-card bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-2xl font-bold text-blue-600">
                    {adminStats.totalUsers || 0}
                  </div>
                  <div className="text-sm text-gray-600">Total Users</div>
                </div>
                <div className="stat-card bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-2xl font-bold text-green-600">
                    {adminStats.totalBikes || 0}
                  </div>
                  <div className="text-sm text-gray-600">Total Bikes</div>
                </div>
                <div className="stat-card bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-2xl font-bold text-purple-600">
                    {adminStats.totalBookings || 0}
                  </div>
                  <div className="text-sm text-gray-600">Total Bookings</div>
                </div>
                <div className="stat-card bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-2xl font-bold text-orange-600">
                    {adminStats.totalFeedbackEntries || 0}
                  </div>
                  <div className="text-sm text-gray-600">Feedback Entries</div>
                </div>
              </div>
            ) : (
              <p className="text-gray-600">Unable to load statistics</p>
            )}
          </div>
        )}

        {/* Customer Feedback Table Section - For All User Types */}
        <FeedbackTable maxEntries={10} userType={userType} />

        {/* Analytics Dashboard Section - ONLY for Admin users (Franchise Operators) */}
        {userType === "Admin" && (
          <div className="looker-section mt-8">
            <h3 className="text-xl font-semibold mb-4">
              Embedded Analytics Dashboard (LookerStudio/PowerBI)
            </h3>
            {isLoading ? (
              <div className="loading-indicator p-4 text-center">
                <div className="animate-pulse mb-4">
                  Loading analytics dashboard...
                </div>
                <div className="text-sm text-gray-500">
                  This may take a few moments to connect to Looker Studio
                </div>
              </div>
            ) : lookerStudioEmbedUrl ? (
              <div
                className="looker-container border border-gray-300 rounded-lg overflow-hidden"
                style={{ height: "600px", width: "100%" }}
              >
                <iframe
                  title="DALScooter Feedback Analytics"
                  width="100%"
                  height="100%"
                  src={lookerStudioEmbedUrl}
                  frameBorder="0"
                  allowFullScreen={true}
                  onError={() => {
                    console.error("Error loading Looker Studio iframe");
                  }}
                ></iframe>
              </div>
            ) : (
              <div className="error-container p-4 border border-yellow-300 rounded-lg bg-yellow-50 text-yellow-800">
                <p className="font-semibold">Analytics dashboard coming soon</p>
                <p className="text-sm mt-2">
                  The LookerStudio/PowerBI dashboard is being configured with
                  your data sources. CSV files are ready for BI tool
                  integration.
                </p>
              </div>
            )}
            <p className="text-sm text-gray-600 mt-2">
              * Analytics are updated every 3 minutes with the latest data
            </p>
          </div>
        )}

        <button className="auth-button mt-8" onClick={onLogout || handleLogout}>
          Log Out
        </button>
      </div>
    </div>
  );
}

Dashboard.propTypes = {
  userType: PropTypes.string.isRequired,
  onLogout: PropTypes.func,
};

export default Dashboard;
