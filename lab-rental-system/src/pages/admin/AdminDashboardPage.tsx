import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Microscope,
  PackageCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { formatDisplayDate } from '../../utils/validation';

export const AdminDashboardPage: React.FC = () => {
  const { users } = useAuth();
  const { equipment, categories, rentals } = useLab();

  const totalUnits = equipment.reduce((sum, e) => sum + e.totalQuantity, 0);
  const availableUnits = equipment.reduce((sum, e) => sum + e.availableQuantity, 0);
  const borrowedRentals = rentals.filter((r) => r.status === 'BORROWED');
  const overdueRentals = rentals.filter((r) => r.status === 'OVERDUE');
  const pendingRentals = rentals.filter((r) => r.status === 'PENDING');
  const totalUsersCount = users.filter((u) => u.role === 'USER').length;

  const categoryUsage = categories.map((cat) => {
    const eqIds = new Set(equipment.filter((e) => e.categoryId === cat.id).map((e) => e.id));
    const count = rentals.filter((r) => eqIds.has(r.equipmentId)).length;
    return { name: cat.code, fullName: cat.name, count };
  });
  const maxUsage = Math.max(1, ...categoryUsage.map((c) => c.count));

  const statusBreakdown = [
    { label: 'Available', count: equipment.filter((e) => e.status === 'AVAILABLE').length, color: '#16a34a' },
    { label: 'Borrowed', count: equipment.filter((e) => e.status === 'BORROWED').length, color: '#2563eb' },
    { label: 'Maintenance', count: equipment.filter((e) => e.status === 'MAINTENANCE').length, color: '#d97706' },
    { label: 'Unavailable', count: equipment.filter((e) => e.status === 'UNAVAILABLE').length, color: '#64748b' },
  ];

  const recentRentals = rentals.slice(0, 6);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Real-time overview of laboratory inventory, rentals, and overdue alerts</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <Link to="/admin/equipment/new" className="btn btn-primary">
            + Add Equipment
          </Link>
          <Link to="/admin/rentals" className="btn btn-secondary">
            Review Requests ({pendingRentals.length})
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Equipment Units" value={totalUnits} icon={<Microscope size={22} />} />
        <StatCard label="Available Units" value={availableUnits} icon={<CheckCircle2 size={22} />} accent="#16a34a" />
        <StatCard label="Currently Borrowed" value={borrowedRentals.length} icon={<PackageCheck size={22} />} accent="#2563eb" />
        <StatCard label="Overdue Rentals" value={overdueRentals.length} icon={<AlertTriangle size={22} />} accent="#dc2626" />
        <StatCard label="Registered Users" value={totalUsersCount} icon={<Users size={22} />} />
        <StatCard label="Pending Requests" value={pendingRentals.length} icon={<Clock size={22} />} accent="#d97706" />
      </div>

      <div className="chart-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Equipment Usage by Category</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>Total rental requests</span>
          </div>
          <div className="bar-chart" role="img" aria-label="Equipment usage bar chart by category">
            {categoryUsage.map((c) => {
              const pct = Math.round((c.count / maxUsage) * 140);
              return (
                <div key={c.name} className="bar-col" title={`${c.fullName}: ${c.count} rentals`}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--navy-900)' }}>{c.count}</span>
                  <div className="bar-fill" style={{ height: `${Math.max(12, pct)}px` }} />
                  <span className="bar-label">{c.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Equipment Status Breakdown</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '0.5rem' }}>
            {statusBreakdown.map((s) => {
              const pct = equipment.length > 0 ? Math.round((s.count / equipment.length) * 100) : 0;
              return (
                <div key={s.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600, color: 'var(--slate-700)' }}>{s.label}</span>
                    <span style={{ color: 'var(--slate-500)' }}>{s.count} ({pct}%)</span>
                  </div>
                  <div style={{ height: 8, background: 'var(--slate-100)', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: s.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ClipboardList size={18} /> Recent Rental Activities
          </h2>
          <Link to="/admin/rentals" style={{ fontSize: '0.85rem', color: 'var(--blue-600)', fontWeight: 600 }}>
            View all rentals →
          </Link>
        </div>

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
              </tr>
            </thead>
            <tbody>
              {recentRentals.map((r) => {
                const u = users.find((usr) => usr.id === r.userId);
                const eq = equipment.find((e) => e.id === r.equipmentId);
                return (
                  <tr key={r.id}>
                    <td>
                      <Link to={`/admin/rentals/${r.id}`} style={{ color: 'var(--blue-600)', fontWeight: 600 }}>
                        {r.id}
                      </Link>
                    </td>
                    <td>{u?.fullName ?? r.userId}</td>
                    <td>{eq?.name ?? r.equipmentId}</td>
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
      </div>
    </div>
  );
};
