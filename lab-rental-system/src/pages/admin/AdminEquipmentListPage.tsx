import React, { useMemo, useState } from 'react';
import { Edit, Eye, LayoutGrid, List, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConfirmModal } from '../../components/ConfirmModal';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';

const PAGE_SIZE = 6;

export const AdminEquipmentListPage: React.FC = () => {
  const { equipment, categories, deleteEquipment } = useLab();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [page, setPage] = useState(1);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return equipment.filter((item) => {
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      const matchCat = categoryFilter === 'ALL' || item.categoryId === categoryFilter;
      const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchSearch && matchCat && matchStatus;
    });
  }, [equipment, search, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const getCategoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name ?? 'Uncategorized';

  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    try {
      deleteEquipment(deleteTargetId);
      showToast('Equipment deleted successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete equipment.', 'error');
    } finally {
      setDeleteTargetId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Equipment Management</h1>
          <p className="page-subtitle">Manage laboratory instruments, stock quantities, and operational status</p>
        </div>
        <Link to="/admin/equipment/new" className="btn btn-primary">
          <Plus size={17} /> Add Equipment
        </Link>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-group">
            <div className="search-box">
              <Search size={16} />
              <input
                className="form-control"
                placeholder="Search by name, ID, location..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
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
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by status"
            >
              <option value="ALL">All Statuses</option>
              <option value="AVAILABLE">Available</option>
              <option value="BORROWED">Borrowed</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="UNAVAILABLE">Unavailable</option>
            </select>
          </div>

          <div className="toolbar-group">
            <button
              type="button"
              className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setViewMode('table')}
              aria-label="Table view"
            >
              <List size={15} /> Table
            </button>
            <button
              type="button"
              className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
            >
              <LayoutGrid size={15} /> Grid
            </button>
          </div>
        </div>

        {paged.length === 0 ? (
          <EmptyState
            title="No equipment found"
            description="Try adjusting your search or filter criteria."
          />
        ) : viewMode === 'table' ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Equipment</th>
                  <th>Category</th>
                  <th>Availability</th>
                  <th>Location</th>
                  <th>Condition</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.id}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          style={{ width: 44, height: 34, objectFit: 'cover', borderRadius: 6 }}
                        />
                        <span style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{item.name}</span>
                      </div>
                    </td>
                    <td>{getCategoryName(item.categoryId)}</td>
                    <td>{item.availableQuantity} / {item.totalQuantity}</td>
                    <td>{item.location}</td>
                    <td><StatusBadge status={item.condition} /></td>
                    <td><StatusBadge status={item.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <Link to={`/admin/equipment/${item.id}`} className="btn btn-outline btn-sm" aria-label={`View ${item.name}`}>
                          <Eye size={14} />
                        </Link>
                        <Link to={`/admin/equipment/${item.id}/edit`} className="btn btn-secondary btn-sm" aria-label={`Edit ${item.name}`}>
                          <Edit size={14} />
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteTargetId(item.id)}
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="equipment-grid">
            {paged.map((item) => (
              <div key={item.id} className="equipment-card">
                <img src={item.imageUrl} alt={item.name} />
                <div className="equipment-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--slate-500)' }}>{item.id}</span>
                    <StatusBadge status={item.status} />
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--navy-900)' }}>{item.name}</h3>
                  <div style={{ fontSize: '0.84rem', color: 'var(--slate-600)' }}>
                    {getCategoryName(item.categoryId)} • {item.availableQuantity}/{item.totalQuantity} avail
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: 'auto', paddingTop: '0.5rem' }}>
                    <Link to={`/admin/equipment/${item.id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>View</Link>
                    <Link to={`/admin/equipment/${item.id}/edit`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>Edit</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <span style={{ fontSize: '0.85rem', color: 'var(--slate-600)' }}>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Delete Equipment"
        message="Are you sure you want to permanently remove this equipment from the catalog? This action cannot be undone."
        confirmLabel="Delete"
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
