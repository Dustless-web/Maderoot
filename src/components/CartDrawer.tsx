import { Link } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../lib/cart';
import { formatINR } from '../lib/format';
import { useToast } from '../lib/toast';

export function CartDrawer() {
  const { cart, open, setOpen, updateQty, removeItem } = useCart();
  const toast = useToast();

  if (!open) return null;

  const pct = Math.min(100, Math.round((cart.totals.subtotal / cart.totals.freeShippingThreshold) * 100));

  const onQty = async (lineId: number | string, productId: number, qty: number) => {
    try {
      await updateQty(lineId, productId, qty);
    } catch (e: any) {
      toast.push(e?.message || 'Could not update quantity.', 'error');
    }
  };

  return (
    <div className="backdrop" onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label="Your bag">
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div className="row">
            <ShoppingBag size={18} />
            <h3 style={{ fontSize: '1.25rem' }}>Your Bag ({cart.totals.itemCount})</h3>
          </div>
          <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close bag">
            <X size={19} />
          </button>
        </div>

        <div className="drawer-body">
          {cart.lines.length > 0 && (
            <div style={{ background: 'var(--sand)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
              <p style={{ fontSize: 12.5, marginBottom: 6 }}>
                {cart.totals.amountToFreeShipping > 0
                  ? `Add ${formatINR(cart.totals.amountToFreeShipping)} more for complimentary standard shipping.`
                  : 'You’ve unlocked complimentary standard shipping.'}
              </p>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )}

          {cart.issues?.map((iss, idx) => (
            <div key={idx} className="pill pill-danger" style={{ borderRadius: 8, padding: '8px 12px' }}>
              {iss.message}
            </div>
          ))}

          {cart.lines.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 24 }}>
              <ShoppingBag size={28} className="muted" style={{ margin: '0 auto 10px' }} />
              <h4>Your bag is empty</h4>
              <p className="muted mt-2" style={{ fontSize: 13.5 }}>
                Explore handmade pieces across 13 Indian craft traditions.
              </p>
              <Link to="/shop" className="btn btn-primary btn-sm mt-4" onClick={() => setOpen(false)}>
                Explore Marketplace
              </Link>
            </div>
          ) : (
            cart.lines.map((line) => (
              <div
                key={String(line.id)}
                style={{
                  display: 'flex',
                  gap: 12,
                  paddingBottom: 14,
                  borderBottom: '1px solid var(--line)',
                }}
              >
                <img
                  src={line.image}
                  alt={line.imageAlt}
                  style={{ width: 72, height: 88, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="row-between" style={{ alignItems: 'flex-start' }}>
                    <Link
                      to={`/products/${line.slug}`}
                      onClick={() => setOpen(false)}
                      style={{ fontWeight: 500, fontSize: 14 }}
                    >
                      {line.title}
                    </Link>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 28, height: 28 }}
                      onClick={() => void removeItem(line.id, line.productId)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="muted" style={{ fontSize: 12 }}>{line.makerName}</div>
                  {line.selections.length > 0 && (
                    <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                      {line.selections.map((s) => `${s.groupLabel}: ${s.label}`).join(' · ')}
                    </div>
                  )}
                  <div className="row-between mt-2">
                    <div className="row" style={{ gap: 6, border: '1px solid var(--line-strong)', borderRadius: 99, padding: '2px 6px' }}>
                      <button
                        type="button"
                        onClick={() => void onQty(line.id, line.productId, line.quantity - 1)}
                        style={{ background: 'none', border: 'none', padding: 2, display: 'flex' }}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <span style={{ fontSize: 13, minWidth: 18, textAlign: 'center' }}>{line.quantity}</span>
                      <button
                        type="button"
                        onClick={() => void onQty(line.id, line.productId, line.quantity + 1)}
                        style={{ background: 'none', border: 'none', padding: 2, display: 'flex' }}
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <strong style={{ fontSize: 14 }}>{formatINR(line.lineTotal)}</strong>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.lines.length > 0 && (
          <div className="drawer-foot">
            <div className="row-between mb-4">
              <span className="muted">Subtotal</span>
              <strong style={{ fontSize: 18 }}>{formatINR(cart.totals.subtotal)}</strong>
            </div>
            <Link to="/checkout" className="btn btn-primary" style={{ width: '100%' }} onClick={() => setOpen(false)}>
              Proceed to Checkout
            </Link>
            <p className="muted mt-2" style={{ fontSize: 11.5, textAlign: 'center' }}>
              Shipping calculated at checkout. Demo store — no real charges.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
