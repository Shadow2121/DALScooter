import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function ConcernModal({ bookingId, onClose }) {
  console.log("Booking ID:",bookingId);
  const {user} = useAuth();
  const [concerns, setConcerns] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

 
   useEffect(() => {
    fetchConcerns();
  }, [bookingId]);

  const fetchConcerns = async () => {
    try {
      const res = await api.get(`/concern?bookingId=${bookingId}`);
      console.log("Result: ", res);
      setConcerns(res.data);
    } catch (err) {
      console.error('Error fetching concerns', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRaiseConcern = async () => {
    if (!newMessage.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/concern`, { "bookingId" : bookingId, "concern": newMessage });
      setNewMessage('');
      fetchConcerns();
    } catch (err) {
      console.error('Error raising concern', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolve = async (concernId) => {
    try {
      await axios.patch(`/api/concerns/${concernId}/resolve`);
      fetchConcerns();
    } catch (err) {
      console.error('Error resolving concern', err);
    }
  };
  
  return (
    <div className="fixed inset-0 bg-opacity-70 backdrop-blur-sm flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-lg p-6 rounded-xl shadow-xl relative">
        <button className="absolute top-3 right-4 text-gray-500 hover:text-black" onClick={onClose}>✕</button>
        <h2 className="text-xl font-semibold mb-4">Concerns for Booking: {bookingId}</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="space-y-4 max-h-64 overflow-y-auto">
            {concerns.length === 0 ? (
              <p className="text-gray-500">No concerns raised yet.</p>
            ) : (
              concerns.map((concern) => (
                <div key={concern.id} className="border p-3 rounded-md">
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-600">{new Date(concern.timestamp).toLocaleString()}</p>
                      <span className="text-green-600 text-sm font-medium">{concern.status}</span>
                  </div>
                  <p className="mt-2">{concern.concern}</p>
                </div>
              ))
            )}
          </div>
        )}

        <div className="mt-6">
          <textarea
            className="w-full border rounded-md p-2"
            placeholder="Raise a new concern..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            rows={3}
          ></textarea>
          <button
            onClick={handleRaiseConcern}
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Raise Concern'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConcernModal;
