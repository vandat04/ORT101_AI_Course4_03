import React, { useMemo, useState } from 'react';
import { CheckCircle2, PackageCheck } from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';
import type { EquipmentCondition, RentalRequest } from '../../types';
import { formatDisplayDate, getTodayIso } from '../../utils/validation';

export const AdminReturnsPage: React.FC = () => {
  const { users } = useAuth();
  const { rentals, equipment, confirmReturn } = useLab();
  const { showToast } = useToast();

  const [selectedRental, setSelectedRental] = useState<RentalRequest | null>(null);
  const [actualReturnDate, setActualReturnDate] = useState(getTodayIso());
  const [returnCondition, setReturnCondition] = useState<EquipmentCondition>('GOOD');
  const [damagedQuantity, setDamagedQuantity] = useState(0);
  const [missingQuantity, setMissingQuantity] = useState(0);
  const [returnNotes, setReturnNotes] = useState('');

  const waitingReturns = useMemo(
    () => rentals.filter((r) => r.status === 'BORROWED' || r.status === 'OVERDUE'),
    [rentals]
  );

  const completedReturns = useMemo(
    () => rentals.filter((r) => r.status === 'RETURNED'),
    [rentals]
  );

  const openConfirmModal = (r: RentalRequest) => {
    setSelectedRental(r);
    setActualReturnDate(getTodayIso());
    setReturnCondition(r.returnCondition ?? 'GOOD');
    setDamagedQuantity(0);
    setMissingQuantity(0);
    setReturnNotes(r.returnNotes ?? '');
  };

  const handleConfirm = () => {
    if (!selectedRental) return;
    try {
      confirmReturn({
        rentalId: selectedRental.id,
        actualReturnDate,
        returnCondition,
        damagedQuantity,
        missingQuantity,
        returnNotes,
      });
      showToast(`Return confirmed for ${selectedRental.id}. Equipment stock updated.`, 'success');
      setSelectedRental(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to confirm return.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Equipment Return Management</h1>
          <p className="page-subtitle">Inspect returned equipment, record condition or damages, and restore stock availability</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h2 className="card-title">Waiting to Be Returned ({waitingReturns.length})</h2>
        </div>

        {waitingReturns.length === 0 ? (
          <EmptyState
            icon={<PackageCheck size={34} />}
            title="All borrowed equipment has been returned"
            description="No active or overdue returns pending."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Borrower</th>
                  <th>Equipment</th>
                  <th>Qty</th>
                  <th>Expected Return</th>
                  <th>User Return Submission</th>
                  <th>Rental Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {waitingReturns.map((r) => {
                  const u = users.find((usr) => usr.id === r.userId);
                  const eq = equipment.find((e) => e.id === r.equipmentId);
                  return (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600 }}>{r.id}</td>
                      <td>{u?.fullName ?? r.userId}</td>
                      <td>{eq?.name ?? r.equipmentId}</td>
                      <td>{r.quantity}</td>
                      <td>{formatDisplayDate(r.expectedReturnDate)}</td>
                      <td>
                        <StatusBadge status={r.returnSubmissionStatus} />
                        {r.returnNotes && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)', marginTop: 3 }}>
                            &ldquo;{r.returnNotes}&rdquo;
                          </div>
                        )}
                      </td>
                      <td><StatusBadge status={r.status} /></td>
                      <td>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => openConfirmModal(r)}>
                          <CheckCircle2 size={14} /> Confirm Return
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Completed Return History ({completedReturns.length})</h2>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Borrower</th>
                <th>Equipment</th>
                <th>Actual Return Date</th>
                <th>Condition</th>
                <th>Damaged / Missing</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {completedReturns.map((r) => {
                const u = users.find((usr) => usr.id === r.userId);
                const eq = equipment.find((e) => e.id === r.equipmentId);
                return (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.id}</td>
                    <td>{u?.fullName ?? r.userId}</td>
                    <td>{eq?.name ?? r.equipmentId}</td>
                    <td>{formatDisplayDate(r.actualReturnDate)}</td>
                    <td><StatusBadge status={r.returnCondition ?? 'GOOD'} /></td>
                    <td>{r.damagedQuantity ?? 0} / {r.missingQuantity ?? 0}</td>
                    <td style={{ color: 'var(--slate-600)' }}>{r.returnNotes || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(selectedRental)}
        title={`Confirm Return — ${selectedRental?.id ?? ''}`}
        message="Inspect the returned equipment and record its condition before updating inventory."
        confirmLabel="Confirm & Restore Stock"
        onConfirm={handleConfirm}
        onCancel={() => setSelectedRental(null)}
      >
        {selectedRental && (
          <div>
            {selectedRental.returnImageUrl && (
              <div style={{ marginBottom: '0.75rem' }}>
                <div className="form-label" style={{ marginBottom: 4 }}>User Uploaded Condition Photo</div>
                <img
                  src={selectedRental.returnImageUrl}
                  alt="Returned condition"
                  style={{ width: '100%', maxHeight: 140, objectFit: 'cover', borderRadius: 8 }}
                />
              </div>
            )}
            <div className="form-group">
              <label className="form-label" htmlFor="ret-date">Actual Return Date</label>
              <input
                id="ret-date"
                type="date"
                className="form-control"
                value={actualReturnDate}
                onChange={(e) => setActualReturnDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="ret-cond">Equipment Condition</label>
              <select
                id="ret-cond"
                className="form-control"
                value={returnCondition}
                onChange={(e) => setReturnCondition(e.target.value as EquipmentCondition)}
              >
                <option value="EXCELLENT">Excellent</option>
                <option value="GOOD">Good</option>
                <option value="FAIR">Fair</option>
                <option value="DAMAGED">Damaged</option>
              </select>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="ret-dmg">Damaged Qty (max {selectedRental.quantity})</label>
                <input
                  id="ret-dmg"
                  type="number"
                  min={0}
                  max={selectedRental.quantity}
                  className="form-control"
                  value={damagedQuantity}
                  onChange={(e) => setDamagedQuantity(Number(e.target.value))}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ret-miss">Missing Qty</label>
                <input
                  id="ret-miss"
                  type="number"
                  min={0}
                  max={selectedRental.quantity}
                  className="form-control"
                  value={missingQuantity}
                  onChange={(e) => setMissingQuantity(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="ret-notes">Admin Return Notes</label>
              <textarea
                id="ret-notes"
                rows={2}
                className="form-control"
                value={returnNotes}
                onChange={(e) => setReturnNotes(e.target.value)}
              />
            </div>
          </div>
        )}
      </ConfirmModal>
    </div>
  );
};
