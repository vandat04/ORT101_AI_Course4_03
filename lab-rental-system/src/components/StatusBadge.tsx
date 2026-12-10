import React from 'react';

const STATUS_CLASS_MAP: Record<string, string> = {
  AVAILABLE: 'badge-success',
  ACTIVE: 'badge-success',
  APPROVED: 'badge-info',
  RETURNED: 'badge-success',
  CONFIRMED: 'badge-success',
  EXCELLENT: 'badge-success',
  GOOD: 'badge-info',
  BORROWED: 'badge-info',
  PENDING: 'badge-warning',
  PENDING_CONFIRMATION: 'badge-warning',
  MAINTENANCE: 'badge-warning',
  FAIR: 'badge-warning',
  OVERDUE: 'badge-danger',
  REJECTED: 'badge-danger',
  DAMAGED: 'badge-danger',
  INACTIVE: 'badge-neutral',
  UNAVAILABLE: 'badge-neutral',
  NONE: 'badge-neutral',
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cls = STATUS_CLASS_MAP[status] ?? 'badge-neutral';
  const label = status.replace(/_/g, ' ');
  return <span className={`badge ${cls}`}>{label}</span>;
};
