import { useState, useEffect } from "react";
import PropTypes from "prop-types";

function FeedbackTable({ maxEntries = 10, userType = "guest" }) {
  const [feedbackData, setFeedbackData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFeedbackData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch config to get CSV URL
        const apiUrl =
          "https://n6cd9x9zw9.execute-api.us-east-1.amazonaws.com/prod";
        const configResponse = await fetch(`${apiUrl}/config`);

        if (!configResponse.ok) {
          throw new Error("Failed to fetch configuration");
        }

        const config = await configResponse.json();

        // Fetch feedback CSV data from S3
        const csvResponse = await fetch(config.feedbackCsvUrl);
        if (!csvResponse.ok) {
          throw new Error("Failed to fetch feedback data");
        }

        const csvText = await csvResponse.text();
        const feedbackRows = parseCsvData(csvText);

        // Sort by timestamp (most recent first) and limit results
        const sortedFeedback = feedbackRows
          .filter((row) => row.timestamp && row.feedbackId) // Filter out empty rows
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
          .slice(0, maxEntries);

        setFeedbackData(sortedFeedback);
      } catch (err) {
        console.error("Error fetching feedback data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFeedbackData();
  }, [maxEntries]);

  // Helper function to parse CSV data
  const parseCsvData = (csvText) => {
    const lines = csvText.trim().split("\n");
    if (lines.length < 2) return [];

    const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Handle CSV parsing with potential commas in quoted fields
      const values = [];
      let current = "";
      let inQuotes = false;

      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === "," && !inQuotes) {
          values.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }
      values.push(current.trim());

      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index]?.replace(/"/g, "") || "";
      });

      data.push(row);
    }

    return data;
  };

  const getSentimentBadgeClass = (sentiment) => {
    if (!sentiment) return "sentiment-analyzing";

    const sentimentLower = sentiment.toLowerCase();
    if (sentimentLower.includes("positive")) return "sentiment-positive";
    if (sentimentLower.includes("negative")) return "sentiment-negative";
    if (sentimentLower.includes("neutral")) return "sentiment-neutral";
    // Removed mixed sentiment - now falls through to analyzing
    return "sentiment-analyzing";
  };

  const getSentimentDisplay = (sentiment) => {
    if (!sentiment || sentiment === "PENDING_ANALYSIS")
      return "Pending Analysis";
    return sentiment
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const formatUserId = (userId) => {
    if (!userId) return "Anonymous";
    if (userId.length > 8) return `${userId.substring(0, 8)}...`;
    return userId;
  };

  const renderStars = (rating) => {
    const numRating = parseInt(rating) || 0;
    return (
      <div className="star-rating">
        {[...Array(5)].map((_, i) => (
          <svg
            key={i}
            className={`${i < numRating ? "text-yellow-400" : "text-gray-300"}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="feedback-section">
        <h3 className="text-xl font-semibold mb-4">Recent Customer Feedback</h3>
        <div className="animate-pulse bg-white rounded-lg shadow-sm border p-8">
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="feedback-section">
        <h3 className="text-xl font-semibold mb-4">Recent Customer Feedback</h3>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error loading feedback: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-section">
      <h3 className="text-xl font-semibold mb-4">Recent Customer Feedback</h3>

      {/* User type info */}
      <div className="mb-4 text-sm text-gray-600">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          {userType === "Admin" ? "Admin View" : `${userType} View`}
        </span>
        <span className="ml-2">
          All users can view customer feedback data with sentiment analysis
        </span>
      </div>

      {feedbackData.length > 0 ? (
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
              {feedbackData.map((feedback, index) => (
                <tr
                  key={`${feedback.feedbackId}-${index}`}
                  className="hover:bg-gray-50"
                >
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatUserId(feedback.userId)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                    {feedback.bikeId || "N/A"}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-900 font-medium">
                        {feedback.rating || "N/A"}
                      </span>
                      {feedback.rating && renderStars(feedback.rating)}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900 max-w-xs">
                    <div className="truncate" title={feedback.comment}>
                      {feedback.comment || "No comment provided"}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span
                      className={`sentiment-badge ${getSentimentBadgeClass(
                        feedback.sentiment
                      )}`}
                    >
                      {getSentimentDisplay(feedback.sentiment)}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                    {feedback.timestamp
                      ? new Date(feedback.timestamp).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )
                      : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-gray-400 mb-2">
            <svg
              className="mx-auto h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-1l-4 4z"
              />
            </svg>
          </div>
          <p className="text-gray-600 font-medium">
            No feedback data available
          </p>
          <p className="text-gray-500 text-sm mt-1">
            Customer feedback will appear here once submitted
          </p>
        </div>
      )}

      <div className="mt-3 text-xs text-gray-500 text-center">
        Showing {feedbackData.length} most recent feedback entries • Updated
        every hour
      </div>
    </div>
  );
}

FeedbackTable.propTypes = {
  maxEntries: PropTypes.number,
  userType: PropTypes.string,
};

export default FeedbackTable;
