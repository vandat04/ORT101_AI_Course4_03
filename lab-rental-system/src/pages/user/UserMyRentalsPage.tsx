import React, { useMemo, useState } from 'react';
import { Eye, PlusCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConfirmModal } from '../../components/ConfirmModal';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';
import { formatDisplayDate } from '../../utils/validation';

const TABS = ['ALL', 'BORROWED', 'PENDING', 'APPROVED', 'OVERDUE', 'RETURNED', 'REJECTED'] as const;

export const UserMyRentalsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { rentals, equipment, cancelRentalRequest } = useLab();
  const { showToast } = useToast();

  const [tab, setTab] = useState<(typeof TABS)[number]>('ALL');
  const [cancelId, setCancelId] = useState<string | null>(null);

  const myRentals = useMemo(
    () =>
      rentals
        .filter((r) => r.userId === currentUser?.id)
        .filter((r) => (tab === 'ALL' ? true : r.status === tab)),
    [rentals, currentUser, tab]
  );

  const handleConfirmCancel = () => {
    if (!cancelId) return;
    try {
      cancelRentalRequest(cancelId);
      showToast('Pending rental request cancelled.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to cancel.', 'error');
    } finally {
      setCancelId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Rentals</h1>
          <p className="page-subtitle">Track your equipment requests, active borrowings, and return history</p>
        </div>
        <Link to="/user/request" className="btn btn-primary">
          <PlusCircle size={16} /> New Rental Request
        </Link>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={`btn btn-sm ${tab === t ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {myRentals.length === 0 ? (
          <EmptyState
            title="No rental records in this view"
            description="Browse the equipment catalog to submit a new rental request."
            action={
              <Link to="/user/catalog" className="btn btn-secondary btn-sm">
                Browse Catalog
              </Link>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Equipment</th>
                  <th>Qty</th>
                  <th>Borrow Date</th>
                  <th>Expected Return</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {myRentals.map((r) => {
                  const eq = equipment.find((e) => e.id === r.equipmentId);
                  return (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600 }}>{r.id}</td>
                      <td>{eq?.name ?? r.equipmentId}</td>
                      <td>{r.quantity}</td>
                      <td>{formatDisplayDate(r.borrowDate)}</td>
                      <td>{formatDisplayDate(r.expectedReturnDate)}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <Link to={`/user/rentals/${r.id}`} className="btn btn-outline btn-sm">
                            <Eye size={14} /> Details
                          </Link>
                          {r.status === 'PENDING' && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => setCancelId(r.id)}
                            >
                              <XCircle size={14} /> Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(cancelId)}
        title="Cancel Rental Request"
        message="Are you sure you want to cancel this pending rental request?"
        confirmLabel="Yes, Cancel Request"
        danger
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelId(null)}
      />
    </div>
  );
};
