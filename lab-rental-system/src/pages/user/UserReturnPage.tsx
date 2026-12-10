import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Upload } from 'lucide-react';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';
import type { RentalRequest } from '../../types';
import { formatDisplayDate, validateImageFile } from '../../utils/validation';

export const UserReturnPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { rentals, equipment, submitReturnRequest } = useLab();
  const { showToast } = useToast();

  const [activeRental, setActiveRental] = useState<RentalRequest | null>(null);
  const [notes, setNotes] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const returnable = useMemo(
    () =>
      rentals.filter(
        (r) =>
          r.userId === currentUser?.id &&
          (r.status === 'BORROWED' || r.status === 'OVERDUE')
      ),
    [rentals, currentUser]
  );

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      showToast(err, 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRental) return;
    try {
      submitReturnRequest({
        rentalId: activeRental.id,
        returnNotes: notes,
        returnImageUrl: imageUrl || undefined,
      });
      showToast('Return request submitted! Awaiting admin inspection.', 'success');
      setActiveRental(null);
      setNotes('');
      setImageUrl('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to submit return.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Return Equipment</h1>
          <p className="page-subtitle">Submit return requests with condition notes and photos before returning items to the lab</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>Equipment to Return ({returnable.length})</h2>
          {returnable.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 size={34} />}
              title="No borrowed equipment to return"
              description="All your borrowed instruments have been returned."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {returnable.map((r) => {
                const eq = equipment.find((e) => e.id === r.equipmentId);
                return (
                  <div key={r.id} style={{ padding: '0.85rem', borderRadius: 10, border: '1px solid var(--slate-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{eq?.name ?? r.equipmentId}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--slate-600)' }}>
                        {r.id} • Qty: {r.quantity} • Due: {formatDisplayDate(r.expectedReturnDate)}
                      </div>
                      <div style={{ marginTop: 4, display: 'flex', gap: '0.35rem' }}>
                        <StatusBadge status={r.status} />
                        <StatusBadge status={r.returnSubmissionStatus} />
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={r.returnSubmissionStatus === 'PENDING_CONFIRMATION'}
                      onClick={() => {
                        setActiveRental(r);
                        setNotes(r.returnNotes ?? '');
                        setImageUrl(r.returnImageUrl ?? '');
                      }}
                    >
                      <RotateCcw size={14} />
                      {r.returnSubmissionStatus === 'PENDING_CONFIRMATION' ? 'Submitted' : 'Return'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>Return Submission Form</h2>
          {!activeRental ? (
            <p style={{ color: 'var(--slate-500)', margin: 0 }}>
              Select an item on the left to submit a return request.
            </p>
          ) : (
            <form onSubmit={handleSubmitReturn}>
              <div style={{ padding: '0.75rem', background: 'var(--blue-50)', borderRadius: 8, marginBottom: '1rem', fontSize: '0.88rem' }}>
                <strong>Returning:</strong> {equipment.find((e) => e.id === activeRental.equipmentId)?.name} ({activeRental.id})
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="user-ret-notes">Return Notes &amp; Condition Summary</label>
                <textarea
                  id="user-ret-notes"
                  rows={3}
                  className="form-control"
                  placeholder="Describe equipment condition, accessories included, or any issues..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="user-ret-img">Condition Photo (Optional, PNG/JPG/WebP ≤ 2MB)</label>
                <label className="btn btn-outline" style={{ cursor: 'pointer', width: 'fit-content' }}>
                  <Upload size={15} /> Upload Condition Image
                  <input id="user-ret-img" type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={handleImageChange} />
                </label>
                {imageUrl && (
                  <img src={imageUrl} alt="Condition preview" style={{ marginTop: 8, width: '100%', maxHeight: 160, objectFit: 'cover', borderRadius: 8 }} />
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn btn-primary">
                  Submit Return Request
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setActiveRental(null)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
