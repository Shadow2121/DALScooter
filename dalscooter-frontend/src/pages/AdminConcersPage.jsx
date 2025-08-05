import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const AdminConcernsPage = () => {
  const [concerns, setConcerns] = useState([]);
  const [selectedConcern, setSelectedConcern] = useState(null);
  const [comment, setComment] = useState('');
  const [resolving, setResolving] = useState(false);
  const [loading, setLoading] = useState(true);
  const {user} = useAuth();

  useEffect(() => {
        const fetchConcerns = async () => {
            try {
            setLoading(true);
            const response = await api.get(`/admin/concerns?username=${user?.username}`);
            setConcerns(response?.data);
            } catch (err) {
            // handle error if needed
            }
            finally{
                setLoading(false);
            }
        };
        fetchConcerns();
    }, []);

  const handleResolve = async () => {
    if (!comment.trim()) return;

    setResolving(true);
    try {
        await api.post('/admin/concerns/resolve', {
        bookingId: selectedConcern.bookingId,
        message: comment,
        username: user?.username,
        });

        // Refresh concerns list
        const response = await api.get(`/admin/concerns?username=${user?.username}`);
        setConcerns(response?.data);

        setSelectedConcern(null);
        setComment('');
    } catch (err) {
        // handle error if needed
    }
    setResolving(false);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Assigned Concerns</h2>
      { loading ? <p> Looading Concerns...</p> :
            (concerns?.length === 0 ? (
                <p>No Concerns</p>
            ) : (
                <div className="space-y-4">
                {concerns?.map((concern) => (
                    <div
                    key={concern.bookingId+concern.timestamp}
                    className="border p-4 rounded-lg shadow-sm bg-white"
                    >
                    <p><strong>Booking ID:</strong> {concern.bookingId}</p>
                    <p><strong>Message:</strong> {concern.concern}</p>
                    <p><strong>Status:</strong> {concern.status}</p>
                    {concern.status !== 'resolved' && (
                        <button
                        onClick={() => setSelectedConcern(concern)}
                        className="mt-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                        Resolve
                        </button>
                    )}
                    </div>
                ))}
                </div>
            ))
         }

      {/* Modal */}
      {selectedConcern && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg">
            <h3 className="text-xl font-semibold mb-4">Resolve Concern</h3>
            <p className="mb-2 text-sm text-gray-700">
              <strong>Booking ID:</strong> {selectedConcern.bookingId}
            </p>
            <p className="mb-4 text-sm text-gray-700">
              <strong>Message:</strong> {selectedConcern.message}
            </p>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add resolution comment..."
              className="w-full p-2 border rounded mb-4"
              rows={4}
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setSelectedConcern(null);
                  setComment('');
                }}
                className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleResolve}
                disabled={resolving}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
              >
                {resolving ? 'Resolving...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminConcernsPage;
