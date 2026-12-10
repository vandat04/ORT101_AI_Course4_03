import React from 'react';
import { ArrowRight, CheckCircle2, ClipboardCheck, Microscope, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLab } from '../../context/LabContext';
import { StatusBadge } from '../../components/StatusBadge';

export const HomePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { equipment, categories } = useLab();

  const availableCount = equipment.reduce((acc, e) => acc + e.availableQuantity, 0);
  const featured = equipment.slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section
        style={{
          background: 'linear-gradient(135deg, #091a2c 0%, #0f2942 55%, #1e4976 100%)',
          color: '#fff',
          padding: '4rem 1.25rem',
        }}
      >
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
          <div>
            <span className="badge" style={{ background: 'rgba(96,165,250,0.2)', color: '#bfdbfe', marginBottom: '1rem' }}>
              University Laboratory Operations
            </span>
            <h1 style={{ fontSize: '2.35rem', lineHeight: 1.2, margin: '0 0 1rem', fontWeight: 700 }}>
              Precision Laboratory Equipment Rental &amp; Inventory Control
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '1.05rem', margin: '0 0 1.75rem', maxWidth: 560 }}>
              Browse calibrated scientific instruments, submit digital rental requests, track return deadlines, and streamline laboratory asset management.
            </p>
            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
              {currentUser ? (
                <Link
                  to={currentUser.role === 'ADMIN' ? '/admin' : '/user/catalog'}
                  className="btn btn-accent"
                >
                  Open {currentUser.role === 'ADMIN' ? 'Admin Dashboard' : 'Equipment Catalog'}
                  <ArrowRight size={17} />
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn btn-accent">
                    Sign In to Portal <ArrowRight size={17} />
                  </Link>
                  <Link
                    to="/register"
                    className="btn btn-outline"
                    style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)', background: 'transparent' }}
                  >
                    Create Student Account
                  </Link>
                </>
              )}
            </div>
          </div>

          <div
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.16)',
              borderRadius: '16px',
              padding: '1.75rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '1rem',
            }}
          >
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: '#60a5fa' }}>{equipment.length}</div>
              <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>Instrument Models</div>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: '#34d399' }}>{availableCount}</div>
              <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>Units Ready to Borrow</div>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: '#fbbf24' }}>{categories.length}</div>
              <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>Lab Categories</div>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: '#f8fafc' }}>24/7</div>
              <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>Digital Tracking</div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="container" style={{ padding: '3rem 1.25rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '3rem' }}>
          <div className="card">
            <Microscope size={26} color="var(--blue-600)" />
            <h3 style={{ margin: '0.75rem 0 0.35rem', color: 'var(--navy-900)' }}>Real-Time Catalog</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--slate-600)' }}>
              Check live unit availability, lab room locations, calibration conditions, and usage instructions.
            </p>
          </div>
          <div className="card">
            <ClipboardCheck size={26} color="var(--blue-600)" />
            <h3 style={{ margin: '0.75rem 0 0.35rem', color: 'var(--navy-900)' }}>Structured Approvals</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--slate-600)' }}>
              Every rental request is validated against stock rules and reviewed by lab administrators before handover.
            </p>
          </div>
          <div className="card">
            <ShieldCheck size={26} color="var(--blue-600)" />
            <h3 style={{ margin: '0.75rem 0 0.35rem', color: 'var(--navy-900)' }}>Return &amp; Condition Audits</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--slate-600)' }}>
              Upload return condition photos, track overdue alerts automatically, and maintain inventory accuracy.
            </p>
          </div>
        </div>

        {/* Featured Equipment */}
        <div className="page-header">
          <div>
            <h2 className="page-title">Featured Laboratory Equipment</h2>
            <p className="page-subtitle">Sample instruments currently tracked in our central repository</p>
          </div>
          <Link to={currentUser ? '/user/catalog' : '/login'} className="btn btn-secondary">
            View Full Catalog <ArrowRight size={16} />
          </Link>
        </div>

        <div className="equipment-grid">
          {featured.map((item) => (
            <div key={item.id} className="equipment-card">
              <img src={item.imageUrl} alt={item.name} />
              <div className="equipment-card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--slate-500)' }}>{item.id}</span>
                  <StatusBadge status={item.status} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--navy-900)' }}>{item.name}</h3>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--slate-600)', flex: 1 }}>
                  {item.description.slice(0, 95)}...
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid var(--slate-100)', fontSize: '0.83rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--navy-800)', fontWeight: 600 }}>
                    <CheckCircle2 size={15} color="#16a34a" />
                    {item.availableQuantity} / {item.totalQuantity} available
                  </span>
                  <span style={{ color: 'var(--slate-500)' }}>{item.location.split(',')[0]}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
