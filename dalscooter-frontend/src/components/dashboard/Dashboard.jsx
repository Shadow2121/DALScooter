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
    <div className="fixed inset-0 min-h-screen w-screen bg-gradient-to-br from-black via-gray-900 to-black overflow-hidden flex items-center z-0">
      {/* Animated Background Grid */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDYwIDAgTCAwIDAgMCA2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-10 animate-pulse"></div>
      <div className="relative w-full flex flex-col items-center justify-center pt-20 pb-45 px-0 z-10">
        <div className="w-full max-w-7xl mx-auto">
          <div className="w-full bg-gradient-to-br from-gray-900 to-gray-800 border-t border-gray-800 shadow-2xl p-10 animate-fadeInUp rounded-3xl">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
              <h2 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-lg text-left">
                Welcome to DALScooter Dashboard
              </h2>
              <span className="inline-block bg-[#E7F133] text-black font-bold py-2 px-8 rounded-full text-lg border-2 border-[#E7F133]/40 drop-shadow-lg shadow-lg md:ml-8 text-center min-w-[140px]">
                {userType === "Franchise" ? "Franchise" : userType}
              </span>
            </div>
            {/* Role-based welcome message */}
            {userType === "Admin" ? (
              <div className="bg-blue-900/20 border border-blue-400/30 rounded-xl p-4 mb-6 text-blue-200 text-sm text-center">
                <strong>Franchise Operator Access:</strong> You can view total
                users, login statistics, embedded analytics dashboard, and
                customer feedback data.
              </div>
            ) : (
              <div className="bg-green-900/20 border border-green-400/30 rounded-xl p-4 mb-6 text-green-200 text-sm text-center">
                <strong>Customer/Guest Access:</strong> You can view customer
                feedback data from all users in a tabular format with sentiment
                analysis results.
              </div>
            )}
            {/* Admin Statistics Section - ONLY for Admin users */}
            {userType === "Admin" && (
              <div className="admin-stats-section mt-8 p-6 bg-blue-900/20 rounded-xl border border-blue-400/30">
                <h3 className="text-xl font-semibold mb-4 text-blue-200">
                  Franchise Operator Dashboard - Total Users & Statistics
                </h3>
                {statsLoading ? (
                  <div className="animate-pulse">
                    <div className="h-4 bg-blue-400/30 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-blue-400/30 rounded w-1/2"></div>
                  </div>
                ) : adminStats ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="stat-card bg-gray-900/80 p-4 rounded-lg shadow-sm">
                      <div className="text-2xl font-bold text-blue-400">
                        {adminStats.totalUsers || 0}
                      </div>
                      <div className="text-sm text-gray-400">Total Users</div>
                    </div>
                    <div className="stat-card bg-gray-900/80 p-4 rounded-lg shadow-sm">
                      <div className="text-2xl font-bold text-green-400">
                        {adminStats.totalBikes || 0}
                      </div>
                      <div className="text-sm text-gray-400">Total Bikes</div>
                    </div>
                    <div className="stat-card bg-gray-900/80 p-4 rounded-lg shadow-sm">
                      <div className="text-2xl font-bold text-purple-400">
                        {adminStats.totalBookings || 0}
                      </div>
                      <div className="text-sm text-gray-400">
                        Total Bookings
                      </div>
                    </div>
                    <div className="stat-card bg-gray-900/80 p-4 rounded-lg shadow-sm">
                      <div className="text-2xl font-bold text-yellow-300">
                        {adminStats.totalFeedbackEntries || 0}
                      </div>
                      <div className="text-sm text-gray-400">
                        Feedback Entries
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400">Unable to load statistics</p>
                )}
              </div>
            )}
            {/* Customer Feedback Table Section - For All User Types */}
            <div className="mt-10">
              <FeedbackTable maxEntries={10} userType={userType} />
            </div>
            {/* Analytics Dashboard Section - ONLY for Admin users (Franchise Operators) */}
            {userType === "Admin" && (
              <div className="looker-section mt-10">
                <h3 className="text-xl font-semibold mb-4 text-blue-200">
                  Embedded Analytics Dashboard (LookerStudio/PowerBI)
                </h3>
                {isLoading ? (
                  <div className="loading-indicator p-4 text-center">
                    <div className="animate-pulse mb-4 text-gray-400">
                      Loading analytics dashboard...
                    </div>
                    <div className="text-sm text-gray-500">
                      This may take a few moments to connect to Looker Studio
                    </div>
                  </div>
                ) : lookerStudioEmbedUrl ? (
                  <div
                    className="looker-container border border-gray-700 rounded-2xl overflow-hidden shadow-xl"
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
                  <div className="error-container p-4 border border-yellow-400/30 rounded-xl bg-yellow-900/20 text-yellow-200">
                    <p className="font-semibold">
                      Analytics dashboard coming soon
                    </p>
                    <p className="text-sm mt-2">
                      The LookerStudio/PowerBI dashboard is being configured
                      with your data sources. CSV files are ready for BI tool
                      integration.
                    </p>
                  </div>
                )}
                <p className="text-sm text-gray-400 mt-2">
                  * Analytics are updated every 3 minutes with the latest data
                </p>
              </div>
            )}
            <button
              className="mt-10 w-full bg-[#E7F133] hover:bg-[#D1E129] text-black font-bold py-3 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-[#E7F133]/25 shadow-lg border-2 border-[#E7F133]/40 drop-shadow-lg"
              onClick={onLogout || handleLogout}
            >
              Log Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

Dashboard.propTypes = {
  userType: PropTypes.string.isRequired,
  onLogout: PropTypes.func,
};

export default Dashboard;
