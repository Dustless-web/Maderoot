import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import type { ArtisanApplication, Enquiry, StorySummary } from '../../shared/types';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { formatDate, formatINR, formatMonth, humanStatus, statusPillClass } from '../lib/format';
import { useToast } from '../lib/toast';

export function AdminPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState<'overview' | 'applications' | 'products' | 'orders' | 'stories' | 'enquiries' | 'directory'>('overview');

  const { data: dash, refetch: refetchDash } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => api<any>('/api/admin/dashboard'),
    enabled: user?.role === 'admin',
  });
  const { data: appsData, refetch: refetchApps } = useQuery({
    queryKey: ['admin-apps'],
    queryFn: () => api<{ applications: ArtisanApplication[] }>('/api/admin/applications'),
    enabled: user?.role === 'admin' && tab === 'applications',
  });
  const { data: prodsData, refetch: refetchProds } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => api<{ products: any[] }>('/api/admin/products'),
    enabled: user?.role === 'admin' && tab === 'products',
  });
  const { data: ordersData } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => api<{ orders: any[] }>('/api/admin/orders'),
    enabled: user?.role === 'admin' && tab === 'orders',
  });
  const { data: storiesData, refetch: refetchStories } = useQuery({
    queryKey: ['admin-stories'],
    queryFn: () => api<{ stories: StorySummary[] }>('/api/admin/stories'),
    enabled: user?.role === 'admin' && tab === 'stories',
  });
  const { data: enqData, refetch: refetchEnq } = useQuery({
    queryKey: ['admin-enquiries'],
    queryFn: () => api<{ enquiries: Enquiry[] }>('/api/admin/enquiries'),
    enabled: user?.role === 'admin' && tab === 'enquiries',
  });
  const { data: customersData } = useQuery({
    queryKey: ['admin-customers'],
    queryFn: () => api<{ customers: any[] }>('/api/admin/customers'),
    enabled: user?.role === 'admin' && tab === 'directory',
  });
  const { data: artisansData } = useQuery({
    queryKey: ['admin-artisans'],
    queryFn: () => api<{ artisans: any[] }>('/api/admin/artisans'),
    enabled: user?.role === 'admin' && tab === 'directory',
  });
  const { data: refs } = useQuery({
    queryKey: ['admin-story-refs'],
    queryFn: () => api<{ categories: any[]; makers: any[] }>('/api/admin/story-refs'),
    enabled: user?.role === 'admin' && tab === 'stories',
  });

  const [storyEdit, setStoryEdit] = useState<any | null>(null);

  if (!user || user.role !== 'admin') {
    return (
      <div className="container section">
        <div className="empty-state" style={{ maxWidth: 500, margin: '0 auto' }}>
          <h2>Admin Dashboard</h2>
          <p className="muted mt-2">Sign in with an administrator account to moderate listings, review makers and publish journal stories.</p>
          <Link to="/login?next=/admin" className="btn btn-primary mt-4">Sign in</Link>
        </div>
      </div>
    );
  }

  const maxRev = Math.max(1, ...(dash?.monthly?.map((m: any) => m.revenue) || [1]));

  const decideApp = async (id: number, action: 'approve' | 'reject') => {
    const adminNote = action === 'reject' ? prompt('Reason for rejection (shown to applicant):') || '' : '';
    try {
      await api(`/api/admin/applications/${id}`, { method: 'PATCH', body: JSON.stringify({ action, adminNote }) });
      toast.push(`Application ${action}d.`);
      await refetchApps();
      await refetchDash();
    } catch (err: any) {
      toast.push(err?.message || 'Action failed.', 'error');
    }
  };

  const decideProduct = async (id: number, action: string) => {
    let note = '';
    if (action === 'reject') {
      note = prompt('Add a short note so the maker knows what to improve:') || '';
      if (!note.trim()) return;
    }
    try {
      await api(`/api/admin/products/${id}`, { method: 'PATCH', body: JSON.stringify({ action, note }) });
      toast.push(`Product updated (${action}).`);
      await refetchProds();
      await refetchDash();
    } catch (err: any) {
      toast.push(err?.message || 'Action failed.', 'error');
    }
  };

  const saveStory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (storyEdit.id) await api(`/api/admin/stories/${storyEdit.id}`, { method: 'PUT', body: JSON.stringify(storyEdit) });
      else await api('/api/admin/stories', { method: 'POST', body: JSON.stringify(storyEdit) });
      toast.push('Story saved.');
      setStoryEdit(null);
      await refetchStories();
      await refetchDash();
    } catch (err: any) {
      toast.push(err?.message || 'Could not save story.', 'error');
    }
  };

  return (
    <div className="container section-sm">
      <div className="section-head" style={{ marginBottom: 18 }}>
        <div>
          <span className="eyebrow">Administration</span>
          <h1 style={{ fontSize: '2.2rem', marginTop: 4 }}>MadeRoot Control Desk</h1>
        </div>
      </div>

      <div className="dash-tabs">
        {(['overview', 'applications', 'products', 'orders', 'stories', 'enquiries', 'directory'] as const).map((t) => (
          <button key={t} type="button" className={`dash-tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
            {humanStatus(t)}
          </button>
        ))}
      </div>

      {tab === 'overview' && dash && (
        <div className="stack-lg">
          <div className="kpi-grid">
            <div className="kpi-card"><span>Marketplace Revenue</span><strong>{formatINR(dash.kpis.revenue)}</strong></div>
            <div className="kpi-card"><span>Orders</span><strong>{dash.kpis.orderCount}</strong></div>
            <div className="kpi-card"><span>Live Pieces</span><strong>{dash.kpis.approvedProducts}</strong></div>
            <div className="kpi-card"><span>Pending Reviews</span><strong>{dash.kpis.pendingProducts}</strong></div>
            <div className="kpi-card"><span>Artisans</span><strong>{dash.kpis.artisans}</strong></div>
            <div className="kpi-card"><span>Pending Applications</span><strong>{dash.kpis.pendingApplications}</strong></div>
          </div>

          <div className="editorial-split" style={{ alignItems: 'start', gridTemplateColumns: '1.2fr 0.8fr' }}>
            <div className="card">
              <h3>6-Month Platform Revenue</h3>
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
            <div className="card stack-sm">
              <h3>Top Crafts</h3>
              {dash.topCategories.map((c: any) => (
                <div key={c.slug} className="row-between" style={{ fontSize: 14 }}>
                  <span>{c.name}</span>
                  <strong>{formatINR(c.revenue)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'applications' && (
        <div className="stack">
          {!appsData?.applications.length ? (
            <div className="empty-state"><h3>No maker applications</h3></div>
          ) : (
            appsData.applications.map((a) => (
              <div key={a.id} className="card stack-sm">
                <div className="row-between wrap">
                  <div>
                    <strong>{a.displayName}</strong> — <span className="muted">{a.craftName} · {a.location}</span>
                  </div>
                  <span className={statusPillClass(a.status)}>{humanStatus(a.status)}</span>
                </div>
                <div className="muted" style={{ fontSize: 12.5 }}>{a.applicantName} ({a.applicantEmail}) · {a.yearsExperience} yrs experience</div>
                <p style={{ fontSize: 14 }}>{a.story}</p>
                {a.status === 'pending' && (
                  <div className="row mt-2">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => void decideApp(a.id, 'approve')}>Approve Maker</button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => void decideApp(a.id, 'reject')}>Reject</button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'products' && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Piece</th><th>Maker</th><th>Price</th><th>Status</th><th>Featured</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {prodsData?.products.slice(0, 80).map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="row">
                      <img src={p.image} alt="" style={{ width: 38, height: 48, objectFit: 'cover', borderRadius: 6 }} />
                      <Link to={`/products/${p.slug}`} style={{ fontWeight: 500 }}>{p.title}</Link>
                    </div>
                  </td>
                  <td>{p.makerName}</td>
                  <td>{formatINR(p.price)}</td>
                  <td><span className={statusPillClass(p.status)}>{humanStatus(p.status)}</span></td>
                  <td>{p.featured ? '★ Featured' : '—'}</td>
                  <td>
                    <div className="row wrap" style={{ gap: 6 }}>
                      {p.status === 'pending' && <button type="button" className="btn btn-primary btn-sm" onClick={() => void decideProduct(p.id, 'approve')}>Approve</button>}
                      {p.status === 'pending' && <button type="button" className="btn btn-danger btn-sm" onClick={() => void decideProduct(p.id, 'reject')}>Reject</button>}
                      {p.status === 'approved' && (
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => void decideProduct(p.id, p.featured ? 'unfeature' : 'feature')}>
                          {p.featured ? 'Unfeature' : 'Feature'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Order</th><th>Customer</th><th>City</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {ordersData?.orders.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.orderNumber}</strong><div className="muted" style={{ fontSize: 11.5 }}>{formatDate(o.createdAt)}</div></td>
                  <td>{o.customerName}</td>
                  <td>{o.shippingCity}</td>
                  <td>{o.items.length}</td>
                  <td>{formatINR(o.total)}</td>
                  <td><span className={statusPillClass(o.status)}>{humanStatus(o.status)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'stories' && (
        <div className="stack">
          <div className="row-between">
            <h3>Journal Stories ({storiesData?.stories.length ?? 0})</h3>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                setStoryEdit({
                  title: '',
                  excerpt: '',
                  coverImage: '/images/editorial/crafted-still-life.webp',
                  categoryId: null,
                  artisanId: null,
                  readTime: 5,
                  featured: false,
                  published: true,
                  body: [{ type: 'paragraph', text: '' }],
                })
              }
            >
              <Plus size={14} /> New Story
            </button>
          </div>
          <div className="story-grid">
            {storiesData?.stories.map((s) => (
              <div key={s.id} className="story-card">
                <img src={s.coverImage} alt={s.title} />
                <div className="story-card-body">
                  <span className="eyebrow">{s.published ? 'Published' : 'Draft'} · {s.readTime} min</span>
                  <h3>{s.title}</h3>
                  <p>{s.excerpt}</p>
                  <div className="row mt-2">
                    <Link to={`/journal/${s.slug}`} className="btn btn-outline btn-sm">View</Link>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={async () => {
                        if (!confirm(`Delete “${s.title}”?`)) return;
                        await api(`/api/admin/stories/${s.id}`, { method: 'DELETE' });
                        await refetchStories();
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="stack">
          {!enqData?.enquiries.length ? (
            <div className="empty-state"><h3>No enquiries logged</h3></div>
          ) : (
            enqData.enquiries.map((eq) => (
              <div key={eq.id} className="card stack-sm">
                <div className="row-between wrap">
                  <strong>{eq.subject}</strong>
                  <div className="row">
                    <span className={statusPillClass(eq.status)}>{humanStatus(eq.status)}</span>
                    {eq.status !== 'closed' && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={async () => {
                          await api(`/api/admin/enquiries/${eq.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'closed' }) });
                          await refetchEnq();
                        }}
                      >
                        Close
                      </button>
                    )}
                  </div>
                </div>
                <div className="muted" style={{ fontSize: 12.5 }}>{eq.senderName} → {eq.makerName || 'MadeRoot'} · {eq.kind} · {formatDate(eq.createdAt)}</div>
                <p style={{ fontSize: 14 }}>{eq.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'directory' && (
        <div className="editorial-split" style={{ alignItems: 'start', gridTemplateColumns: '1fr 1fr' }}>
          <div className="card stack-sm">
            <h3>Artisans ({artisansData?.artisans.length ?? 0})</h3>
            {artisansData?.artisans.map((a) => (
              <div key={a.id} className="row-between" style={{ padding: '6px 0', borderBottom: '1px solid var(--line)', fontSize: 13.5 }}>
                <div><strong>{a.displayName}</strong> <span className="muted">· {a.craftName}</span></div>
                <span>{formatINR(a.revenue)}</span>
              </div>
            ))}
          </div>
          <div className="card stack-sm">
            <h3>Customers ({customersData?.customers.length ?? 0})</h3>
            {customersData?.customers.map((c) => (
              <div key={c.id} className="row-between" style={{ padding: '6px 0', borderBottom: '1px solid var(--line)', fontSize: 13.5 }}>
                <div><strong>{c.name}</strong> <span className="muted">· {c.orderCount} orders</span></div>
                <span>{formatINR(c.totalSpend)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {storyEdit && (
        <div className="modal-backdrop" onClick={() => setStoryEdit(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="row-between mb-4">
              <h3>{storyEdit.id ? 'Edit Story' : 'Publish Journal Story'}</h3>
              <button type="button" className="icon-btn" onClick={() => setStoryEdit(null)}><X size={18} /></button>
            </div>
            <form onSubmit={saveStory} className="stack">
              <div className="field"><label>Title</label><input className="input" required value={storyEdit.title} onChange={(e) => setStoryEdit({ ...storyEdit, title: e.target.value })} /></div>
              <div className="field"><label>Excerpt</label><textarea className="textarea" style={{ minHeight: 70 }} required minLength={20} value={storyEdit.excerpt} onChange={(e) => setStoryEdit({ ...storyEdit, excerpt: e.target.value })} /></div>
              <div className="form-grid-2">
                <div className="field">
                  <label>Category</label>
                  <select className="select" value={storyEdit.categoryId || ''} onChange={(e) => setStoryEdit({ ...storyEdit, categoryId: e.target.value ? Number(e.target.value) : null })}>
                    <option value="">None</option>
                    {refs?.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Maker</label>
                  <select className="select" value={storyEdit.artisanId || ''} onChange={(e) => setStoryEdit({ ...storyEdit, artisanId: e.target.value ? Number(e.target.value) : null })}>
                    <option value="">None</option>
                    {refs?.makers.map((m) => <option key={m.id} value={m.id}>{m.displayName}</option>)}
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Opening paragraph</label>
                <textarea
                  className="textarea"
                  required
                  value={storyEdit.body[0]?.text || ''}
                  onChange={(e) => setStoryEdit({ ...storyEdit, body: [{ type: 'paragraph', text: e.target.value }] })}
                />
              </div>
              <button type="submit" className="btn btn-primary">Save story</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
