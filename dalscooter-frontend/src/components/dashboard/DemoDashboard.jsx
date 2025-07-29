import { useState } from "react";
import PropTypes from "prop-types";

// Mock data for demonstration
const mockAdminStats = {
  totalUsers: 156,
  totalBikes: 45,
  totalBookings: 892,
  totalFeedbackEntries: 234,
};

const mockFeedbackData = [
  {
    feedbackId: "fb001",
    userId: "user123abc",
    bikeId: "BIKE001",
    rating: "5",
    comment: "Excellent bike! Very smooth ride and easy to use.",
    sentiment: "POSITIVE",
    timestamp: "2025-07-29T10:30:00Z",
  },
  {
    feedbackId: "fb002",
    userId: "user456def",
    bikeId: "BIKE002",
    rating: "3",
    comment: "The bike was okay but had some issues with the brakes.",
    sentiment: "NEUTRAL",
    timestamp: "2025-07-29T09:15:00Z",
  },
  {
    feedbackId: "fb003",
    userId: "user789ghi",
    bikeId: "BIKE003",
    rating: "2",
    comment: "Very disappointed. The bike broke down during my ride.",
    sentiment: "NEGATIVE",
    timestamp: "2025-07-29T08:45:00Z",
  },
  {
    feedbackId: "fb004",
    userId: "user101jkl",
    bikeId: "BIKE001",
    rating: "4",
    comment: "Good experience overall, would use again!",
    sentiment: "POSITIVE",
    timestamp: "2025-07-28T16:20:00Z",
  },
  {
    feedbackId: "fb005",
    userId: "user202mno",
    bikeId: "BIKE004",
    rating: "4",
    comment: "Nice bike but could use better maintenance.",
    sentiment: "MIXED",
    timestamp: "2025-07-28T14:10:00Z",
  },
];

function DemoDashboard({ userType = "guest", onLogout }) {
  const [selectedUserType, setSelectedUserType] = useState(userType);

  const getSentimentBadgeClass = (sentiment) => {
    const sentimentLower = sentiment.toLowerCase();
    if (sentimentLower.includes("positive"))
      return "bg-green-100 text-green-800";
    if (sentimentLower.includes("negative")) return "bg-red-100 text-red-800";
    if (sentimentLower.includes("neutral")) return "bg-gray-100 text-gray-800";
    if (sentimentLower.includes("mixed"))
      return "bg-yellow-100 text-yellow-800";
    return "bg-blue-100 text-blue-800";
  };

  const formatUserId = (userId) => {
    if (userId.length > 8) return `${userId.substring(0, 8)}...`;
    return userId;
  };

  const renderStars = (rating) => {
    const numRating = parseInt(rating) || 0;
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <svg
            key={i}
            className={`w-4 h-4 ${
              i < numRating ? "text-yellow-400" : "text-gray-300"
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Demo Control Panel */}
        <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
          <h2 className="text-lg font-semibold mb-3">
            🚀 Module 5 Demo - User Role Access Control
          </h2>
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">
              Simulate user type:
            </span>
            <select
              value={selectedUserType}
              onChange={(e) => setSelectedUserType(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1 text-sm"
            >
              <option value="guest">Guest</option>
              <option value="customer">Customer</option>
              <option value="Admin">Admin (Franchise Operator)</option>
            </select>
          </div>
        </div>

        <div className="dashboard-container">
          <div className="dashboard-card">
            <h2 className="dashboard-heading">
              Welcome to DALScooter Dashboard
            </h2>
            <p className="dashboard-text">
              Your role:{" "}
              <span className="font-semibold">{selectedUserType}</span>
            </p>

            {/* Role-based welcome message */}
            {selectedUserType === "Admin" ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-blue-800 text-sm">
                  <strong>✅ Franchise Operator Access:</strong> You can view
                  total users, login statistics, embedded analytics dashboard,
                  and customer feedback data.
                </p>
              </div>
            ) : (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <p className="text-green-800 text-sm">
                  <strong>✅ Customer/Guest Access:</strong> You can view
                  customer feedback data from all users in a tabular format with
                  sentiment analysis results.
                </p>
              </div>
            )}

            {/* Admin Statistics Section - ONLY for Admin users */}
            {selectedUserType === "Admin" && (
              <div className="admin-stats-section mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="text-xl font-semibold mb-4 text-blue-800">
                  🔒 Franchise Operator Dashboard - Total Users & Statistics
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="stat-card bg-white p-4 rounded-lg shadow-sm">
                    <div className="text-2xl font-bold text-blue-600">
                      {mockAdminStats.totalUsers}
                    </div>
                    <div className="text-sm text-gray-600">Total Users</div>
                  </div>
                  <div className="stat-card bg-white p-4 rounded-lg shadow-sm">
                    <div className="text-2xl font-bold text-green-600">
                      {mockAdminStats.totalBikes}
                    </div>
                    <div className="text-sm text-gray-600">Total Bikes</div>
                  </div>
                  <div className="stat-card bg-white p-4 rounded-lg shadow-sm">
                    <div className="text-2xl font-bold text-purple-600">
                      {mockAdminStats.totalBookings}
                    </div>
                    <div className="text-sm text-gray-600">Total Bookings</div>
                  </div>
                  <div className="stat-card bg-white p-4 rounded-lg shadow-sm">
                    <div className="text-2xl font-bold text-orange-600">
                      {mockAdminStats.totalFeedbackEntries}
                    </div>
                    <div className="text-sm text-gray-600">
                      Feedback Entries
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Customer Feedback Table Section - For All User Types */}
            <div className="feedback-section mt-8">
              <h3 className="text-xl font-semibold mb-4">
                📝 Recent Customer Feedback
              </h3>

              <div className="mb-4 text-sm text-gray-600">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  {selectedUserType === "Admin"
                    ? "Admin View"
                    : `${selectedUserType} View`}
                </span>
                <span className="ml-2">
                  ✅ All users can view customer feedback data with sentiment
                  analysis
                </span>
              </div>

              <div className="overflow-x-auto bg-white rounded-lg shadow-sm border">
                <table className="min-w-full feedback-table">
                  <thead>
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Bike ID
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Rating
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Comment
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sentiment
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {mockFeedbackData.map((feedback) => (
                      <tr
                        key={feedback.feedbackId}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatUserId(feedback.userId)}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                          {feedback.bikeId}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-900 font-medium">
                              {feedback.rating}
                            </span>
                            {renderStars(feedback.rating)}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-900 max-w-xs">
                          <div className="truncate" title={feedback.comment}>
                            {feedback.comment}
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSentimentBadgeClass(
                              feedback.sentiment
                            )}`}
                          >
                            {feedback.sentiment}
                          </span>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(feedback.timestamp).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 text-xs text-gray-500 text-center">
                Showing {mockFeedbackData.length} most recent feedback entries •
                Updated every 3 minutes
              </div>
            </div>

            {/* Analytics Dashboard Section - ONLY for Admin users */}
            {selectedUserType === "Admin" && (
              <div className="looker-section mt-8">
                <h3 className="text-xl font-semibold mb-4">
                  📊 Embedded Analytics Dashboard (LookerStudio/PowerBI)
                </h3>
                <div className="error-container p-4 border border-yellow-300 rounded-lg bg-yellow-50 text-yellow-800">
                  <p className="font-semibold">
                    🔒 Analytics dashboard - Admin Only
                  </p>
                  <p className="text-sm mt-2">
                    The LookerStudio/PowerBI dashboard would be embedded here
                    for franchise operators. CSV files are ready at: <br />•{" "}
                    <code className="bg-yellow-100 px-1 rounded">
                      bikes_analytics_dashboard.csv
                    </code>
                    <br />•{" "}
                    <code className="bg-yellow-100 px-1 rounded">
                      bookings_analytics_dashboard.csv
                    </code>
                    <br />•{" "}
                    <code className="bg-yellow-100 px-1 rounded">
                      users_analytics_dashboard.csv
                    </code>
                    <br />•{" "}
                    <code className="bg-yellow-100 px-1 rounded">
                      sentiment_analytics_dashboard.csv
                    </code>
                  </p>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  * Analytics are updated every 3 minutes with the latest data
                </p>
              </div>
            )}

            <button className="auth-button mt-8" onClick={onLogout}>
              Log Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

DemoDashboard.propTypes = {
  userType: PropTypes.string,
  onLogout: PropTypes.func,
};

export default DemoDashboard;
