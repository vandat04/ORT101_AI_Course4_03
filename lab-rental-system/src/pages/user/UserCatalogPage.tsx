import React, { useMemo, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { useLab } from '../../context/LabContext';

export const UserCatalogPage: React.FC = () => {
  const { equipment, categories } = useLab();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [availabilityFilter, setAvailabilityFilter] = useState<'ALL' | 'AVAILABLE'>('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'availability'>('name');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = equipment.filter((item) => {
      const matchSearch = !q || item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
      const matchCat = categoryFilter === 'ALL' || item.categoryId === categoryFilter;
      const matchAvail =
        availabilityFilter === 'ALL' ||
        (item.status === 'AVAILABLE' && item.availableQuantity > 0);
      return matchSearch && matchCat && matchAvail;
    });

    return [...list].sort((a, b) =>
      sortBy === 'name'
        ? a.name.localeCompare(b.name)
        : b.availableQuantity - a.availableQuantity
    );
  }, [equipment, search, categoryFilter, availabilityFilter, sortBy]);

  const getCategoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? 'General';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Equipment Catalog</h1>
          <p className="page-subtitle">Browse calibrated laboratory instruments available for student and research borrowing</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <div className="toolbar-group">
            <div className="search-box">
              <Search size={16} />
              <input
                className="form-control"
                placeholder="Search equipment by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value as 'ALL' | 'AVAILABLE')}
              aria-label="Filter by availability"
            >
              <option value="ALL">All Items</option>
              <option value="AVAILABLE">Available Now</option>
            </select>
          </div>

          <select
            className="form-control"
            style={{ width: 'auto' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'availability')}
            aria-label="Sort equipment"
          >
            <option value="name">Sort by Name</option>
            <option value="availability">Sort by Availability</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState title="No matching equipment" description="Try adjusting your search or filter selections." />
        </div>
      ) : (
        <div className="equipment-grid">
          {filtered.map((item) => {
            const canBorrow = item.status === 'AVAILABLE' && item.availableQuantity > 0;
            return (
              <div key={item.id} className="equipment-card">
                <img src={item.imageUrl} alt={item.name} />
                <div className="equipment-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--blue-600)' }}>
                      {getCategoryName(item.categoryId)}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.02rem', color: 'var(--navy-900)' }}>{item.name}</h3>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--slate-600)', flex: 1 }}>
                    {item.description.slice(0, 92)}...
                  </p>
                  <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={14} /> {item.location}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.55rem', borderTop: '1px solid var(--slate-100)' }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                      {item.availableQuantity} / {item.totalQuantity} avail
                    </span>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <Link to={`/user/catalog/${item.id}`} className="btn btn-outline btn-sm">
                        Details
                      </Link>
                      {canBorrow && (
                        <Link to={`/user/request/${item.id}`} className="btn btn-primary btn-sm">
                          Borrow
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
