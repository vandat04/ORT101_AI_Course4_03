import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  createBorrow,
  createEquipment,
  deleteEquipment,
  fetchBorrows,
  fetchEquipment,
  fetchMe,
  getToken,
  login,
  register,
  repairEquipment,
  retireEquipment,
  returnBorrow,
  setToken,
} from './api';
import { InventoryStatsBar } from './components/InventoryStatsBar';
import { BorrowRecord, Equipment, User } from './types';
import './App.css';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'ADMIN'>('STUDENT');
  const [authError, setAuthError] = useState('');

  const [items, setItems] = useState<Equipment[]>([]);
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [code, setCode] = useState('');
  const [eqName, setEqName] = useState('');
  const [category, setCategory] = useState('Electricity');
  const [totalQty, setTotalQty] = useState('5');
  const [imageUrl, setImageUrl] = useState('');

  const [borrowQtyMap, setBorrowQtyMap] = useState<Record<number, string>>({});
  const [returningId, setReturningId] = useState<number | null>(null);
  const [returnGood, setReturnGood] = useState('1');
  const [returnDamaged, setReturnDamaged] = useState('0');
  const [damageNote, setDamageNote] = useState('');
  const [returnImageUrl, setReturnImageUrl] = useState('');

  useEffect(() => {
    if (!getToken()) {
      setAuthReady(true);
      return;
    }
    fetchMe()
      .then((res) => setUser(res.user))
      .catch(() => setToken(null))
      .finally(() => setAuthReady(true));
  }, []);

  async function refreshAll() {
    const [eq, br] = await Promise.all([fetchEquipment(), fetchBorrows()]);
    setItems(eq);
    setBorrows(br);
  }

  useEffect(() => {
    if (!user) return;
    refreshAll().catch((err: Error) => setError(err.message));
  }, [user]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.code.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      return true;
    });
  }, [items, searchQuery, categoryFilter]);

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    setAuthError('');
    try {
      const res =
        authMode === 'register'
          ? await register({ email, name, password, role })
          : await login({ email, password });
      setToken(res.token);
      setUser(res.user);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    }
  }

  async function handleAddEquipment(e: FormEvent) {
    e.preventDefault();
    setError('');
    const qty = Number(totalQty);
    if (!code.trim() || !eqName.trim()) {
      setError('Code and name are required');
      return;
    }
    if (!Number.isInteger(qty) || qty < 1) {
      setError('Total quantity must be >= 1');
      return;
    }
    try {
      await createEquipment({
        code: code.trim(),
        name: eqName.trim(),
        category,
        totalQty: qty,
        imageUrl: imageUrl.trim() || undefined,
      });
      setCode('');
      setEqName('');
      setTotalQty('5');
      setImageUrl('');
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add equipment');
    }
  }

  async function handleBorrow(equipmentId: number) {
    setError('');
    const qty = Number(borrowQtyMap[equipmentId] ?? '1');
    try {
      await createBorrow({ equipmentId, quantity: qty });
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to borrow');
    }
  }

  async function handleReturnSubmit(borrowId: number) {
    setError('');
    try {
      await returnBorrow(borrowId, {
        returnGoodQty: Number(returnGood),
        returnDamagedQty: Number(returnDamaged),
        damageNote: damageNote.trim() || undefined,
        returnImageUrl: returnImageUrl.trim() || undefined,
      });
      setReturningId(null);
      setDamageNote('');
      setReturnImageUrl('');
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to return');
    }
  }

  async function handleDelete(id: number) {
    setError('');
    try {
      await deleteEquipment(id);
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
    }
  }

  async function handleRepair(id: number) {
    setError('');
    try {
      await repairEquipment(id, 1);
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to repair');
    }
  }

  async function handleRetire(id: number) {
    setError('');
    try {
      await retireEquipment(id, 1);
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to retire');
    }
  }

  if (!authReady) return <div className="app">Loading...</div>;

  if (!user) {
    return (
      <div className="app auth-container">
        <div className="auth-card">
          <h1>PhysLab Gear</h1>
          <p className="subtitle">
            {authMode === 'login'
              ? 'Sign in to borrow or manage lab equipment'
              : 'Create a student or lab manager account'}
          </p>
          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === 'register' && (
              <>
                <input
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <select
                  value={role}
                  onChange={(e) =>
                    setRole(e.target.value as 'STUDENT' | 'ADMIN')
                  }
                  aria-label="Role"
                >
                  <option value="STUDENT">Student</option>
                  <option value="ADMIN">Lab Manager (Admin)</option>
                </select>
              </>
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password (min 8 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {authError && (
              <p className="error-message" role="alert">
                {authError}
              </p>
            )}
            <button type="submit">
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setAuthMode(authMode === 'login' ? 'register' : 'login');
              setAuthError('');
            }}
          >
            {authMode === 'login'
              ? 'Need an account? Register'
              : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header header-row">
        <div>
          <h1>PhysLab Gear</h1>
          <p>
            Signed in as {user.name} ({user.role})
          </p>
        </div>
        <button
          type="button"
          className="logout-btn"
          onClick={() => {
            setToken(null);
            setUser(null);
          }}
        >
          Log out
        </button>
      </header>

      <InventoryStatsBar items={items} />

      {user.role === 'ADMIN' && (
        <form className="item-form" onSubmit={handleAddEquipment} noValidate>
          <input
            type="text"
            placeholder="Code (e.g. PHY-DMM-01)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-label="Equipment code"
          />
          <input
            type="text"
            placeholder="Equipment name"
            value={eqName}
            onChange={(e) => setEqName(e.target.value)}
            aria-label="Equipment name"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Category"
          >
            <option value="Electricity">Electricity</option>
            <option value="Optics">Optics</option>
            <option value="Mechanics">Mechanics</option>
            <option value="Thermodynamics">Thermodynamics</option>
          </select>
          <input
            type="number"
            min={1}
            value={totalQty}
            onChange={(e) => setTotalQty(e.target.value)}
            aria-label="Total quantity"
          />
          <input
            type="text"
            placeholder="Image URL (optional)"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            aria-label="Image URL"
          />
          <button type="submit">Add Equipment</button>
        </form>
      )}

      <div className="filter-bar">
        <input
          type="search"
          placeholder="Search by name or code..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search equipment"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          <option value="Electricity">Electricity</option>
          <option value="Optics">Optics</option>
          <option value="Mechanics">Mechanics</option>
          <option value="Thermodynamics">Thermodynamics</option>
        </select>
      </div>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      <main className="grid">
        {filteredItems.map((item) => (
          <article key={item.id} className="card">
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.name} className="card-image" />
            ) : (
              <div className="card-image placeholder">No photo</div>
            )}
            <div className="card-top">
              <span className="badge">{item.code}</span>
              <span className="category">{item.category}</span>
            </div>
            <h3>{item.name}</h3>
            <div className="qty-row">
              <span>Total: {item.totalQty}</span>
              <span>Available: {item.availableQty}</span>
              <span>Borrowed: {item.borrowedQty}</span>
              <span>Damaged: {item.damagedQty}</span>
            </div>
            <div className="actions">
              <input
                type="number"
                min={1}
                max={Math.max(1, item.availableQty)}
                value={borrowQtyMap[item.id] ?? '1'}
                onChange={(e) =>
                  setBorrowQtyMap((prev) => ({
                    ...prev,
                    [item.id]: e.target.value,
                  }))
                }
                className="qty-input"
                aria-label={`Borrow quantity for ${item.name}`}
              />
              <button
                type="button"
                disabled={item.availableQty < 1}
                onClick={() => handleBorrow(item.id)}
              >
                Borrow
              </button>
              {user.role === 'ADMIN' && item.damagedQty > 0 && (
                <>
                  <button type="button" onClick={() => handleRepair(item.id)}>
                    Repair 1
                  </button>
                  <button type="button" onClick={() => handleRetire(item.id)}>
                    Retire 1
                  </button>
                </>
              )}
              {user.role === 'ADMIN' && (
                <button
                  type="button"
                  className="delete-btn"
                  onClick={() => handleDelete(item.id)}
                >
                  Delete
                </button>
              )}
            </div>
          </article>
        ))}
      </main>

      <section className="borrows-section">
        <h2>Borrow & Return History</h2>
        {borrows.length === 0 ? (
          <p className="empty-state">No borrow records yet.</p>
        ) : (
          <div className="borrow-list">
            {borrows.map((b) => (
              <div key={b.id} className="borrow-row">
                <div>
                  <strong>
                    {b.equipment.code} – {b.equipment.name}
                  </strong>{' '}
                  × {b.quantity} ({b.status})
                  {b.status === 'RETURNED' && (
                    <span className="return-summary">
                      {' '}
                      — Good: {b.returnGoodQty}, Damaged: {b.returnDamagedQty}
                      {b.damageNote ? ` (${b.damageNote})` : ''}
                    </span>
                  )}
                </div>
                {b.status === 'BORROWED' && (
                  <div className="return-controls">
                    {returningId === b.id ? (
                      <div className="return-form">
                        <input
                          type="number"
                          min={0}
                          max={b.quantity}
                          value={returnGood}
                          onChange={(e) => setReturnGood(e.target.value)}
                          aria-label="Good quantity"
                        />
                        <input
                          type="number"
                          min={0}
                          max={b.quantity}
                          value={returnDamaged}
                          onChange={(e) => setReturnDamaged(e.target.value)}
                          aria-label="Damaged quantity"
                        />
                        <input
                          type="text"
                          placeholder="Damage note (optional)"
                          value={damageNote}
                          onChange={(e) => setDamageNote(e.target.value)}
                        />
                        <input
                          type="text"
                          placeholder="Return/damage image URL (optional)"
                          value={returnImageUrl}
                          onChange={(e) => setReturnImageUrl(e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={() => handleReturnSubmit(b.id)}
                        >
                          Confirm Return
                        </button>
                        <button
                          type="button"
                          onClick={() => setReturningId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setReturningId(b.id);
                          setReturnGood(String(b.quantity));
                          setReturnDamaged('0');
                        }}
                      >
                        Return
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
