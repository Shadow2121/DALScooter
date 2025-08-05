import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Auth } from "aws-amplify";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function Dashboard() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, isCustomer } = useAuth();
  const [adminStats, setAdminStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState(null);

  // Redirect customers to homepage - only franchise operators should see dashboard
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }

    if (isCustomer && !isAdmin) {
      navigate("/");
      return;
    }
  }, [isAuthenticated, isAdmin, isCustomer, navigate]);

  // Fetch admin statistics for franchise operators
  useEffect(() => {
    const fetchAdminStats = async () => {
      if (!isAdmin) return;

      setStatsLoading(true);
      setStatsError(null);

      try {
        const response = await api.get("/admin/stats");
        setAdminStats(response.data.statistics);
      } catch (error) {
        console.error("Error fetching admin stats:", error);
        setStatsError("Failed to load statistics");
      } finally {
        setStatsLoading(false);
      }
    };

    if (isAdmin) {
      fetchAdminStats();
    }
  }, [isAdmin]);

  const handleLogout = async () => {
    try {
      await Auth.signOut();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Don't render anything for non-admin users (they should be redirected)
  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        <h2 className="dashboard-heading">Franchise Operator Dashboard</h2>
        <p className="dashboard-text">
          Welcome,{" "}
          <span className="font-semibold">
            {user?.username || "Franchise Operator"}
          </span>
        </p>

        {/* Franchise Operator welcome message */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-blue-800 text-sm">
            <strong>Franchise Operator Access:</strong> You can view total
            users, login statistics, embedded analytics dashboard, and customer
            feedback data.
          </p>
        </div>

        {/* Admin Statistics Section */}
        <div className="admin-stats-section mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="text-xl font-semibold mb-4 text-blue-800">
            System Statistics
          </h3>

          {statsLoading ? (
            <div className="animate-pulse">
              <div className="h-4 bg-blue-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-blue-200 rounded w-1/2"></div>
            </div>
          ) : statsError ? (
            <p className="text-red-600">{statsError}</p>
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

        {/* Analytics Dashboard Section */}
        <div className="looker-section mt-8">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">
            Analytics Dashboard
          </h3>
          <div
            className="looker-container border border-gray-300 rounded-lg overflow-hidden shadow-lg"
            style={{ height: "600px", width: "100%" }}
          >
            <iframe
              width="100%"
              height="600"
              src="https://lookerstudio.google.com/embed/reporting/b8060ec8-70b7-43ea-b868-02b010513f90/page/WocTF"
              frameBorder="0"
              allowFullScreen
              sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              title="Analytics Dashboard"
            ></iframe>
          </div>
          <div className="error-container p-4 border border-yellow-300 rounded-lg bg-yellow-50 text-yellow-800 mt-4">
            <p className="font-semibold">Analytics Dashboard</p>
            <p className="text-sm mt-2">
              The LookerStudio dashboard shows real-time analytics and insights.
              Data is updated hourly with the latest system information.
            </p>
          </div>
        </div>

        <button className="auth-button mt-8" onClick={handleLogout}>
          Log Out
        </button>
      </div>
    </div>
  );
}

export default Dashboard;
