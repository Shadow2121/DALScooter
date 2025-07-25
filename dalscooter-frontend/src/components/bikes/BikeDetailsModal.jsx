import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import styles from '../../styles/css/BikeDetailsModal.module.css'; // Import CSS Module

const BikeDetailsModal = ({ bike, onClose }) => {
  const { isAuthenticated } = useAuth();
  const [feedback, setFeedback] = useState([]);
  const [loadingFeedback, setLoadingFeedback] = useState(true);
  const [feedbackError, setFeedbackError] = useState(null);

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
    } catch (err) {
      console.error("Error submitting feedback:", err);
      setSubmitFeedbackError(err.response?.data?.message || "Failed to submit feedback. Please try again.");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (!bike) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <button
          onClick={onClose}
          className={styles.closeButton}
        >
          &times;
        </button>

        <h2 className={styles.modalTitle}>
          {bike.model} Details
        </h2>

        <div className={styles.bikeDetailsGrid}>
          <p className={styles.detailItem}><strong className={styles.detailLabel}>Bike ID:</strong> {bike.bikeId}</p>
          <p className={styles.detailItem}><strong className={styles.detailLabel}>Location:</strong> {bike.location}</p>
          <p className={styles.detailItem}><strong className={styles.detailLabel}>Status:</strong> <span className={`${styles.detailItem} ${bike.status === 'available' ? styles.available : styles.unavailable}`}>{bike.status}</span></p>
          <p className={styles.detailItem}><strong className={styles.detailLabel}>Rate per Hour:</strong> ${bike.ratePerHour ? bike.ratePerHour : 'N/A'}</p>
        </div>

        {bike.description && (
          <div className={styles.descriptionSection}>
            <h3 className={styles.sectionHeading}>Description</h3>
            <p className={styles.detailItem}>{bike.description}</p>
          </div>
        )}

        {bike.details && Object.keys(bike.details).length > 0 && (
          <div className={styles.descriptionSection}>
            <h3 className={styles.sectionHeading}>Specifications</h3>
            <ul className={styles.specsList}>
              {Object.entries(bike.details).map(([key, value]) => (
                <li key={key} className={styles.detailItem}><strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</strong> {value}</li>
              ))}
            </ul>
          </div>
        )}

        <div className={styles.feedbackSection}>
          <h3 className={styles.sectionHeading}>Customer Feedback</h3>
          {loadingFeedback ? (
            <p className={styles.loadingMessage}>Loading feedback...</p>
          ) : feedbackError ? (
            <p className={styles.errorMessage}>{feedbackError}</p>
          ) : feedback.length === 0 ? (
            <p className={styles.noBikesMessage}>No feedback yet for this bike.</p>
          ) : (
            <div className={styles.feedbackList}>
              {feedback.map((item) => (
                <div key={item.feedbackId} className={styles.feedbackItem}>
                  <div className={styles.feedbackHeader}>
                    <p className={styles.feedbackRating}>Rating: {item.rating} / 5</p>
                    <p className={styles.feedbackDate}>{new Date(item.timestamp).toLocaleDateString()}</p>
                  </div>
                  <p className={styles.feedbackComment}>"{item.comment}"</p>
                  <p className={styles.feedbackUser}>By User: {item.userId ? item.userId.substring(0, 8) + '...' : 'Anonymous'}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {isAuthenticated && (
          <div className={styles.feedbackFormSection}>
            <h3 className={styles.sectionHeading}>Submit Your Feedback</h3>
            {submitFeedbackError && <p className={styles.errorMessage}>{submitFeedbackError}</p>}
            {submitFeedbackSuccess && <p className={styles.successMessage}>{submitFeedbackSuccess}</p>}
            <form onSubmit={handleSubmitFeedback}>
              <div className={styles.formGroup}>
                <label htmlFor="rating" className={styles.formLabel}>Rating (1-5)</label>
                <input
                  type="number"
                  id="rating"
                  min="1"
                  max="5"
                  value={newRating}
                  onChange={(e) => setNewRating(parseInt(e.target.value))}
                  className={styles.formInput}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="comment" className={styles.formLabel}>Comment</label>
                <textarea
                  id="comment"
                  rows="4"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className={styles.formTextarea}
                  placeholder="Share your experience..."
                  required
                ></textarea>
              </div>
              <button
                type="submit"
                className={styles.submitButton}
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