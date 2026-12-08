import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const STATUS_FILTERS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

const MyParcelsPage = () => {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const fetchMyParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!response.ok) {
          throw new Error('Request failed');
        }

        const data = await response.json();
        if (isMounted) {
          setParcels(data.parcels || []);
        }
      } catch {
        if (isMounted) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMyParcels();

    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const targetParcel = parcels.find((p) => p.trackingId === trackingId);
    if (!targetParcel) return;

    setError('');
    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${targetParcel._id}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Unable to cancel parcel.');
        return;
      }

      setParcels((prev) =>
        prev.map((p) => (p._id === data.parcel._id ? data.parcel : p))
      );
    } catch {
      setError('Unable to cancel parcel. Please try again.');
    }
  };

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div className="container">
      <h2>My Parcels</h2>

      <div className="filter-bar">
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            className={`btn btn-secondary ${statusFilter === status ? 'active' : ''}`}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {loading && <p>Loading your parcels...</p>}
      {error && <div className="error-box">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card">No parcels found for the selected filter.</div>
      )}

      {!loading && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyParcelsPage;
