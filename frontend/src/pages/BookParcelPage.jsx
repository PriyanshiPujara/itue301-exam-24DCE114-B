import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const BookParcelPage = () => {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [bookingResult, setBookingResult] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.hubs)) {
          setHubs(data.hubs);
          const firstOperational = data.hubs.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          } else if (data.hubs.length > 0) {
            setOriginHubId(data.hubs[0]._id);
          }
        }
      } catch {
        setError('Unable to load dispatch hubs.');
      }
    };

    fetchHubs();
  }, []);

  // Derive estimated charge directly during render (no separate state)
  const parsedWeight = parseFloat(weightKg);
  const isWeightValid =
    !Number.isNaN(parsedWeight) && parsedWeight >= 0.1 && parsedWeight <= 30;
  const rawCharge = isWeightValid ? 50 + 20 * parsedWeight : 0;
  const estimatedCharge =
    rawCharge > 0
      ? Math.round(serviceType === 'express' ? rawCharge * 1.5 : rawCharge)
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookingResult(null);
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Failed to book parcel');
        return;
      }

      setBookingResult(data.parcel);
      setDestinationCity('');
    } catch {
      setError('Network error while booking parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '560px' }}>
      <div className="card">
        <h2>Book a Parcel</h2>

        {error && <div className="error-box">{error}</div>}
        {bookingResult && (
          <div className="success-box">
            <strong>Parcel Booked!</strong> Tracking ID:{' '}
            <strong>{bookingResult.trackingId}</strong> | Charge: ₹
            {bookingResult.charge}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
            >
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} — {hub.city} ({hub.pincode}){' '}
                  {hub.isOperational ? '' : '[Non-Operational]'}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Mumbai"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg) [0.1 - 30]</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </div>

          <div
            style={{
              padding: '12px',
              backgroundColor: '#f1f5f9',
              borderRadius: '6px',
              marginBottom: '14px',
            }}
          >
            <strong>Estimated Charge:</strong>{' '}
            {estimatedCharge > 0 ? `₹${estimatedCharge}` : 'Enter valid weight (0.1–30 kg)'}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ width: '100%' }}
          >
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookParcelPage;
