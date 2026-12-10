import React, { useState } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';
import { getTodayIso, validateRentalRequest } from '../../utils/validation';

export const UserRentalRequestPage: React.FC = () => {
  const { equipmentId: paramEqId } = useParams<{ equipmentId?: string }>();
  const { equipment, submitRentalRequest } = useLab();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const availableEquipment = equipment.filter(
    (e) => e.status === 'AVAILABLE' && e.availableQuantity > 0
  );

  const [equipmentId, setEquipmentId] = useState(
    paramEqId || availableEquipment[0]?.id || ''
  );
  const [quantity, setQuantity] = useState(1);
  const [borrowDate, setBorrowDate] = useState(getTodayIso());
  const [expectedReturnDate, setExpectedReturnDate] = useState('');
  const [purpose, setPurpose] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedEquipment = equipment.find((e) => e.id === equipmentId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateRentalRequest({
      equipment: selectedEquipment,
      quantity,
      borrowDate,
      expectedReturnDate,
    });
    if (!purpose.trim()) {
      check.errors.purpose = 'Please describe the experiment or purpose.';
      check.valid = false;
    }

    setErrors(check.errors);
    if (!check.valid) return;

    try {
      const created = submitRentalRequest({
        equipmentId,
        quantity,
        borrowDate,
        expectedReturnDate,
        purpose,
      });
      showToast(`Rental request ${created.id} submitted for admin approval!`, 'success');
      navigate('/user/rentals');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to submit request.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/user/catalog" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--blue-600)', marginBottom: '0.35rem' }}>
            <ArrowLeft size={15} /> Back to Catalog
          </Link>
          <h1 className="page-title">Submit Rental Request</h1>
          <p className="page-subtitle">All requests are reviewed by the laboratory administrator before handover</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 680 }}>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="req-eq">Laboratory Equipment</label>
            <select
              id="req-eq"
              className="form-control"
              value={equipmentId}
              onChange={(e) => setEquipmentId(e.target.value)}
            >
              <option value="">-- Select Equipment --</option>
              {equipment.map((eq) => (
                <option
                  key={eq.id}
                  value={eq.id}
                  disabled={eq.status !== 'AVAILABLE' || eq.availableQuantity <= 0}
                >
                  {eq.name} ({eq.availableQuantity} available — {eq.status})
                </option>
              ))}
            </select>
            {errors.equipmentId && <span className="form-error">{errors.equipmentId}</span>}
          </div>

          {selectedEquipment && (
            <div style={{ padding: '0.75rem', background: 'var(--blue-50)', borderRadius: 8, marginBottom: '1rem', fontSize: '0.86rem' }}>
              <strong>Location:</strong> {selectedEquipment.location} • <strong>Available:</strong> {selectedEquipment.availableQuantity} unit(s)
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="req-qty">Quantity</label>
              <input
                id="req-qty"
                type="number"
                min={1}
                max={selectedEquipment?.availableQuantity || 1}
                className="form-control"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
              {errors.quantity && <span className="form-error">{errors.quantity}</span>}
            </div>

            <div className="form-group" />

            <div className="form-group">
              <label className="form-label" htmlFor="req-borrow">Expected Borrowing Date</label>
              <input
                id="req-borrow"
                type="date"
                className="form-control"
                value={borrowDate}
                min={getTodayIso()}
                onChange={(e) => setBorrowDate(e.target.value)}
              />
              {errors.borrowDate && <span className="form-error">{errors.borrowDate}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="req-return">Expected Return Date</label>
              <input
                id="req-return"
                type="date"
                className="form-control"
                value={expectedReturnDate}
                min={borrowDate || getTodayIso()}
                onChange={(e) => setExpectedReturnDate(e.target.value)}
              />
              {errors.expectedReturnDate && <span className="form-error">{errors.expectedReturnDate}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="req-purpose">Experiment / Course Purpose</label>
            <textarea
              id="req-purpose"
              rows={3}
              className="form-control"
              placeholder="e.g. BIO301 cellular morphology lab..."
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
            />
            {errors.purpose && <span className="form-error">{errors.purpose}</span>}
          </div>

          <button type="submit" className="btn btn-primary">
            <Send size={16} /> Submit Rental Request
          </button>
        </form>
      </div>
    </div>
  );
};
