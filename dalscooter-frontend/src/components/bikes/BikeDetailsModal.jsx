import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import api from '../../services/api';
import MessageBox from '../shared/MessageBox';
import { useAuth } from '../../context/AuthContext';

const BikeDetailsModal = ({ bike, onClose }) => {
  const { isAuthenticated, isCustomer } = useAuth();
  const [feedback, setFeedback] = useState([]);
  const [loadingFeedback, setLoadingFeedback] = useState(true);
  const [feedbackError, setFeedbackError] = useState(null);
  const [sentimentSummary, setSentimentSummary] = useState(null);
  const [mostPopularSentiment, setMostPopularSentiment] = useState(null);

  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [submitFeedbackError, setSubmitFeedbackError] = useState(null);
  const [submitFeedbackSuccess, setSubmitFeedbackSuccess] = useState(null);

  useEffect(() => {
    const fetchFeedback = async () => {
      setLoadingFeedback(true);
      setFeedbackError(null);
      try {
        const response = await api.get(`/feedback/${bike.bikeId}`);
        setFeedback(response.data.feedback);
        setSentimentSummary(response.data.sentimentSummary);
        setMostPopularSentiment(response.data.mostPopularSentiment);
      } catch (err) {
        console.error("Error fetching feedback:", err);
        setFeedbackError("Failed to load feedback. Please try again.");
      } finally {
        setLoadingFeedback(false);
      }
    };

    if (bike && bike.bikeId) {
      fetchFeedback();
    }
  }, [bike]);

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    setSubmitFeedbackError(null);
    setSubmitFeedbackSuccess(null);

    if (!newComment.trim()) {
      setSubmitFeedbackError("Comment cannot be empty.");
      setSubmittingFeedback(false);
      return;
    }

    try {
      await api.post('/feedback', {
        bikeId: bike.bikeId,
        rating: newRating,
        comment: newComment,
      });
      setSubmitFeedbackSuccess("Feedback submitted successfully!");
      setNewRating(5);
      setNewComment('');
      const response = await api.get(`/feedback/${bike.bikeId}`);
      setFeedback(response.data.feedback);
      setSentimentSummary(response.data.sentimentSummary);
      setMostPopularSentiment(response.data.mostPopularSentiment);
      setTimeout(() => setSubmitFeedbackSuccess(null), 3000);
    } catch (err) {
      console.error("Error submitting feedback:", err);
      setSubmitFeedbackError(err.response?.data?.message || "Failed to submit feedback. Please try again.");
      setTimeout(() => setSubmitFeedbackError(null), 5000);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const dateTimeOptions = { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit', 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: false,
    timeZone: 'UTC'
  };

  const formatStatusName = (status) => {
    if (!status) return 'N/A';
    return status.replace(/_/g, ' ').replace(/-/g, ' ').replace(/^./, str => str.toUpperCase());
  };

  if (!bike) return null;

  // Calculate percentage for the most popular sentiment
  const totalFeedbackCount = feedback.length;
  const mostPopularSentimentPercentage = 
    (mostPopularSentiment && sentimentSummary && totalFeedbackCount > 0)
      ? ((sentimentSummary[mostPopularSentiment] / totalFeedbackCount) * 100).toFixed(0)
      : 0;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-3xl font-bold rounded-full w-10 h-10 flex items-center justify-center"
          aria-label="Close"
        >
          &times;
        </button>

        <h2 className="text-3xl font-bold text-gray-900 mb-4 border-b pb-2">
          {bike.model} Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <p className="text-gray-700"><strong className="text-gray-900">Bike ID:</strong> {bike.bikeId}</p>
          <p className="text-gray-700"><strong className="text-gray-900">Location:</strong> {bike.location}</p>
          <p className="text-gray-700"><strong className="text-gray-900">Status:</strong> <span className={`font-semibold ${bike.status === 'available' ? 'text-green-600' : 'text-red-600'}`}>{bike.status.replace(/_/g, ' ').replace(/^./, str => str.toUpperCase())}</span></p>
          <p className="text-gray-700"><strong className="text-gray-900">Rate per Hour:</strong> ${bike.ratePerHour ? parseFloat(bike.ratePerHour).toFixed(2) : 'N/A'}</p>
        </div>

        {bike.description && (
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Description</h3>
            <p className="text-gray-700">{bike.description}</p>
          </div>
        )}

        {bike.details && Object.keys(bike.details).length > 0 && (
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Specifications</h3>
            <ul className="list-disc list-inside text-gray-700">
              {Object.entries(bike.details).map(([key, value]) => (
                <li key={key}><strong>{formatStatusName(key)}:</strong> {value}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 border-t pt-6">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Customer Feedback</h3>

          {/* Display Most Popular Sentiment and Percentage */}
          {mostPopularSentiment && totalFeedbackCount > 0 && (
            <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200 text-blue-800">
              <p className="text-lg font-semibold">
                Overall Sentiment: 
                <span className={`ml-2 font-bold ${
                  mostPopularSentiment === 'POSITIVE' ? 'text-green-700' :
                  mostPopularSentiment === 'NEGATIVE' ? 'text-red-700' :
                  'text-gray-700'
                }`}>
                  {formatStatusName(mostPopularSentiment)} ({mostPopularSentimentPercentage}%)
                </span>
              </p>
            </div>
          )}
          {/* End Display Most Popular Sentiment */}

          {loadingFeedback ? (
            <p className="text-gray-600">Loading feedback...</p>
          ) : feedbackError ? (
            <p className="text-red-500">{feedbackError}</p>
          ) : feedback.length === 0 ? (
            <p className="text-gray-600">No feedback yet for this bike.</p>
          ) : (
            <div className="space-y-4">
              {feedback.map((item) => (
                <div key={item.feedbackId} className="bg-gray-50 p-4 rounded-lg shadow-sm border border-gray-200">
                  <div className="flex justify-between items-center mb-2">
                    <p className="font-semibold text-gray-800">Rating: {item.rating} / 5</p>
                    <p className="text-sm text-gray-500">{new Date(item.timestamp).toLocaleDateString('en-US', dateTimeOptions)}</p>
                  </div>
                  <p className="text-gray-700 italic">"{item.comment}"</p>
                  <p className="text-sm text-gray-600 mt-2">By: {item.userName || (item.userId ? item.userId.substring(0, 8) + '...' : 'Anonymous')}</p>
                  {/* Removed individual sentiment display */}
                  {/* {item.sentiment && (
                    <p className="text-sm mt-1">
                      Sentiment: 
                      <span className={`ml-1 font-semibold ${
                        item.sentiment === 'POSITIVE' ? 'text-green-600' :
                        item.sentiment === 'NEGATIVE' ? 'text-red-600' :
                        'text-gray-600'
                      }`}>
                        {formatStatusName(item.sentiment)}
                      </span>
                    </p>
                  )} */}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Feedback Submission Form (only for authenticated CUSTOMER users) */}
        {isAuthenticated && isCustomer && (
          <div className="mt-8 border-t pt-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Submit Your Feedback</h3>
            {submitFeedbackError && <MessageBox message={submitFeedbackError} type="error" />}
            {submitFeedbackSuccess && <MessageBox message={submitFeedbackSuccess} type="success" />}
            <form onSubmit={handleSubmitFeedback} className="space-y-4">
              <div>
                <label htmlFor="rating" className="block text-sm font-medium text-gray-700">Rating (1-5)</label>
                <input
                  type="number"
                  id="rating"
                  min="1"
                  max="5"
                  value={newRating}
                  onChange={(e) => setNewRating(parseInt(e.target.value))}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label htmlFor="comment" className="block text-sm font-medium text-gray-700">Comment</label>
                <textarea
                  id="comment"
                  rows="4"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Share your experience..."
                  required
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition-colors disabled:opacity-50"
                disabled={submittingFeedback}
              >
                {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

BikeDetailsModal.propTypes = {
  bike: PropTypes.object,
  onClose: PropTypes.func.isRequired,
};

export default BikeDetailsModal;