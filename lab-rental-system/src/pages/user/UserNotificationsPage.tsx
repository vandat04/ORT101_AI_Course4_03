import React, { useMemo } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { formatDisplayDate } from '../../utils/validation';

export const UserNotificationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useLab();

  const myNotifs = useMemo(
    () =>
      notifications.filter(
        (n) => n.recipientUserId === currentUser?.id || n.recipientRole === 'ALL'
      ),
    [notifications, currentUser]
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Rental approvals, return confirmations, and deadline reminders</p>
        </div>
        {currentUser && myNotifs.some((n) => !n.isRead) && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => markAllNotificationsRead(currentUser)}
          >
            <CheckCheck size={16} /> Mark All Read
          </button>
        )}
      </div>

      <div className="card">
        {myNotifs.length === 0 ? (
          <EmptyState icon={<Bell size={34} />} title="You're all caught up!" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {myNotifs.map((n) => (
              <div
                key={n.id}
                style={{
                  padding: '1rem',
                  borderRadius: 10,
                  border: '1px solid var(--slate-200)',
                  background: n.isRead ? 'var(--white)' : 'var(--blue-50)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '1rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{n.title}</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--slate-700)', margin: '0.25rem 0' }}>{n.message}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>{formatDisplayDate(n.createdAt)}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  {n.relatedRentalId && (
                    <Link to={`/user/rentals/${n.relatedRentalId}`} className="btn btn-outline btn-sm">
                      View Rental
                    </Link>
                  )}
                  {!n.isRead && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => markNotificationRead(n.id)}>
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
