import React, { useState } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';

export const AdminCategoriesPage: React.FC = () => {
  const { categories, equipment, addCategory, updateCategory, deleteCategory } = useLab();
  const { showToast } = useToast();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCode('');
    setDescription('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      showToast('Category name and code are required.', 'error');
      return;
    }
    if (editingId) {
      updateCategory(editingId, { name, code: code.toUpperCase(), description });
      showToast('Category updated.', 'success');
    } else {
      addCategory({ name, code, description });
      showToast('Category added.', 'success');
    }
    resetForm();
  };

  const startEdit = (id: string) => {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return;
    setEditingId(cat.id);
    setName(cat.name);
    setCode(cat.code);
    setDescription(cat.description);
  };

  const handleDelete = () => {
    if (!deleteId) return;
    try {
      deleteCategory(deleteId);
      showToast('Category deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cannot delete category.', 'error');
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Category Management</h1>
          <p className="page-subtitle">Organize laboratory equipment into scientific disciplines</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>
            {editingId ? 'Edit Category' : 'Add Category'}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="cat-name">Category Name</label>
              <input id="cat-name" className="form-control" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Thermal & Cryogenic" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="cat-code">Short Code</label>
              <input id="cat-code" className="form-control" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. THM" maxLength={6} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="cat-desc">Description</label>
              <textarea id="cat-desc" rows={3} className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary">
                <Plus size={16} /> {editingId ? 'Update Category' : 'Create Category'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>All Categories ({categories.length})</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Equipment Count</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => {
                  const count = equipment.filter((e) => e.categoryId === c.id).length;
                  return (
                    <tr key={c.id}>
                      <td><span className="badge badge-info">{c.code}</span></td>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td style={{ color: 'var(--slate-600)' }}>{c.description}</td>
                      <td>{count}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEdit(c.id)} aria-label={`Edit ${c.name}`}>
                            <Edit size={14} />
                          </button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteId(c.id)} aria-label={`Delete ${c.name}`}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete Category"
        message="Are you sure you want to delete this category?"
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};
