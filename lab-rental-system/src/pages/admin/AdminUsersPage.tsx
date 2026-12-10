import React, { useMemo, useState } from 'react';
import { AlertTriangle, Eye, Search, UserCheck, UserX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';
import { formatDisplayDate } from '../../utils/validation';

export const AdminUsersPage: React.FC = () => {
  const { users } = useAuth();
  const { rentals, toggleUserStatus } = useLab();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE' | 'OVERDUE'>('ALL');

  const userList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchSearch =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.studentId.toLowerCase().includes(q);

      const hasOverdue = rentals.some((r) => r.userId === u.id && r.status === 'OVERDUE');
      const matchStatus =
        statusFilter === 'ALL'
          ? true
          : statusFilter === 'OVERDUE'
            ? hasOverdue
            : u.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [users, rentals, search, statusFilter]);

  const handleToggle = (id: string) => {
    try {
      toggleUserStatus(id);
      showToast('User account status updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update status.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Manage registered students, account status, and overdue tracking</p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-group">
            <div className="search-box">
              <Search size={16} />
              <input
                className="form-control"
                placeholder="Search by name, email, or Student ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              aria-label="Filter users"
            >
              <option value="ALL">All Users</option>
              <option value="ACTIVE">Active Accounts</option>
              <option value="INACTIVE">Inactive Accounts</option>
              <option value="OVERDUE">Users with Overdue Items</option>
            </select>
          </div>
        </div>

        {userList.length === 0 ? (
          <EmptyState title="No users found" description="Try adjusting your search query." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Full Name</th>
                  <th>Student ID</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Borrowed / Overdue</th>
                  <th>Registered</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {userList.map((u) => {
                  const borrowedCount = rentals.filter((r) => r.userId === u.id && (r.status === 'BORROWED' || r.status === 'OVERDUE')).length;
                  const overdueCount = rentals.filter((r) => r.userId === u.id && r.status === 'OVERDUE').length;
                  return (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600 }}>{u.id}</td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{u.fullName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>{u.role}</div>
                      </td>
                      <td>{u.studentId}</td>
                      <td>{u.email}</td>
                      <td>{u.phoneNumber}</td>
                      <td>
                        <span>{borrowedCount} active</span>
                        {overdueCount > 0 && (
                          <span className="badge badge-danger" style={{ marginLeft: 6 }}>
                            <AlertTriangle size={12} /> {overdueCount} overdue
                          </span>
                        )}
                      </td>
                      <td>{formatDisplayDate(u.registrationDate)}</td>
                      <td><StatusBadge status={u.status} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <Link to={`/admin/users/${u.id}`} className="btn btn-outline btn-sm" aria-label={`View ${u.fullName}`}>
                            <Eye size={14} /> Details
                          </Link>
                          {u.role !== 'ADMIN' && (
                            <button
                              type="button"
                              className={`btn btn-sm ${u.status === 'ACTIVE' ? 'btn-danger' : 'btn-secondary'}`}
                              onClick={() => handleToggle(u.id)}
                              title={u.status === 'ACTIVE' ? 'Deactivate user' : 'Activate user'}
                            >
                              {u.status === 'ACTIVE' ? <UserX size={14} /> : <UserCheck size={14} />}
                            </button>
                          )}
                        </div>
                      </td>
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
