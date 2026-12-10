import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => (
  <div className="empty-state">
    {icon && <div style={{ marginBottom: '0.6rem', color: 'var(--slate-400)' }}>{icon}</div>}
    <div style={{ fontWeight: 600, color: 'var(--navy-900)', marginBottom: '0.25rem' }}>
      {title}
    </div>
    {description && <div style={{ fontSize: '0.88rem', marginBottom: '0.9rem' }}>{description}</div>}
    {action}
  </div>
);
