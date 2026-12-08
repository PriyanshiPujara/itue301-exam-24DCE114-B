import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const AgentPanel = () => {
  const { token } = useAuth();
  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setFeedback('');
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${parcelId.trim()}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Status update failed');
        return;
      }

      setFeedback(
        `Parcel ${data.parcel.trackingId} updated to status: ${data.parcel.status}`
      );
      setParcelId('');
    } catch {
      setError('Network error while updating status');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '600px' }}>
      <div className="card">
        <h2>Agent Operations Panel</h2>
        <p style={{ color: '#475569' }}>
          Status Update Placeholder — Agents can advance parcel delivery status along
          the permitted workflow (booked → in-transit → out-for-delivery → delivered).
        </p>

        {error && <div className="error-box">{error}</div>}
        {feedback && <div className="success-box">{feedback}</div>}

        <form onSubmit={handleStatusUpdate}>
          <div className="form-group">
            <label htmlFor="parcelId">Parcel ID (MongoDB _id)</label>
            <input
              id="parcelId"
              type="text"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
              placeholder="Enter parcel _id"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="nextStatus">Next Status</label>
            <select
              id="nextStatus"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
            >
              <option value="in-transit">in-transit</option>
              <option value="out-for-delivery">out-for-delivery</option>
              <option value="delivered">delivered</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary">
            Update Parcel Status
          </button>
        </form>
      </div>
    </div>
  );
};

export default AgentPanel;
