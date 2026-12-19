import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogOut, Star, Trash2, X } from 'lucide-react';
import type { Address, Enquiry, Order, OrderItem, ProductSummary } from '../../shared/types';
import { STATUS_LABELS } from '../../shared/constants';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { formatDate, formatINR, humanStatus, statusPillClass } from '../lib/format';
import { useToast } from '../lib/toast';
import { ProductCard } from '../components/ProductCard';

export function AccountPage() {
  const { user, logout, refresh } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'orders';

  const setTab = (t: string) => setParams({ tab: t });

  const { data: ordersData, refetch: refetchOrders } = useQuery({
    queryKey: ['my-orders', user?.id],
    queryFn: () => api<{ orders: Order[] }>('/api/account/orders'),
    enabled: !!user,
  });
  const { data: wishData } = useQuery({
    queryKey: ['my-wishlist', user?.id],
    queryFn: () => api<{ items: ProductSummary[] }>('/api/account/wishlist'),
    enabled: !!user && tab === 'wishlist',
  });
  const { data: addrData, refetch: refetchAddr } = useQuery({
    queryKey: ['addresses', user?.id],
    queryFn: () => api<{ addresses: Address[] }>('/api/account/addresses'),
    enabled: !!user && tab === 'addresses',
  });
  const { data: enqData } = useQuery({
    queryKey: ['my-enquiries', user?.id],
    queryFn: () => api<{ enquiries: Enquiry[] }>('/api/account/enquiries'),
    enabled: !!user && tab === 'enquiries',
  });

  const [reviewItem, setReviewItem] = useState<OrderItem | null>(null);
  const [rating, setRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revBody, setRevBody] = useState('');
  const [profileName, setProfileName] = useState(user?.name || '');

  const [addrForm, setAddrForm] = useState({ label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' });

  if (!user) {
    return (
      <div className="container section">
        <div className="empty-state" style={{ maxWidth: 500, margin: '0 auto' }}>
          <h2>Sign in to open My Roots</h2>
          <p className="muted mt-2">Track orders, saved pieces, enquiries and your maker journey.</p>
          <Link to="/login?next=/account" className="btn btn-primary mt-4">Sign in</Link>
        </div>
      </div>
    );
  }

  const cancelOrder = async (orderId: number) => {
    if (!confirm('Cancel this order? Stock will be restored.')) return;
    try {
      await api(`/api/orders/${orderId}/cancel`, { method: 'POST' });
      toast.push('Order cancelled.');
      await refetchOrders();
    } catch (e: any) {
      toast.push(e?.message || 'Could not cancel.', 'error');
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewItem) return;
    try {
      await api(`/api/account/reviews/${reviewItem.productId}`, {
        method: 'POST',
        body: JSON.stringify({ orderItemId: reviewItem.id, rating, title: revTitle, body: revBody }),
      });
      toast.push('Thank you for sharing your review!');
      setReviewItem(null);
      setRevTitle('');
      setRevBody('');
      await refetchOrders();
    } catch (err: any) {
      toast.push(err?.message || 'Could not post review.', 'error');
    }
  };

  const saveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/api/account/addresses', { method: 'POST', body: JSON.stringify(addrForm) });
      setAddrForm({ label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' });
      toast.push('Address saved.');
      await refetchAddr();
    } catch (err: any) {
      toast.push(err?.message || 'Could not save address.', 'error');
    }
  };

  const deleteAddress = async (id: number) => {
    try {
      await api(`/api/account/addresses/${id}`, { method: 'DELETE' });
      await refetchAddr();
    } catch (err: any) {
      toast.push(err?.message || 'Could not delete address.', 'error');
    }
  };

  const updateName = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/api/auth/me', { method: 'PATCH', body: JSON.stringify({ name: profileName }) });
      await refresh();
      toast.push('Profile updated.');
    } catch (err: any) {
      toast.push(err?.message || 'Update failed.', 'error');
    }
  };

  return (
    <div className="container section-sm">
      <div className="section-head" style={{ marginBottom: 18 }}>
        <div>
          <span className="eyebrow">My Roots · {user.role}</span>
          <h1 style={{ fontSize: '2.2rem', marginTop: 4 }}>Hello, {user.name}</h1>
        </div>
        <div className="row wrap">
          {user.role === 'artisan' && <Link to="/studio" className="btn btn-outline btn-sm">Open Artisan Studio</Link>}
          {user.role === 'admin' && <Link to="/admin" className="btn btn-outline btn-sm">Open Admin Dashboard</Link>}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={async () => {
              await logout();
              nav('/');
            }}
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </div>

      <div className="dash-tabs">
        {[
          { id: 'orders', label: `Orders (${ordersData?.orders.length ?? 0})` },
          { id: 'wishlist', label: 'Saved Pieces' },
          { id: 'enquiries', label: 'Enquiries & Custom Requests' },
          { id: 'addresses', label: 'Addresses' },
          { id: 'profile', label: 'Profile' },
        ].map((t) => (
          <button key={t.id} type="button" className={`dash-tab${tab === t.id ? ' active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="stack">
          {ordersData?.orders.length === 0 ? (
            <div className="empty-state"><h3>No orders yet</h3><Link to="/shop" className="btn btn-primary mt-4">Explore Marketplace</Link></div>
          ) : (
            ordersData?.orders.map((order) => (
              <div key={order.id} className="card stack">
                <div className="row-between wrap">
                  <div>
                    <strong style={{ fontSize: 16 }}>{order.orderNumber}</strong>
                    <span className="muted" style={{ marginLeft: 10, fontSize: 13 }}>{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="row">
                    <span className={statusPillClass(order.status)}>{STATUS_LABELS[order.status] || humanStatus(order.status)}</span>
                    <strong>{formatINR(order.total)}</strong>
                    {['placed', 'confirmed'].includes(order.status) && (
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => void cancelOrder(order.id)}>Cancel</button>
                    )}
                  </div>
                </div>
                <div className="stack-sm">
                  {order.items.map((it) => (
                    <div key={it.id} className="row wrap" style={{ gap: 12, paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                      <img src={it.image} alt={it.title} style={{ width: 56, height: 68, objectFit: 'cover', borderRadius: 6 }} />
                      <div style={{ flex: 1, minWidth: 180 }}>
                        <Link to={`/products/${it.slug}`} style={{ fontWeight: 500 }}>{it.title}</Link>
                        <div className="muted" style={{ fontSize: 12.5 }}>{it.makerName} · Qty {it.quantity} · {formatINR(it.lineTotal)}</div>
                        {it.selections.length > 0 && (
                          <div className="muted" style={{ fontSize: 12 }}>{it.selections.map((s) => `${s.groupLabel}: ${s.label}`).join(' · ')}</div>
                        )}
                        {it.trackingNote && <div style={{ fontSize: 12.5, color: 'var(--forest)', marginTop: 3 }}>{it.trackingNote}</div>}
                      </div>
                      <span className={statusPillClass(it.itemStatus)}>{STATUS_LABELS[it.itemStatus] || humanStatus(it.itemStatus)}</span>
                      {it.itemStatus === 'delivered' && !it.reviewed && (
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setReviewItem(it)}>
                          <Star size={13} /> Write review
                        </button>
                      )}
                      {it.reviewed && <span className="pill pill-forest">Reviewed</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'wishlist' && (
        wishData?.items.length ? (
          <div className="product-grid">{wishData.items.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        ) : (
          <div className="empty-state"><h3>No saved pieces yet</h3><p className="muted mt-2">Tap the heart icon on any piece to keep it here.</p></div>
        )
      )}

      {tab === 'enquiries' && (
        <div className="stack">
          {!enqData?.enquiries.length ? (
            <div className="empty-state">
              <h3>No enquiries sent yet</h3>
              <p className="muted mt-2">Ask any maker about custom sizing, colours, gifting or bulk commissions from a product or maker page.</p>
            </div>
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
                  To {eq.makerName || 'MadeRoot'} {eq.productTitle ? `· ${eq.productTitle}` : ''} · {formatDate(eq.createdAt)}
                </div>
                <p style={{ fontSize: 14 }}>{eq.message}</p>
                {eq.customDetails && <div className="muted" style={{ fontSize: 13 }}><strong>Custom details:</strong> {eq.customDetails}</div>}
                {eq.makerReply && (
                  <div className="card-sand mt-2" style={{ padding: 14 }}>
                    <span className="eyebrow">Reply from {eq.makerName || 'Studio'}</span>
                    <p style={{ fontSize: 14, marginTop: 4 }}>{eq.makerReply}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="editorial-split" style={{ alignItems: 'start', gridTemplateColumns: '1fr 1fr' }}>
          <div className="stack">
            {addrData?.addresses.map((a) => (
              <div key={a.id} className="card stack-sm">
                <div className="row-between">
                  <strong>{a.label} {a.isDefault && <span className="pill pill-forest" style={{ marginLeft: 6 }}>Default</span>}</strong>
                  <button type="button" className="icon-btn" onClick={() => void deleteAddress(a.id)} aria-label="Delete address">
                    <Trash2 size={15} />
                  </button>
                </div>
                <div style={{ fontSize: 14 }}>{a.fullName} · {a.phone}</div>
                <div className="muted" style={{ fontSize: 13.5 }}>{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} — {a.pincode}</div>
              </div>
            ))}
          </div>
          <form onSubmit={saveAddress} className="card stack">
            <h3>Add a new address</h3>
            <div className="form-grid-2">
              <div className="field"><label>Label</label><input className="input" value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} /></div>
              <div className="field"><label>Full name</label><input className="input" required value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} /></div>
              <div className="field"><label>Phone</label><input className="input" required value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} /></div>
              <div className="field"><label>PIN code</label><input className="input" required pattern="[1-9][0-9]{5}" value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })} /></div>
            </div>
            <div className="field"><label>Address line 1</label><input className="input" required value={addrForm.line1} onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })} /></div>
            <div className="form-grid-2">
              <div className="field"><label>City</label><input className="input" required value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} /></div>
              <div className="field"><label>State</label><input className="input" required value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} /></div>
            </div>
            <button type="submit" className="btn btn-primary">Save address</button>
          </form>
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={updateName} className="card stack" style={{ maxWidth: 460 }}>
          <h3>Profile details</h3>
          <div className="field"><label>Name</label><input className="input" required value={profileName} onChange={(e) => setProfileName(e.target.value)} /></div>
          <div className="field"><label>Email</label><input className="input" disabled value={user.email} /></div>
          <button type="submit" className="btn btn-primary">Update name</button>
        </form>
      )}

      {reviewItem && (
        <div className="modal-backdrop" onClick={() => setReviewItem(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="row-between mb-4">
              <h3>Review {reviewItem.title}</h3>
              <button type="button" className="icon-btn" onClick={() => setReviewItem(null)}><X size={18} /></button>
            </div>
            <form onSubmit={submitReview} className="stack">
              <div className="field">
                <label>Rating</label>
                <div className="row">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" className={`choice-btn${rating === n ? ' active' : ''}`} onClick={() => setRating(n)}>
                      {n} ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="field"><label>Short title</label><input className="input" required minLength={3} value={revTitle} onChange={(e) => setRevTitle(e.target.value)} /></div>
              <div className="field"><label>Your thoughts</label><textarea className="textarea" required minLength={10} value={revBody} onChange={(e) => setRevBody(e.target.value)} /></div>
              <button type="submit" className="btn btn-primary">Publish verified review</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
