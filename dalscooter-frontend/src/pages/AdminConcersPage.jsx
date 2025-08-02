import React, { useState, useEffect } from 'react';

const dummyConcerns = [
  {
    id: 'c101',
    bookingId: 'BKG001',
    message: 'Helmet was missing.',
    status: 'open',
  },
  {
    id: 'c102',
    bookingId: 'BKG002',
    message: 'Bike battery low during ride.',
    status: 'open',
  },
  {
    id: 'c103',
    bookingId: 'BKG003',
    message: 'Lock was broken.',
    status: 'open',
  },
];

const AdminConcernsPage = () => {
  const [concerns, setConcerns] = useState([]);
  const [selectedConcern, setSelectedConcern] = useState(null);
  const [comment, setComment] = useState('');
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setConcerns(dummyConcerns);
    }, 500);
  }, []);

  const handleResolve = () => {
    if (!comment.trim()) return;

    setResolving(true);
    setTimeout(() => {
      // Simulate resolving logic
      const updatedConcerns = concerns.map((c) =>
        c.id === selectedConcern.id
          ? { ...c, status: 'resolved', resolutionComment: comment }
          : c
      );
      setConcerns(updatedConcerns);
      setSelectedConcern(null);
      setComment('');
      setResolving(false);
    }, 1000);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Assigned Concerns (Dummy Data)</h2>

      {concerns.length === 0 ? (
        <p>Loading concerns...</p>
      ) : (
        <div className="space-y-4">
          {concerns.map((concern) => (
            <div
              key={concern.id}
              className="border p-4 rounded-lg shadow-sm bg-white"
            >
              <p><strong>Booking ID:</strong> {concern.bookingId}</p>
              <p><strong>Message:</strong> {concern.message}</p>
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
      )}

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
