const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const statusColor = STATUS_COLORS[status] || '#6b7280';

  return (
    <div className="parcel-card">
      <div className="parcel-header">
        <strong>{trackingId}</strong>
        <span className="badge" style={{ backgroundColor: statusColor }}>
          {status}
        </span>
      </div>

      <div>
        <strong>Destination:</strong> {destinationCity}
      </div>

      <div>
        <strong>Weight:</strong> {weightKg} kg
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>
          <strong>Service:</strong> {serviceType}
        </span>
        {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      </div>

      <div>
        <strong>Charge:</strong> ₹{charge}
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(trackingId)}
          style={{ marginTop: '6px' }}
        >
          Cancel
        </button>
      )}
    </div>
  );
};

export default ParcelCard;
