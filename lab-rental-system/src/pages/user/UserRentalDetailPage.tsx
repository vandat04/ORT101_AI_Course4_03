import React, { useState } from 'react';
import { ArrowLeft, RotateCcw, XCircle } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmModal } from '../../components/ConfirmModal';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';
import { formatDisplayDate } from '../../utils/validation';

export const UserRentalDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const { rentals, equipment, cancelRentalRequest } = useLab();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [cancelOpen, setCancelOpen] = useState(false);

  const rental = rentals.find((r) => r.id === id && r.userId === currentUser?.id);
  if (!rental) {
    return (
      <div className="card">
        <p>Rental record not found.</p>
        <Link to="/user/rentals" className="btn btn-secondary">Back to My Rentals</Link>
      </div>
    );
  }

  const eq = equipment.find((e) => e.id === rental.equipmentId);

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/user/rentals" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--blue-600)', marginBottom: '0.35rem' }}>
            <ArrowLeft size={15} /> Back to My Rentals
          </Link>
          <h1 className="page-title">Rental {rental.id}</h1>
          <p className="page-subtitle">{eq?.name ?? rental.equipmentId}</p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {rental.status === 'PENDING' && (
            <button type="button" className="btn btn-danger" onClick={() => setCancelOpen(true)}>
              <XCircle size={16} /> Cancel Request
            </button>
          )}
          {(rental.status === 'BORROWED' || rental.status === 'OVERDUE') && (
            <Link to="/user/returns" className="btn btn-primary">
              <RotateCcw size={16} /> Submit Return
            </Link>
          )}
        </div>
      </div>

      <div className="card" style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <StatusBadge status={rental.status} />
          {rental.returnSubmissionStatus !== 'NONE' && (
            <StatusBadge status={rental.returnSubmissionStatus} />
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', fontSize: '0.9rem' }}>
          <div><strong>Equipment:</strong> {eq?.name}</div>
          <div><strong>Quantity:</strong> {rental.quantity} unit(s)</div>
          <div><strong>Borrow Date:</strong> {formatDisplayDate(rental.borrowDate)}</div>
          <div><strong>Expected Return:</strong> {formatDisplayDate(rental.expectedReturnDate)}</div>
          <div><strong>Actual Return:</strong> {formatDisplayDate(rental.actualReturnDate)}</div>
          <div><strong>Lab Location:</strong> {eq?.location}</div>
        </div>

        <div>
          <strong>Purpose:</strong>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--slate-700)' }}>{rental.purpose}</p>
        </div>

        {rental.rejectionReason && (
          <div style={{ padding: '0.85rem', background: 'var(--danger-bg)', color: 'var(--danger-text)', borderRadius: 8 }}>
            <strong>Rejection Reason:</strong> {rental.rejectionReason}
          </div>
        )}

        {rental.returnNotes && (
          <div style={{ padding: '0.85rem', background: 'var(--blue-50)', borderRadius: 8 }}>
            <strong>Return Notes:</strong> {rental.returnNotes}
          </div>
        )}
      </div>

      <ConfirmModal
        open={cancelOpen}
        title="Cancel Rental Request"
        message="Are you sure you want to cancel this pending request?"
        confirmLabel="Cancel Request"
        danger
        onConfirm={() => {
          cancelRentalRequest(rental.id);
          showToast('Rental request cancelled.', 'info');
          navigate('/user/rentals');
        }}
        onCancel={() => setCancelOpen(false)}
      />
    </div>
  );
};
