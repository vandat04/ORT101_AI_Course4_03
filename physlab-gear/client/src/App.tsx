import { FormEvent, useEffect, useState } from 'react';
import {
  createEquipment,
  deleteEquipment,
  fetchEquipment,
  updateEquipment,
} from './api';
import { Equipment } from './types';
import './App.css';

export function App() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Electricity');
  const [totalQty, setTotalQty] = useState('5');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editTotalQty, setEditTotalQty] = useState('');

  useEffect(() => {
    fetchEquipment()
      .then(setItems)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setError('');
    const qty = Number(totalQty);
    if (!code.trim() || !name.trim()) {
      setError('Code and name are required');
      return;
    }
    if (!Number.isInteger(qty) || qty < 1) {
      setError('Total quantity must be an integer >= 1');
      return;
    }

    try {
      const created = await createEquipment({
        code: code.trim(),
        name: name.trim(),
        category,
        totalQty: qty,
        imageUrl: imageUrl.trim() || undefined,
      });
      setItems((prev) => [...prev, created]);
      setCode('');
      setName('');
      setTotalQty('5');
      setImageUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add equipment');
    }
  }

  async function handleSaveEdit(id: number) {
    const qty = Number(editTotalQty);
    if (!editName.trim() || !Number.isInteger(qty) || qty < 0) {
      setError('Valid name and quantity are required');
      return;
    }
    try {
      const updated = await updateEquipment(id, {
        name: editName.trim(),
        totalQty: qty,
      });
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
      setEditingId(null);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update equipment');
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteEquipment(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete equipment');
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>PhysLab Gear</h1>
        <p>Physics Lab Equipment Rental & Inventory Management</p>
      </header>

      <form className="item-form" onSubmit={handleAdd} noValidate>
        <input
          type="text"
          placeholder="Code (e.g. PHY-DMM-01)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          aria-label="Equipment code"
        />
        <input
          type="text"
          placeholder="Equipment name (e.g. Digital Multimeter)"
          value={name}
          onChange={(e) => setName(e.target.value)}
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
          placeholder="Image URL (optional, e.g. /images/multimeter.jpg)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          aria-label="Image URL"
        />
        <button type="submit">Add Equipment</button>
      </form>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading equipment...</p>
      ) : (
        <main className="grid">
          {items.map((item) => (
            <article key={item.id} className="card">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="card-image"
                />
              ) : (
                <div className="card-image placeholder">No photo</div>
              )}

              {editingId === item.id ? (
                <div className="edit-box">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    aria-label="Edit name"
                  />
                  <input
                    type="number"
                    value={editTotalQty}
                    onChange={(e) => setEditTotalQty(e.target.value)}
                    aria-label="Edit total quantity"
                  />
                  <div className="actions">
                    <button type="button" onClick={() => handleSaveEdit(item.id)}>
                      Save
                    </button>
                    <button type="button" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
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
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditName(item.name);
                        setEditTotalQty(String(item.totalQty));
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </article>
          ))}
        </main>
      )}
    </div>
  );
}

export default App;
