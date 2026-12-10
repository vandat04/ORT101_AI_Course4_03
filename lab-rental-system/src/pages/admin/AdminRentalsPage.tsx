import React, { useMemo, useState } from 'react';
import { Check, Eye, Handshake, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConfirmModal } from '../../components/ConfirmModal';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';
import { formatDisplayDate } from '../../utils/validation';

export const AdminRentalsPage: React.FC = () => {
  const { users } = useAuth();
  const { rentals, equipment, approveRentalRequest, rejectRentalRequest, handoverEquipment } = useLab();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rentals.filter((r) => {
      const u = users.find((usr) => usr.id === r.userId);
      const eq = equipment.find((e) => e.id === r.equipmentId);
      const matchSearch =
        !q ||
        r.id.toLowerCase().includes(q) ||
        (u?.fullName.toLowerCase().includes(q) ?? false) ||
        (u?.studentId.toLowerCase().includes(q) ?? false) ||
        (eq?.name.toLowerCase().includes(q) ?? false);
      const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [rentals, users, equipment, search, statusFilter]);

  const handleApprove = (id: string) => {
    try {
      approveRentalRequest(id);
      showToast(`Rental ${id} approved.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Approval failed.', 'error');
    }
  };

  const handleHandover = (id: string) => {
    try {
      handoverEquipment(id);
      showToast(`Equipment handed over for ${id}. Stock updated.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Handover failed.', 'error');
    }
  };

  const handleConfirmReject = () => {
    if (!rejectTargetId) return;
    try {
      rejectRentalRequest(rejectTargetId, rejectReason);
      showToast(`Rental ${rejectTargetId} rejected.`, 'info');
      setRejectTargetId(null);
      setRejectReason('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Rejection failed.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Rental Requests &amp; Tracking</h1>
          <p className="page-subtitle">Review incoming rental requests, approve handovers, and monitor overdue equipment</p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-group">
            <div className="search-box">
              <Search size={16} />
              <input
                className="form-control"
                placeholder="Search ID, student, equipment..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter rentals by status"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="BORROWED">Borrowed</option>
              <option value="OVERDUE">Overdue</option>
              <option value="RETURNED">Returned</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No rental records found" description="Try changing your filters." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Borrower</th>
                  <th>Equipment</th>
                  <th>Qty</th>
                  <th>Borrow Date</th>
                  <th>Expected Return</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const u = users.find((usr) => usr.id === r.userId);
                  const eq = equipment.find((e) => e.id === r.equipmentId);
                  return (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600 }}>{r.id}</td>
                      <td>
                        <div>{u?.fullName ?? r.userId}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>{u?.studentId}</div>
                      </td>
                      <td>{eq?.name ?? r.equipmentId}</td>
                      <td>{r.quantity}</td>
                      <td>{formatDisplayDate(r.borrowDate)}</td>
                      <td>{formatDisplayDate(r.expectedReturnDate)}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <Link to={`/admin/rentals/${r.id}`} className="btn btn-outline btn-sm">
                            <Eye size={14} />
                          </Link>
                          {r.status === 'PENDING' && (
                            <>
                              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleApprove(r.id)}>
                                <Check size={14} /> Approve
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => {
                                  setRejectTargetId(r.id);
                                  setRejectReason('');
                                }}
                              >
                                <X size={14} /> Reject
                              </button>
                            </>
                          )}
                          {r.status === 'APPROVED' && (
                            <button type="button" className="btn btn-accent btn-sm" onClick={() => handleHandover(r.id)}>
                              <Handshake size={14} /> Handover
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
        open={Boolean(rejectTargetId)}
        title="Reject Rental Request"
        message="Please enter a clear reason for rejecting this rental request. The student will be notified."
        confirmLabel="Reject Request"
        danger
        onConfirm={handleConfirmReject}
        onCancel={() => setRejectTargetId(null)}
      >
        <textarea
          rows={3}
          className="form-control"
          placeholder="Reason for rejection..."
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </ConfirmModal>
    </div>
  );
};
