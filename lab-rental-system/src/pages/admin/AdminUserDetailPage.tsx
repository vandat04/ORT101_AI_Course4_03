import React, { useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';
import { formatDisplayDate } from '../../utils/validation';

export const AdminUserDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { users } = useAuth();
  const { rentals, equipment, updateUserByAdmin, toggleUserStatus } = useLab();
  const { showToast } = useToast();

  const user = users.find((u) => u.id === id);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName ?? '',
    studentId: user?.studentId ?? '',
    phoneNumber: user?.phoneNumber ?? '',
    department: user?.department ?? '',
  });

  if (!user) {
    return (
      <div className="card">
        <p>User not found.</p>
        <Link to="/admin/users" className="btn btn-secondary">Back to Users</Link>
      </div>
    );
  }

  const userRentals = rentals.filter((r) => r.userId === user.id);
  const currentlyBorrowed = userRentals.filter((r) => r.status === 'BORROWED' || r.status === 'OVERDUE');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserByAdmin(user.id, form);
    setEditing(false);
    showToast('User details updated.', 'success');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/admin/users" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--blue-600)', marginBottom: '0.35rem' }}>
            <ArrowLeft size={15} /> Back to Users
          </Link>
          <h1 className="page-title">{user.fullName}</h1>
          <p className="page-subtitle">{user.studentId} • {user.email}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" className="btn btn-secondary" onClick={() => setEditing((v) => !v)}>
            {editing ? 'Cancel Edit' : 'Edit User'}
          </button>
          {user.role !== 'ADMIN' && (
            <button
              type="button"
              className={`btn ${user.status === 'ACTIVE' ? 'btn-danger' : 'btn-primary'}`}
              onClick={() => {
                toggleUserStatus(user.id);
                showToast('Account status updated.', 'success');
              }}
            >
              {user.status === 'ACTIVE' ? 'Deactivate Account' : 'Activate Account'}
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>Account Information</h2>
          {editing ? (
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-control" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Student ID</label>
                <input className="form-control" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-control" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <input className="form-control" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                <Save size={15} /> Save Changes
              </button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem' }}>
              <div><strong>Status:</strong> <StatusBadge status={user.status} /></div>
              <div><strong>Phone:</strong> {user.phoneNumber}</div>
              <div><strong>Department:</strong> {user.department || '—'}</div>
              <div><strong>Registered:</strong> {formatDisplayDate(user.registrationDate)}</div>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>Currently Borrowed ({currentlyBorrowed.length})</h2>
          {currentlyBorrowed.length === 0 ? (
            <p style={{ color: 'var(--slate-500)', margin: 0 }}>No equipment currently borrowed.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {currentlyBorrowed.map((r) => {
                const eq = equipment.find((e) => e.id === r.equipmentId);
                return (
                  <div key={r.id} style={{ padding: '0.65rem', borderRadius: 8, background: 'var(--blue-50)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{eq?.name ?? r.equipmentId} (x{r.quantity})</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--slate-600)' }}>Due: {formatDisplayDate(r.expectedReturnDate)}</div>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="card-title" style={{ marginBottom: '1rem' }}>Rental History ({userRentals.length})</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Equipment</th>
                <th>Qty</th>
                <th>Borrow Date</th>
                <th>Expected Return</th>
                <th>Actual Return</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {userRentals.map((r) => {
                const eq = equipment.find((e) => e.id === r.equipmentId);
                return (
                  <tr key={r.id}>
                    <td><Link to={`/admin/rentals/${r.id}`} style={{ color: 'var(--blue-600)', fontWeight: 600 }}>{r.id}</Link></td>
                    <td>{eq?.name ?? r.equipmentId}</td>
                    <td>{r.quantity}</td>
                    <td>{formatDisplayDate(r.borrowDate)}</td>
                    <td>{formatDisplayDate(r.expectedReturnDate)}</td>
                    <td>{formatDisplayDate(r.actualReturnDate)}</td>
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
