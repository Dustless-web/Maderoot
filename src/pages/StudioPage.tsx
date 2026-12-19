import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Upload, X } from 'lucide-react';
import type { ArtisanProfile, Category, Enquiry, OptionGroup } from '../../shared/types';
import { api, uploadImage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { formatDate, formatINR, formatMonth, humanStatus, statusPillClass } from '../lib/format';
import { useToast } from '../lib/toast';

const NEXT_STATUS: Record<string, string[]> = {
  placed: ['confirmed', 'cancelled'],
  confirmed: ['in_production', 'cancelled'],
  in_production: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export function StudioPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState<'overview' | 'products' | 'orders' | 'enquiries' | 'profile'>('overview');

  const { data: dash, refetch: refetchDash } = useQuery({
    queryKey: ['studio-dashboard'],
    queryFn: () => api<any>('/api/artisan/dashboard'),
    enabled: user?.role === 'artisan',
  });
  const { data: prodData, refetch: refetchProds } = useQuery({
    queryKey: ['studio-products'],
    queryFn: () => api<{ products: any[] }>('/api/artisan/products'),
    enabled: user?.role === 'artisan' && tab === 'products',
  });
  const { data: ordData, refetch: refetchOrders } = useQuery({
    queryKey: ['studio-orders'],
    queryFn: () => api<{ items: any[] }>('/api/artisan/orders'),
    enabled: user?.role === 'artisan' && tab === 'orders',
  });
  const { data: enqData, refetch: refetchEnq } = useQuery({
    queryKey: ['studio-enquiries'],
    queryFn: () => api<{ enquiries: Enquiry[] }>('/api/artisan/enquiries'),
    enabled: user?.role === 'artisan' && tab === 'enquiries',
  });
  const { data: cats } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api<{ categories: Category[] }>('/api/categories'),
  });

  const [editing, setEditing] = useState<any | null>(null);
  const [replyDraft, setReplyDraft] = useState<Record<number, string>>({});
  const [profForm, setProfForm] = useState<ArtisanProfile | null>(null);

  if (!user || user.role !== 'artisan') {
    return (
      <div className="container section">
        <div className="empty-state" style={{ maxWidth: 520, margin: '0 auto' }}>
          <h2>Artisan Studio</h2>
          <p className="muted mt-2">Sign in with an approved maker account to manage listings, customisation options, orders and enquiries.</p>
          <div className="row mt-4" style={{ justifyContent: 'center' }}>
            <Link to="/login?next=/studio" className="btn btn-primary">Sign in</Link>
            <Link to="/become-a-maker" className="btn btn-outline">Apply as a Maker</Link>
          </div>
        </div>
      </div>
    );
  }

  const maxRev = Math.max(1, ...(dash?.monthly?.map((m: any) => m.revenue) || [1]));

  const advanceOrder = async (itemId: number, status: string) => {
    try {
      await api(`/api/artisan/order-items/${itemId}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      toast.push(`Order marked ${humanStatus(status)}.`);
      await refetchOrders();
      await refetchDash();
    } catch (err: any) {
      toast.push(err?.message || 'Could not update order.', 'error');
    }
  };

  const sendReply = async (enqId: number) => {
    const text = (replyDraft[enqId] || '').trim();
    if (text.length < 4) {
      toast.push('Write a short reply first.', 'error');
      return;
    }
    try {
      await api(`/api/artisan/enquiries/${enqId}`, { method: 'PATCH', body: JSON.stringify({ status: 'replied', makerReply: text }) });
      toast.push('Reply sent to customer.');
      setReplyDraft((prev) => ({ ...prev, [enqId]: '' }));
      await refetchEnq();
    } catch (err: any) {
      toast.push(err?.message || 'Failed to send reply.', 'error');
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profForm) return;
    try {
      await api('/api/artisan/profile', { method: 'PUT', body: JSON.stringify(profForm) });
      toast.push('Studio profile updated.');
      await refetchDash();
    } catch (err: any) {
      toast.push(err?.message || 'Could not save profile.', 'error');
    }
  };

  return (
    <div className="container section-sm">
      <div className="section-head" style={{ marginBottom: 18 }}>
        <div>
          <span className="eyebrow">Artisan Studio</span>
          <h1 style={{ fontSize: '2.2rem', marginTop: 4 }}>{dash?.profile?.displayName || user.name}</h1>
          {dash?.profile && <p>{dash.profile.craftName} · {dash.profile.location}</p>}
        </div>
        <div className="row wrap">
          {dash?.profile?.slug && <Link to={`/makers/${dash.profile.slug}`} className="btn btn-outline btn-sm">View public profile</Link>}
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setTab('products');
              setEditing({
                title: '',
                categoryId: dash?.profile?.craftCategoryId || cats?.categories[0]?.id || 1,
                blurb: '',
                story: '',
                materials: '',
                dimensions: '',
                basePrice: 1200,
                stock: 8,
                madeToOrder: false,
                leadTimeDays: 7,
                imageUrl: '',
                status: 'pending',
                options: [] as OptionGroup[],
              });
            }}
          >
            <Plus size={15} /> New Piece
          </button>
        </div>
      </div>

      <div className="dash-tabs">
        {(['overview', 'products', 'orders', 'enquiries', 'profile'] as const).map((t) => (
          <button
            key={t}
            type="button"
            className={`dash-tab${tab === t ? ' active' : ''}`}
            onClick={() => {
              setTab(t);
              if (t === 'profile' && dash?.profile) setProfForm(dash.profile);
            }}
          >
            {humanStatus(t)}
          </button>
        ))}
      </div>

      {tab === 'overview' && dash && (
        <div className="stack-lg">
          <div className="kpi-grid">
            <div className="kpi-card"><span>Gross revenue</span><strong>{formatINR(dash.kpis.grossRevenue)}</strong></div>
            <div className="kpi-card"><span>Units sold</span><strong>{dash.kpis.unitsSold}</strong></div>
            <div className="kpi-card"><span>Live listings</span><strong>{dash.kpis.approvedProducts}</strong></div>
            <div className="kpi-card"><span>Orders needing action</span><strong>{dash.kpis.needsAction}</strong></div>
            <div className="kpi-card"><span>Average rating</span><strong>{dash.kpis.averageRating ? `${dash.kpis.averageRating} ★` : '—'}</strong></div>
          </div>

          <div className="editorial-split" style={{ alignItems: 'start', gridTemplateColumns: '1.2fr 0.8fr' }}>
            <div className="card">
              <h3>6-Month Studio Revenue</h3>
              <div className="mini-bars">
                {dash.monthly.map((m: any) => (
                  <div key={m.month} className="mini-bar-col">
                    <span className="muted" style={{ fontSize: 11 }}>{m.revenue > 0 ? formatINR(m.revenue) : ''}</span>
                    <div className="mini-bar-fill" style={{ height: `${Math.max(4, Math.round((m.revenue / maxRev) * 120))}px` }} />
                    <span style={{ fontSize: 12 }}>{formatMonth(m.month)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card stack">
              <h3>Low stock alerts</h3>
              {dash.lowStock.length === 0 ? (
                <p className="muted" style={{ fontSize: 13.5 }}>All approved pieces have healthy stock.</p>
              ) : (
                dash.lowStock.map((p: any) => (
                  <div key={p.id} className="row-between">
                    <div className="row"><img src={p.image} alt="" style={{ width: 38, height: 46, objectFit: 'cover', borderRadius: 6 }} /><span style={{ fontSize: 13.5 }}>{p.title}</span></div>
                    <span className={p.stock === 0 ? 'pill pill-danger' : 'pill pill-brass'}>{p.stock} left</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Piece</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Custom</th><th></th></tr>
            </thead>
            <tbody>
              {prodData?.products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="row">
                      <img src={p.image} alt="" style={{ width: 42, height: 52, objectFit: 'cover', borderRadius: 6 }} />
                      <div>
                        <strong>{p.title}</strong>
                        <div className="muted" style={{ fontSize: 12 }}>{p.unitsSold} sold</div>
                      </div>
                    </div>
                  </td>
                  <td>{p.categoryName}</td>
                  <td>{formatINR(p.basePrice)}</td>
                  <td>{p.stock}</td>
                  <td><span className={statusPillClass(p.status)}>{humanStatus(p.status)}</span></td>
                  <td>{p.options?.length ? `${p.options.length} groups` : '—'}</td>
                  <td>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing({ ...p, imageUrl: p.image })}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div className="stack">
          {ordData?.items.map((it) => (
            <div key={it.id} className="card row-between wrap" style={{ alignItems: 'center' }}>
              <div className="row" style={{ gap: 14 }}>
                <img src={it.image} alt="" style={{ width: 54, height: 66, objectFit: 'cover', borderRadius: 6 }} />
                <div>
                  <strong>{it.title} × {it.quantity}</strong>
                  <div className="muted" style={{ fontSize: 12.5 }}>{it.orderNumber} · {it.customerName} ({it.shippingCity}, {it.shippingState}) · {formatINR(it.lineTotal)}</div>
                  {it.selections?.length > 0 && (
                    <div className="muted" style={{ fontSize: 12 }}>{it.selections.map((s: any) => `${s.groupLabel}: ${s.label}`).join(' · ')}</div>
                  )}
                </div>
              </div>
              <div className="row wrap">
                <span className={statusPillClass(it.itemStatus)}>{humanStatus(it.itemStatus)}</span>
                {NEXT_STATUS[it.itemStatus]?.map((next) => (
                  <button
                    key={next}
                    type="button"
                    className={`btn btn-sm ${next === 'cancelled' ? 'btn-danger' : 'btn-primary'}`}
                    onClick={() => void advanceOrder(it.id, next)}
                  >
                    Mark {humanStatus(next)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="stack">
          {!enqData?.enquiries.length ? (
            <div className="empty-state"><h3>No enquiries yet</h3><p className="muted mt-2">Customer questions and custom requests will appear here.</p></div>
          ) : (
            enqData.enquiries.map((eq) => (
              <div key={eq.id} className="card stack-sm">
                <div className="row-between wrap">
                  <div>
                    <span className="pill pill-terra" style={{ marginRight: 8 }}>{eq.kind === 'custom_request' ? 'Custom Request' : 'Enquiry'}</span>
                    <strong>{eq.subject}</strong>
                  </div>
                  <span className={statusPillClass(eq.status)}>{humanStatus(eq.status)}</span>
                </div>
                <div className="muted" style={{ fontSize: 12.5 }}>
                  From {eq.senderName} ({eq.senderEmail}) · {formatDate(eq.createdAt)} {eq.budget ? `· Budget: ${eq.budget}` : ''}
                </div>
                <p style={{ fontSize: 14 }}>{eq.message}</p>
                {eq.customDetails && <div className="muted" style={{ fontSize: 13 }}><strong>Requested details:</strong> {eq.customDetails}</div>}
                {eq.makerReply ? (
                  <div className="card-sand" style={{ padding: 12, fontSize: 13.5 }}><strong>Your reply:</strong> {eq.makerReply}</div>
                ) : (
                  <div className="row mt-2">
                    <input
                      className="input"
                      placeholder="Write a reply to the customer…"
                      value={replyDraft[eq.id] || ''}
                      onChange={(e) => setReplyDraft((prev) => ({ ...prev, [eq.id]: e.target.value }))}
                    />
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => void sendReply(eq.id)}>Send reply</button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'profile' && profForm && (
        <form onSubmit={saveProfile} className="card stack" style={{ maxWidth: 680 }}>
          <div className="form-grid-2">
            <div className="field"><label>Display name</label><input className="input" required value={profForm.displayName} onChange={(e) => setProfForm({ ...profForm, displayName: e.target.value })} /></div>
            <div className="field"><label>Location</label><input className="input" required value={profForm.location} onChange={(e) => setProfForm({ ...profForm, location: e.target.value })} /></div>
          </div>
          <div className="field"><label>Short bio</label><textarea className="textarea" style={{ minHeight: 70 }} value={profForm.shortBio} onChange={(e) => setProfForm({ ...profForm, shortBio: e.target.value })} /></div>
          <div className="field"><label>Full studio story</label><textarea className="textarea" value={profForm.story} onChange={(e) => setProfForm({ ...profForm, story: e.target.value })} /></div>
          <div className="field"><label>Quote</label><input className="input" value={profForm.quote} onChange={(e) => setProfForm({ ...profForm, quote: e.target.value })} /></div>
          <div className="field"><label>Philosophy</label><input className="input" value={profForm.philosophy} onChange={(e) => setProfForm({ ...profForm, philosophy: e.target.value })} /></div>
          <button type="submit" className="btn btn-primary">Save studio profile</button>
        </form>
      )}

      {editing && (
        <ProductEditorModal
          initial={editing}
          categories={cats?.categories || []}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await refetchProds();
            await refetchDash();
          }}
        />
      )}
    </div>
  );
}

function ProductEditorModal({ initial, categories, onClose, onSaved }: { initial: any; categories: Category[]; onClose: () => void; onSaved: () => Promise<void> }) {
  const toast = useToast();
  const [form, setForm] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImage(file);
      setForm((prev: any) => ({ ...prev, imageUrl: res.url }));
      toast.push('Image uploaded.');
    } catch (err: any) {
      toast.push(err?.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const addOptionGroup = (type: 'choice' | 'text' | 'toggle') => {
    const id = `opt_${Date.now().toString(36)}`;
    const group: OptionGroup =
      type === 'choice'
        ? { id, label: 'Finish', type: 'choice', required: true, choices: [{ id: 'standard', label: 'Standard', delta: 0, swatch: '#B8664D' }] }
        : type === 'text'
          ? { id, label: 'Inscription', type: 'text', delta: 150, maxLength: 24, placeholder: 'Optional engraving…' }
          : { id, label: 'Gift wrapping', type: 'toggle', delta: 99 };
    setForm((prev: any) => ({ ...prev, options: [...(prev.options || []), group] }));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = { ...form, basePrice: Number(form.basePrice), stock: Number(form.stock), categoryId: Number(form.categoryId), leadTimeDays: Number(form.leadTimeDays) };
      if (form.id) await api(`/api/artisan/products/${form.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await api('/api/artisan/products', { method: 'POST', body: JSON.stringify(payload) });
      toast.push(form.id ? 'Piece updated.' : 'Piece submitted for curation review.');
      await onSaved();
    } catch (err: any) {
      toast.push(err?.message || 'Could not save piece.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 720 }} onClick={(e) => e.stopPropagation()}>
        <div className="row-between mb-4">
          <h3>{form.id ? 'Edit Piece' : 'Add a New Piece'}</h3>
          <button type="button" className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={save} className="stack">
          <div className="form-grid-2">
            <div className="field"><label>Title</label><input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div className="field">
              <label>Craft category</label>
              <select className="select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="field"><label>Base price (₹)</label><input className="input" type="number" min={50} required value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} /></div>
            <div className="field"><label>Stock</label><input className="input" type="number" min={0} required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
          </div>
          <div className="field"><label>Short blurb</label><input className="input" required minLength={12} value={form.blurb} onChange={(e) => setForm({ ...form, blurb: e.target.value })} /></div>
          <div className="field"><label>Maker story</label><textarea className="textarea" required minLength={30} value={form.story} onChange={(e) => setForm({ ...form, story: e.target.value })} /></div>
          <div className="form-grid-2">
            <div className="field"><label>Materials</label><input className="input" required value={form.materials} onChange={(e) => setForm({ ...form, materials: e.target.value })} /></div>
            <div className="field"><label>Dimensions</label><input className="input" value={form.dimensions} onChange={(e) => setForm({ ...form, dimensions: e.target.value })} /></div>
          </div>
          <div className="field">
            <label>Primary image</label>
            <div className="row">
              <input className="input" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="/uploads/… or image URL" />
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> {uploading ? 'Uploading…' : 'Upload'}
                <input type="file" accept="image/*" hidden onChange={onFile} />
              </label>
            </div>
          </div>
          <div className="card-sand stack-sm">
            <div className="row-between wrap">
              <strong style={{ fontSize: 13.5 }}>Customisation options ({form.options?.length || 0})</strong>
              <div className="row" style={{ gap: 6 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => addOptionGroup('choice')}>+ Choice</button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => addOptionGroup('text')}>+ Text</button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => addOptionGroup('toggle')}>+ Toggle</button>
              </div>
            </div>
            {(form.options || []).map((g: OptionGroup, gi: number) => (
              <div key={g.id} className="row wrap" style={{ background: 'var(--surface)', padding: 10, borderRadius: 8, border: '1px solid var(--line)' }}>
                <input
                  className="input"
                  style={{ width: 150 }}
                  value={g.label}
                  onChange={(e) => {
                    const next = [...form.options];
                    next[gi] = { ...g, label: e.target.value };
                    setForm({ ...form, options: next });
                  }}
                />
                <span className="pill">{g.type}</span>
                {(g.type === 'text' || g.type === 'toggle') && (
                  <input
                    className="input"
                    type="number"
                    style={{ width: 100 }}
                    placeholder="+₹"
                    value={g.delta ?? 0}
                    onChange={(e) => {
                      const next = [...form.options];
                      next[gi] = { ...g, delta: Number(e.target.value) };
                      setForm({ ...form, options: next });
                    }}
                  />
                )}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setForm({ ...form, options: form.options.filter((_: any, i: number) => i !== gi) })}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" disabled={busy} className="btn btn-primary">{busy ? 'Saving…' : 'Save Piece'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
