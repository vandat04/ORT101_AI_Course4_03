import React, { useMemo } from 'react';
import { AlertTriangle, CalendarClock, Clock, Microscope, PackageCheck, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { formatDisplayDate } from '../../utils/validation';

export const UserDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { rentals, equipment } = useLab();

  const myRentals = useMemo(
    () => rentals.filter((r) => r.userId === currentUser?.id),
    [rentals, currentUser]
  );

  const borrowed = myRentals.filter((r) => r.status === 'BORROWED');
  const pending = myRentals.filter((r) => r.status === 'PENDING');
  const overdue = myRentals.filter((r) => r.status === 'OVERDUE');

  const upcomingDeadlines = useMemo(
    () =>
      myRentals
        .filter((r) => r.status === 'BORROWED' || r.status === 'OVERDUE')
        .sort((a, b) => a.expectedReturnDate.localeCompare(b.expectedReturnDate)),
    [myRentals]
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {currentUser?.fullName}</h1>
          <p className="page-subtitle">
            Student ID: {currentUser?.studentId} • {currentUser?.department || 'Laboratory Member'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <Link to="/user/catalog" className="btn btn-secondary">
            <Microscope size={16} /> Browse Catalog
          </Link>
          <Link to="/user/request" className="btn btn-primary">
            <PlusCircle size={16} /> New Rental Request
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Currently Borrowed" value={borrowed.length} icon={<PackageCheck size={22} />} accent="#2563eb" />
        <StatCard label="Pending Requests" value={pending.length} icon={<Clock size={22} />} accent="#d97706" />
        <StatCard label="Overdue Equipment" value={overdue.length} icon={<AlertTriangle size={22} />} accent="#dc2626" />
        <StatCard label="Total Rentals" value={myRentals.length} icon={<CalendarClock size={22} />} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Upcoming Return Deadlines</h2>
            <Link to="/user/returns" style={{ fontSize: '0.85rem', color: 'var(--blue-600)', fontWeight: 600 }}>
              Return Equipment →
            </Link>
          </div>
          {upcomingDeadlines.length === 0 ? (
            <p style={{ color: 'var(--slate-500)', margin: 0 }}>You have no active borrowed equipment due.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {upcomingDeadlines.map((r) => {
                const eq = equipment.find((e) => e.id === r.equipmentId);
                return (
                  <div key={r.id} style={{ padding: '0.75rem', borderRadius: 8, background: r.status === 'OVERDUE' ? 'var(--danger-bg)' : 'var(--blue-50)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{eq?.name ?? r.equipmentId}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--slate-600)' }}>
                        Due: {formatDisplayDate(r.expectedReturnDate)} • Qty: {r.quantity}
                      </div>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Borrowing Activities</h2>
            <Link to="/user/rentals" style={{ fontSize: '0.85rem', color: 'var(--blue-600)', fontWeight: 600 }}>
              My Rentals →
            </Link>
          </div>
          {myRentals.length === 0 ? (
            <p style={{ color: 'var(--slate-500)', margin: 0 }}>No rental history yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {myRentals.slice(0, 5).map((r) => {
                const eq = equipment.find((e) => e.id === r.equipmentId);
                return (
                  <Link
                    key={r.id}
                    to={`/user/rentals/${r.id}`}
                    style={{ padding: '0.65rem 0.75rem', border: '1px solid var(--slate-200)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--navy-900)' }}>{eq?.name ?? r.equipmentId}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                        {r.id} • {formatDisplayDate(r.borrowDate)} – {formatDisplayDate(r.expectedReturnDate)}
                      </div>
                    </div>
                    <StatusBadge status={r.status} />
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
