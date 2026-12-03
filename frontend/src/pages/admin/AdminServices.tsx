import React, { useEffect, useState } from 'react';
import { PlusCircle, Edit2, Trash2, X, Upload, RotateCcw, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { api } from '../../services/api';
import { Service } from '../../types/index';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
const MAX_IMAGE_SIZE = 15 * 1024 * 1024;

export default function AdminServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [highlight, setHighlight] = useState('');
  const [image, setImage] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState('');
  const [category, setCategory] = useState('Decoration');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await api.getServices();
      if (res.success) setServices(res.services);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to load services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    return () => {
      if (filePreview && filePreview.startsWith('blob:')) {
        URL.revokeObjectURL(filePreview);
      }
    };
  }, [filePreview]);

  const revokePreviewUrl = (previewUrl: string) => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
  };

  const openAdd = () => {
    revokePreviewUrl(filePreview);
    setEditingService(null);
    setTitle('');
    setDescription('');
    setHighlight('');
    setImage('');
    setImageFile(null);
    setFilePreview('');
    setCategory('Decoration');
    setIsAvailable(true);
    setIsFeatured(false);
    setError('');
    setMessage('');
    setIsModalOpen(true);
  };

  const openEdit = (s: Service) => {
    revokePreviewUrl(filePreview);
    setEditingService(s);
    setTitle(s.title);
    setDescription(s.description);
    setHighlight(s.highlight || '');
    setImage(s.image || '');
    setImageFile(null);
    setFilePreview('');
    setCategory(s.category);
    setIsAvailable(s.isAvailable);
    setIsFeatured(s.isFeatured);
    setError('');
    setMessage('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    revokePreviewUrl(filePreview);
    setImageFile(null);
    setFilePreview('');
    setError('');
    setIsModalOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setError('');
    if (selected.type && !ALLOWED_IMAGE_TYPES.includes(selected.type)) {
      setError(`Unsupported image format (${selected.type}). Please select a JPG, PNG, WEBP, or GIF image.`);
      e.target.value = '';
      return;
    }

    if (selected.size > MAX_IMAGE_SIZE) {
      setError(`Image size is ${(selected.size / (1024 * 1024)).toFixed(1)}MB. Maximum allowed is 15MB.`);
      e.target.value = '';
      return;
    }

    revokePreviewUrl(filePreview);
    setImageFile(selected);
    setFilePreview(URL.createObjectURL(selected));
    e.target.value = '';
  };

  const handleClearSelectedFile = () => {
    revokePreviewUrl(filePreview);
    setImageFile(null);
    setFilePreview('');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!title.trim()) {
      setError('Please enter a service title.');
      return;
    }

    if (!description.trim()) {
      setError('Please enter a service description.');
      return;
    }

    if (!imageFile && !image.trim()) {
      setError('Please choose an image before saving.');
      return;
    }

    setSaving(true);
    try {
      let finalImageUrl = image.trim();

      if (imageFile) {
        const uploadRes = await api.uploadImage(imageFile);
        if (uploadRes && uploadRes.url) {
          finalImageUrl = uploadRes.url;
        } else {
          throw new Error('Image upload did not return a valid URL.');
        }
      }

      const data: Partial<Service> = {
        title: title.trim(),
        description: description.trim(),
        highlight: highlight.trim() || undefined,
        image: finalImageUrl,
        category: category.trim() || 'Decoration',
        isAvailable,
        isFeatured
      };

      if (editingService) {
        await api.updateService(editingService.id, data);
        setMessage(`Service "${data.title}" updated successfully.`);
      } else {
        await api.createService(data);
        setMessage(`Service "${data.title}" added successfully.`);
      }

      revokePreviewUrl(filePreview);
      setImageFile(null);
      setFilePreview('');
      setIsModalOpen(false);
      await fetchServices();
      setTimeout(() => setMessage(''), 4000);
    } catch (err: any) {
      setError(err?.message || 'Failed to save service.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, sTitle: string) => {
    if (window.confirm(`Delete service "${sTitle}"?`)) {
      setError('');
      try {
        await api.deleteService(id);
        setMessage(`Service "${sTitle}" deleted.`);
        await fetchServices();
        setTimeout(() => setMessage(''), 4000);
      } catch (err: any) {
        setError(err?.message || 'Failed to delete service.');
      }
    }
  };

  const activePreviewUrl = filePreview || image.trim();

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1>Services Management</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            Configure wedding, haldi, mandap, car decor, and celebration services
          </p>
        </div>
        <button onClick={openAdd} className="btn btn-primary">
          <PlusCircle size={18} />
          <span>Add New Service</span>
        </button>
      </div>

      {message && (
        <div role="status" style={{ background: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontWeight: 500 }}>
          {message}
        </div>
      )}

      {error && !isModalOpen && (
        <div role="alert" style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontWeight: 500 }}>
          {error}
        </div>
      )}

      {loading ? (
        <p>Loading services...</p>
      ) : (
        <div className="admin-table-card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Category</th>
                <th>Highlight</th>
                <th>Status</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td>
                    <img
                      src={s.image}
                      alt={s.title}
                      style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', backgroundColor: '#f1f5f9' }}
                      onError={(e) => {
                        e.currentTarget.src =
                          'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56"><rect width="100%" height="100%" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2394a3b8" font-size="9">No Image</text></svg>';
                      }}
                    />
                  </td>
                  <td style={{ fontWeight: 600 }}>{s.title}</td>
                  <td>{s.category}</td>
                  <td>{s.highlight || '—'}</td>
                  <td>
                    <span style={{ padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, background: s.isAvailable ? '#dcfce7' : '#fee2e2', color: s.isAvailable ? '#15803d' : '#b91c1c' }}>
                      {s.isAvailable ? 'Available' : 'Disabled'}
                    </span>
                  </td>
                  <td>{s.isFeatured ? '⭐ Yes' : 'No'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => openEdit(s)} aria-label={`Edit ${s.title}`} className="btn btn-outline btn-sm" style={{ padding: '0.35rem 0.6rem' }}>
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(s.id, s.title)} aria-label={`Delete ${s.title}`} className="btn btn-danger btn-sm" style={{ padding: '0.35rem 0.6rem' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0 }}>{editingService ? 'Edit Service' : 'Add Service'}</h3>
                <small style={{ color: '#64748b' }}>
                  {editingService
                    ? `Updating existing service (${editingService.id})`
                    : 'Upload service photo directly to Vercel Blob storage.'}
                </small>
              </div>
              <button type="button" onClick={closeModal} aria-label="Close modal" disabled={saving}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {error && (
                <div role="alert" style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', padding: '0.65rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>
                  {error}
                </div>
              )}

              {editingService && (
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '0.55rem 0.75rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: '#166534' }}>
                  <CheckCircle2 size={15} color="#16a34a" />
                  <span>Editing existing service record. Current image is preserved unless replaced.</span>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.3rem' }}>Service Title *</label>
                  <input type="text" required className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.3rem' }}>Category</label>
                  <input type="text" className="form-control" value={category} onChange={(e) => setCategory(e.target.value)} />
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.3rem' }}>Highlight Badge</label>
                <input type="text" placeholder="e.g. Grand Stages & Mandaps" className="form-control" value={highlight} onChange={(e) => setHighlight(e.target.value)} />
              </div>

              {/* Service Image Upload & Preview */}
              <div
                style={{
                  margin: '1rem 0',
                  padding: '1rem',
                  border: '1.5px dashed #cbd5e1',
                  borderRadius: 'var(--radius-sm)',
                  background: '#f8fafc'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                  <label style={{ fontWeight: 600, fontSize: '0.85rem', margin: 0 }}>
                    {editingService ? 'Service Image (Replace Optional)' : 'Service Image *'}
                  </label>
                  {imageFile && (
                    <button
                      type="button"
                      onClick={handleClearSelectedFile}
                      disabled={saving}
                      style={{ background: 'none', border: 'none', color: '#0284c7', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      <RotateCcw size={12} />
                      <span>{editingService ? 'Revert to Current' : 'Clear Selection'}</span>
                    </button>
                  )}
                </div>

                {activePreviewUrl ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.75rem', padding: '0.55rem', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div style={{ width: '88px', height: '66px', borderRadius: '6px', overflow: 'hidden', backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', flexShrink: 0 }}>
                      <img
                        src={activePreviewUrl}
                        alt="Service preview"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div style={{ fontSize: '0.78rem', flex: 1, minWidth: 0 }}>
                      {imageFile ? (
                        <>
                          <div style={{ fontWeight: 600, color: '#0284c7', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            New photo selected ({imageFile.name})
                          </div>
                          <span style={{ color: '#64748b' }}>
                            {(imageFile.size / 1024).toFixed(0)} KB • Uploads to Vercel Blob on save
                          </span>
                        </>
                      ) : (
                        <>
                          <div style={{ fontWeight: 600, color: '#334155' }}>Current Service Photo</div>
                          <span style={{ color: '#64748b' }}>Retained on save unless a new photo is chosen</span>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem', padding: '0.65rem', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.8rem' }}>
                    <ImageIcon size={18} color="#94a3b8" />
                    <span>No image selected yet. Choose a photo from your device.</span>
                  </div>
                )}

                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.5rem 0.95rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#334155',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: saving ? 'not-allowed' : 'pointer',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
                  }}
                >
                  <Upload size={15} />
                  <span>Choose Image</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleFileChange}
                    disabled={saving}
                    style={{ display: 'none' }}
                  />
                </label>

                <small style={{ display: 'block', color: '#64748b', marginTop: '.45rem', fontSize: '0.75rem' }}>
                  Supports JPG, JPEG, PNG, WEBP, and GIF from PC or mobile gallery (max 15MB).
                </small>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.3rem' }}>Description *</label>
                <textarea rows={3} required className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>

              <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.85rem' }}>
                  <input type="checkbox" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} />
                  Available For Booking
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.85rem' }}>
                  <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                  Feature on Homepage
                </label>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={closeModal} className="btn btn-outline" disabled={saving}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  {saving ? 'Uploading & Saving...' : 'Save Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
