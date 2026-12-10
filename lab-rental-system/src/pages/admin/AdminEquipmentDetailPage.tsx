import React from 'react';
import { ArrowLeft, Edit } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { formatDisplayDate } from '../../utils/validation';

export const AdminEquipmentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { equipment, categories, rentals } = useLab();
  const { users } = useAuth();

  const item = equipment.find((e) => e.id === id);
  if (!item) {
    return (
      <div className="card">
        <p>Equipment not found.</p>
        <Link to="/admin/equipment" className="btn btn-secondary">Back to Equipment</Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === item.categoryId);
  const itemRentals = rentals.filter((r) => r.equipmentId === item.id);

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/admin/equipment" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--blue-600)', marginBottom: '0.35rem' }}>
            <ArrowLeft size={15} /> Back to Equipment List
          </Link>
          <h1 className="page-title">{item.name}</h1>
          <p className="page-subtitle">Equipment ID: {item.id} • {category?.name}</p>
        </div>
        <Link to={`/admin/equipment/${item.id}/edit`} className="btn btn-primary">
          <Edit size={16} /> Edit Equipment
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 10 }} />
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <StatusBadge status={item.status} />
            <StatusBadge status={item.condition} />
          </div>
          <p style={{ margin: 0, color: 'var(--slate-700)', fontSize: '0.92rem' }}>{item.description}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.88rem', paddingTop: '0.5rem', borderTop: '1px solid var(--slate-100)' }}>
            <div><strong>Available:</strong> {item.availableQuantity} / {item.totalQuantity}</div>
            <div><strong>Location:</strong> {item.location}</div>
            <div><strong>Manufacturer:</strong> {item.manufacturer || '—'}</div>
            <div><strong>Model:</strong> {item.modelNumber || '—'}</div>
          </div>
          <div style={{ background: 'var(--blue-50)', padding: '0.75rem', borderRadius: 8, fontSize: '0.85rem' }}>
            <strong>Rental Instructions:</strong> {item.rentalInstructions}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Rental History for This Equipment</h2>
        </div>
        {itemRentals.length === 0 ? (
          <p style={{ color: 'var(--slate-500)', margin: 0 }}>No rental records for this item yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Borrower</th>
                  <th>Qty</th>
                  <th>Borrow Date</th>
                  <th>Expected Return</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {itemRentals.map((r) => {
                  const u = users.find((usr) => usr.id === r.userId);
                  return (
                    <tr key={r.id}>
                      <td><Link to={`/admin/rentals/${r.id}`} style={{ color: 'var(--blue-600)', fontWeight: 600 }}>{r.id}</Link></td>
                      <td>{u?.fullName ?? r.userId}</td>
                      <td>{r.quantity}</td>
                      <td>{formatDisplayDate(r.borrowDate)}</td>
                      <td>{formatDisplayDate(r.expectedReturnDate)}</td>
                      <td><StatusBadge status={r.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
