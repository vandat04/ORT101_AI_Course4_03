import React, { useState } from 'react';
import { ArrowLeft, Save, Upload } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLab } from '../../context/LabContext';
import { useToast } from '../../context/ToastContext';
import type { EquipmentCondition, EquipmentStatus } from '../../types';
import { validateImageFile } from '../../utils/validation';

export const AdminEquipmentFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { equipment, categories, addEquipment, updateEquipment } = useLab();
  const { showToast } = useToast();

  const existing = isEdit ? equipment.find((e) => e.id === id) : undefined;

  const [form, setForm] = useState({
    name: existing?.name ?? '',
    description: existing?.description ?? '',
    categoryId: existing?.categoryId ?? categories[0]?.id ?? '',
    imageUrl: existing?.imageUrl ?? '',
    totalQuantity: existing?.totalQuantity ?? 1,
    availableQuantity: existing?.availableQuantity ?? 1,
    location: existing?.location ?? '',
    condition: (existing?.condition ?? 'EXCELLENT') as EquipmentCondition,
    status: (existing?.status ?? 'AVAILABLE') as EquipmentStatus,
    rentalInstructions: existing?.rentalInstructions ?? '',
    modelNumber: existing?.modelNumber ?? '',
    manufacturer: existing?.manufacturer ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (isEdit && !existing) {
    return (
      <div className="card">
        <p>Equipment not found.</p>
        <Link to="/admin/equipment" className="btn btn-secondary">Back to Equipment</Link>
      </div>
    );
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      showToast(err, 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = 'Equipment name is required.';
    if (!form.description.trim()) next.description = 'Description is required.';
    if (!form.categoryId) next.categoryId = 'Category is required.';
    if (!form.location.trim()) next.location = 'Laboratory location is required.';
    if (form.totalQuantity < 1) next.totalQuantity = 'Total quantity must be at least 1.';
    if (form.availableQuantity < 0 || form.availableQuantity > form.totalQuantity) {
      next.availableQuantity = 'Available quantity must be between 0 and total quantity.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const fallbackImg =
      form.imageUrl.trim() ||
      `data:image/svg+xml;utf8,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300"><rect width="480" height="300" fill="#0f2942"/><text x="240" y="155" font-family="Arial" font-size="18" fill="#ffffff" text-anchor="middle">${form.name}</text></svg>`
      )}`;

    if (isEdit && existing) {
      updateEquipment(existing.id, { ...form, imageUrl: fallbackImg });
      showToast('Equipment updated successfully.', 'success');
    } else {
      addEquipment({ ...form, imageUrl: fallbackImg });
      showToast('New equipment added to catalog.', 'success');
    }
    navigate('/admin/equipment');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/admin/equipment" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--blue-600)', marginBottom: '0.35rem' }}>
            <ArrowLeft size={15} /> Back to Equipment List
          </Link>
          <h1 className="page-title">{isEdit ? `Edit ${existing?.name}` : 'Add New Equipment'}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card">
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="eq-name">Equipment Name</label>
            <input
              id="eq-name"
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="eq-cat">Category</label>
            <select
              id="eq-cat"
              className="form-control"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.categoryId && <span className="form-error">{errors.categoryId}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="eq-manufacturer">Manufacturer</label>
            <input
              id="eq-manufacturer"
              className="form-control"
              value={form.manufacturer}
              onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="eq-model">Model Number</label>
            <input
              id="eq-model"
              className="form-control"
              value={form.modelNumber}
              onChange={(e) => setForm({ ...form, modelNumber: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="eq-total">Total Quantity</label>
            <input
              id="eq-total"
              type="number"
              min={1}
              className="form-control"
              value={form.totalQuantity}
              onChange={(e) => setForm({ ...form, totalQuantity: Number(e.target.value) })}
            />
            {errors.totalQuantity && <span className="form-error">{errors.totalQuantity}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="eq-avail">Available Quantity</label>
            <input
              id="eq-avail"
              type="number"
              min={0}
              className="form-control"
              value={form.availableQuantity}
              onChange={(e) => setForm({ ...form, availableQuantity: Number(e.target.value) })}
            />
            {errors.availableQuantity && <span className="form-error">{errors.availableQuantity}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="eq-loc">Laboratory Location</label>
            <input
              id="eq-loc"
              className="form-control"
              placeholder="e.g. Lab A-204, Bench 2"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            {errors.location && <span className="form-error">{errors.location}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="eq-cond">Condition</label>
            <select
              id="eq-cond"
              className="form-control"
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value as EquipmentCondition })}
            >
              <option value="EXCELLENT">Excellent</option>
              <option value="GOOD">Good</option>
              <option value="FAIR">Fair</option>
              <option value="DAMAGED">Damaged</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="eq-status">Status</label>
            <select
              id="eq-status"
              className="form-control"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as EquipmentStatus })}
            >
              <option value="AVAILABLE">Available</option>
              <option value="BORROWED">Borrowed</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="UNAVAILABLE">Unavailable</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="eq-upload">Upload Equipment Image</label>
            <label className="btn btn-outline" style={{ cursor: 'pointer', width: 'fit-content' }}>
              <Upload size={16} /> Choose Image (PNG/JPG/WebP, max 2MB)
              <input id="eq-upload" type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={handleImageUpload} />
            </label>
            {form.imageUrl && (
              <img src={form.imageUrl} alt="Equipment preview" style={{ marginTop: 8, width: 180, height: 110, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--slate-200)' }} />
            )}
          </div>

          <div className="form-group full">
            <label className="form-label" htmlFor="eq-desc">Description</label>
            <textarea
              id="eq-desc"
              rows={3}
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>

          <div className="form-group full">
            <label className="form-label" htmlFor="eq-inst">Rental &amp; Handling Instructions</label>
            <textarea
              id="eq-inst"
              rows={2}
              className="form-control"
              value={form.rentalInstructions}
              onChange={(e) => setForm({ ...form, rentalInstructions: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
          <Link to="/admin/equipment" className="btn btn-outline">Cancel</Link>
          <button type="submit" className="btn btn-primary">
            <Save size={16} /> {isEdit ? 'Save Changes' : 'Create Equipment'}
          </button>
        </div>
      </form>
    </div>
  );
};
