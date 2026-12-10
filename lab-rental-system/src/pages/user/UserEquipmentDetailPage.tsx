import React from 'react';
import { ArrowLeft, MapPin, PlusCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { StatusBadge } from '../../components/StatusBadge';
import { useLab } from '../../context/LabContext';

export const UserEquipmentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { equipment, categories } = useLab();

  const item = equipment.find((e) => e.id === id);
  if (!item) {
    return (
      <div className="card">
        <p>Equipment not found.</p>
        <Link to="/user/catalog" className="btn btn-secondary">Back to Catalog</Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === item.categoryId);
  const canBorrow = item.status === 'AVAILABLE' && item.availableQuantity > 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/user/catalog" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--blue-600)', marginBottom: '0.35rem' }}>
            <ArrowLeft size={15} /> Back to Equipment Catalog
          </Link>
          <h1 className="page-title">{item.name}</h1>
          <p className="page-subtitle">{category?.name} • ID: {item.id}</p>
        </div>

        {canBorrow && (
          <Link to={`/user/request/${item.id}`} className="btn btn-primary">
            <PlusCircle size={17} /> Request to Borrow
          </Link>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: 240, objectFit: 'cover', borderRadius: 10 }} />
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <StatusBadge status={item.status} />
            <StatusBadge status={item.condition} />
          </div>
          <p style={{ margin: 0, color: 'var(--slate-700)' }}>{item.description}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', fontSize: '0.9rem', paddingTop: '0.5rem', borderTop: '1px solid var(--slate-100)' }}>
            <div><strong>Available Quantity:</strong> {item.availableQuantity} / {item.totalQuantity}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={15} color="var(--blue-600)" /> <span>{item.location}</span>
            </div>
            <div><strong>Manufacturer:</strong> {item.manufacturer || '—'}</div>
            <div><strong>Model:</strong> {item.modelNumber || '—'}</div>
          </div>
          <div style={{ background: 'var(--blue-50)', padding: '0.85rem', borderRadius: 8, fontSize: '0.88rem' }}>
            <strong style={{ color: 'var(--navy-900)' }}>Rental &amp; Safety Instructions:</strong>
            <div style={{ marginTop: '0.25rem', color: 'var(--slate-700)' }}>{item.rentalInstructions}</div>
          </div>

          {!canBorrow && (
            <div style={{ padding: '0.75rem', background: 'var(--warning-bg)', color: 'var(--warning-text)', borderRadius: 8, fontSize: '0.86rem', fontWeight: 500 }}>
              This equipment is currently {item.status.toLowerCase()} ({item.availableQuantity} available) and cannot be requested right now.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
