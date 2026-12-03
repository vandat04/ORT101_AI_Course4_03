import { Equipment } from '../types';

interface InventoryStatsBarProps {
  items: Equipment[];
}

export function InventoryStatsBar({ items }: InventoryStatsBarProps) {
  const total = items.reduce((acc, i) => acc + i.totalQty, 0);
  const available = items.reduce((acc, i) => acc + i.availableQty, 0);
  const borrowed = items.reduce((acc, i) => acc + i.borrowedQty, 0);
  const damaged = items.reduce((acc, i) => acc + i.damagedQty, 0);

  return (
    <section className="stats-bar" aria-label="Lab inventory summary">
      <div className="stat-pill">
        <span className="stat-label">Total Units</span>
        <strong>{total}</strong>
      </div>
      <div className="stat-pill stat-pill-accent">
        <span className="stat-label">Available</span>
        <strong>{available}</strong>
      </div>
      <div className="stat-pill">
        <span className="stat-label">Borrowed</span>
        <strong>{borrowed}</strong>
      </div>
      <div className="stat-pill stat-pill-warn">
        <span className="stat-label">Damaged</span>
        <strong>{damaged}</strong>
      </div>
    </section>
  );
}
