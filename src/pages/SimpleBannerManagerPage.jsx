import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Image as ImageIcon, Loader2, Plus, Save, Trash2, Upload } from 'lucide-react';
import { createBanner, deleteBanner, getBanners, updateBanner, uploadMedia } from '../services/api';

const blank = { desktopImageUrl: '', tabletImageUrl: '', mobileImageUrl: '', targetUrl: '', isActive: true };
const imageFields = [
  { key: 'desktopImageUrl', label: 'Desktop banner', size: '1920 × 600 px' },
  { key: 'tabletImageUrl', label: 'Tablet banner', size: '1024 × 500 px' },
  { key: 'mobileImageUrl', label: 'Mobile banner', size: '750 × 900 px' },
];

function sanitizeImageUrl(url) {
  if (!url) return '';
  if (typeof window !== 'undefined' && window.location.protocol === 'https:' && url.startsWith('http://')) {
    return url.replace('http://', 'https://');
  }
  return url;
}

export default function SimpleBannerManagerPage() {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState(blank);
  const [localPreviews, setLocalPreviews] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');

  const refs = {
    desktopImageUrl: useRef(),
    tabletImageUrl: useRef(),
    mobileImageUrl: useRef(),
  };

  const load = async () => {
    setLoading(true);
    try {
      const data = await getBanners();
      setBanners(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const upload = async (event, key) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 1. Instant local preview using Object URL (guaranteed display immediately)
    const localUrl = URL.createObjectURL(file);
    setLocalPreviews((prev) => ({ ...prev, [key]: localUrl }));

    setUploading(key);
    try {
      const result = await uploadMedia(file, 'banners');
      const uploadedUrl = result?.fileUrl || result?.url || result;
      if (uploadedUrl && typeof uploadedUrl === 'string') {
        set(key, uploadedUrl);
      }
    } catch (error) {
      alert('Upload warning: ' + (error.response?.data?.message || error.message) + '. Using local image for now.');
    } finally {
      setUploading('');
      event.target.value = '';
    }
  };

  const reset = () => {
    setForm(blank);
    setLocalPreviews({});
    setEditingId(null);
  };

  const save = async (event) => {
    event.preventDefault();
    if (imageFields.some(({ key }) => !form[key] && !localPreviews[key])) {
      return alert('Please upload images for Desktop, Tablet, and Mobile banners.');
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        targetUrl: form.targetUrl ? form.targetUrl.trim() : '',
      };
      const result = editingId ? await updateBanner(editingId, payload) : await createBanner(payload);
      setBanners((current) => (editingId ? current.map((item) => (item.id === editingId ? result : item)) : [result, ...current]));
      reset();
    } catch (error) {
      const details = error.response?.data?.data;
      const message = typeof details === 'object' ? Object.values(details).join(' ') : error.response?.data?.message || error.message;
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const edit = (item) => {
    setEditingId(item.id);
    setForm({
      desktopImageUrl: item.desktopImageUrl || item.imageUrl || '',
      tabletImageUrl: item.tabletImageUrl || item.desktopImageUrl || '',
      mobileImageUrl: item.mobileImageUrl || item.imageUrl || '',
      targetUrl: item.targetUrl || '',
      isActive: item.isActive !== false,
    });
    setLocalPreviews({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    await deleteBanner(id);
    setBanners((current) => current.filter((item) => item.id !== id));
  };

  return (
    <div className="banner-page space-y-6">
      <section className="banner-hero dashboard-card">
        <div>
          <span className="banner-kicker">MARKETING / BANNERS</span>
          <h2>Responsive banner manager</h2>
          <p>Upload images for desktop, tablet, and mobile displays. Target URL is completely optional.</p>
        </div>
        <div className="banner-hero-badge">
          <ImageIcon size={20} />
          <span>{banners.length} live banner{banners.length === 1 ? '' : 's'}</span>
        </div>
      </section>

      <form onSubmit={save} className="banner-editor dashboard-card">
        <div className="banner-editor-heading">
          <div>
            <span className="banner-kicker">{editingId ? 'EDIT BANNER' : 'CREATE BANNER'}</span>
            <h3>{editingId ? 'Update banner' : 'Add a new banner'}</h3>
            <p>Upload device images and click save. Target URL is optional.</p>
          </div>
          <div className="banner-step-list">
            <span className="active">1 Images</span>
            <span>2 Link (Optional)</span>
            <span>3 Publish</span>
          </div>
        </div>

        <div className="banner-image-grid">
          {imageFields.map(({ key, label, size }) => {
            const displayImage = localPreviews[key] || sanitizeImageUrl(form[key]);
            const isReady = Boolean(displayImage);

            return (
              <div className="banner-image-field" key={key}>
                <div className="banner-field-title">
                  <div>
                    <strong>{label}</strong>
                    <small>{size}</small>
                  </div>
                  {isReady && <span className="banner-ready">Ready</span>}
                </div>

                <div className={`banner-image-preview ${isReady ? 'has-image' : ''}`}>
                  {isReady ? (
                    <img src={displayImage} alt={label} onError={(e) => {
                      if (localPreviews[key]) e.currentTarget.src = localPreviews[key];
                    }} />
                  ) : (
                    <>
                      <ImageIcon size={28} />
                      <span>No image selected</span>
                    </>
                  )}
                </div>

                <input ref={refs[key]} hidden type="file" accept="image/*" onChange={(event) => upload(event, key)} />
                <button
                  type="button"
                  className="banner-upload-button"
                  onClick={() => refs[key].current?.click()}
                  disabled={uploading === key}
                >
                  {uploading === key ? (
                    <>
                      <Loader2 className="spin" size={15} /> Uploading…
                    </>
                  ) : (
                    <>
                      <Upload size={15} /> {isReady ? 'Change image' : 'Choose image'}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <label className="banner-url-field">
          <span>Target URL (Optional)</span>
          <small>Optional link visitors will open when clicking the banner (e.g. /machinery or leave blank).</small>
          <div className="banner-url-input">
            <ExternalLink size={16} />
            <input
              type="text"
              placeholder="/machinery (Optional)"
              value={form.targetUrl}
              onChange={(event) => set('targetUrl', event.target.value)}
            />
          </div>
        </label>

        <label className="banner-active-toggle">
          <input type="checkbox" checked={form.isActive} onChange={(event) => set('isActive', event.target.checked)} />
          <span className="toggle-track" /> Publish banner live
        </label>

        <div className="banner-form-actions">
          <button type="button" className="banner-secondary-button" onClick={reset}>
            Clear
          </button>
          <button type="submit" className="banner-action-button" disabled={saving || !!uploading}>
            {saving ? (
              <>
                <Loader2 className="spin" size={16} /> Saving…
              </>
            ) : (
              <>
                <Save size={16} /> {editingId ? 'Update banner' : 'Save banner'}
              </>
            )}
          </button>
        </div>
      </form>

      <section className="banner-library dashboard-card">
        <div className="banner-library-heading">
          <div>
            <span className="banner-kicker">PUBLISHED BANNERS</span>
            <h3>Your banner library</h3>
          </div>
          <button type="button" className="banner-secondary-button" onClick={reset}>
            <Plus size={15} /> New banner
          </button>
        </div>

        {loading ? (
          <div className="banner-empty">
            <Loader2 className="spin" size={24} /> Loading banners…
          </div>
        ) : banners.length === 0 ? (
          <div className="banner-empty">
            <ImageIcon size={34} />
            <strong>No banners yet</strong>
            <span>Your uploaded banners will appear here.</span>
          </div>
        ) : (
          <div className="banner-library-grid">
            {banners.map((item) => (
              <article className="banner-library-card" key={item.id}>
                <img src={sanitizeImageUrl(item.desktopImageUrl || item.imageUrl)} alt="Banner" />
                <div>
                  <span className={item.isActive ? 'banner-status live' : 'banner-status'}>{item.isActive ? 'Live' : 'Hidden'}</span>
                  <p>{item.targetUrl || 'No link set (Optional)'}</p>
                  <div>
                    <button type="button" onClick={() => edit(item)}>
                      Edit
                    </button>
                    <button type="button" className="delete" onClick={() => remove(item.id)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
