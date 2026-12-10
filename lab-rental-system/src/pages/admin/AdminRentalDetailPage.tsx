import React, { useState } from 'react';
import { ArrowLeft, Check, Handshake, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ConfirmModal } from '../../components/ConfirmModal';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';
import { formatDisplayDate } from '../../utils/validation';

export const AdminRentalDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { users } = useAuth();
  const { rentals, equipment, approveRentalRequest, rejectRentalRequest, handoverEquipment } = useLab();
  const { showToast } = useToast();

  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState('');

  const rental = rentals.find((r) => r.id === id);
  if (!rental) {
    return (
      <div className="card">
        <p>Rental request not found.</p>
        <Link to="/admin/rentals" className="btn btn-secondary">Back to Rentals</Link>
      </div>
    );
  }

  const user = users.find((u) => u.id === rental.userId);
  const eq = equipment.find((e) => e.id === rental.equipmentId);

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/admin/rentals" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--blue-600)', marginBottom: '0.35rem' }}>
            <ArrowLeft size={15} /> Back to Rental Requests
          </Link>
          <h1 className="page-title">Rental Request {rental.id}</h1>
          <p className="page-subtitle">Submitted {formatDisplayDate(rental.createdAt)}</p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {rental.status === 'PENDING' && (
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  try {
                    approveRentalRequest(rental.id);
                    showToast('Rental request approved.', 'success');
                  } catch (err) {
                    showToast(err instanceof Error ? err.message : 'Error', 'error');
                  }
                }}
              >
                <Check size={16} /> Approve
              </button>
              <button type="button" className="btn btn-danger" onClick={() => setRejectOpen(true)}>
                <X size={16} /> Reject
              </button>
            </>
          )}
          {rental.status === 'APPROVED' && (
            <button
              type="button"
              className="btn btn-accent"
              onClick={() => {
                try {
                  handoverEquipment(rental.id);
                  showToast('Equipment handed over.', 'success');
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Error', 'error');
                }
              }}
            >
              <Handshake size={16} /> Confirm Handover
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: '0.85rem' }}>Request Details</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem' }}>
            <div><strong>Status:</strong> <StatusBadge status={rental.status} /></div>
            <div><strong>Quantity:</strong> {rental.quantity} unit(s)</div>
            <div><strong>Borrow Date:</strong> {formatDisplayDate(rental.borrowDate)}</div>
            <div><strong>Expected Return:</strong> {formatDisplayDate(rental.expectedReturnDate)}</div>
            <div><strong>Actual Return:</strong> {formatDisplayDate(rental.actualReturnDate)}</div>
            <div><strong>Purpose:</strong> {rental.purpose}</div>
            {rental.rejectionReason && (
              <div style={{ padding: '0.75rem', background: 'var(--danger-bg)', color: 'var(--danger-text)', borderRadius: 8 }}>
                <strong>Rejection Reason:</strong> {rental.rejectionReason}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: '0.85rem' }}>Borrower &amp; Equipment</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem' }}>
            <div><strong>Borrower:</strong> <Link to={`/admin/users/${user?.id}`} style={{ color: 'var(--blue-600)' }}>{user?.fullName}</Link></div>
            <div><strong>Student ID:</strong> {user?.studentId}</div>
            <div><strong>Email:</strong> {user?.email}</div>
            <div><strong>Phone:</strong> {user?.phoneNumber}</div>
            <hr style={{ border: 'none', borderTop: '1px solid var(--slate-200)', margin: '0.4rem 0' }} />
            <div><strong>Equipment:</strong> <Link to={`/admin/equipment/${eq?.id}`} style={{ color: 'var(--blue-600)' }}>{eq?.name}</Link></div>
            <div><strong>Lab Location:</strong> {eq?.location}</div>
            <div><strong>Current Stock:</strong> {eq?.availableQuantity} / {eq?.totalQuantity} available</div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={rejectOpen}
        title="Reject Rental Request"
        message="Provide a reason for rejecting this request:"
        confirmLabel="Reject"
        danger
        onConfirm={() => {
          try {
            rejectRentalRequest(rental.id, reason);
            showToast('Rental rejected.', 'info');
            setRejectOpen(false);
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Error', 'error');
          }
        }}
        onCancel={() => setRejectOpen(false)}
      >
        <textarea rows={3} className="form-control" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Rejection reason..." />
      </ConfirmModal>
    </div>
  );
};
