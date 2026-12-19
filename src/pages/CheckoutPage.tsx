import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import type { Address, Order } from '../../shared/types';
import { EXPRESS_SHIPPING, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING } from '../../shared/constants';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useCart } from '../lib/cart';
import { formatINR } from '../lib/format';
import { useToast } from '../lib/toast';

export function CheckoutPage() {
  const { user } = useAuth();
  const { cart, refresh: refreshCart } = useCart();
  const toast = useToast();

  const { data: addrData } = useQuery({
    queryKey: ['addresses', user?.id],
    queryFn: () => api<{ addresses: Address[] }>('/api/account/addresses'),
    enabled: !!user,
  });

  const [shippingName, setShippingName] = useState(user?.name || '');
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingLine1, setShippingLine1] = useState('');
  const [shippingLine2, setShippingLine2] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingState, setShippingState] = useState('');
  const [shippingPincode, setShippingPincode] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'demo_upi' | 'demo_card' | 'cod'>('demo_upi');
  const [notes, setNotes] = useState('');
  const [saveAddress, setSaveAddress] = useState(false);
  const [busy, setBusy] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const def = addrData?.addresses.find((a) => a.isDefault) || addrData?.addresses[0];
    if (def && !shippingLine1) {
      setShippingName(def.fullName);
      setShippingPhone(def.phone);
      setShippingLine1(def.line1);
      setShippingLine2(def.line2 || '');
      setShippingCity(def.city);
      setShippingState(def.state);
      setShippingPincode(def.pincode);
    }
  }, [addrData]);

  if (placedOrder) {
    return (
      <div className="container section">
        <div className="card stack" style={{ maxWidth: 620, margin: '0 auto', textAlign: 'center', padding: 40 }}>
          <CheckCircle2 size={46} color="#294B3B" style={{ margin: '0 auto' }} />
          <span className="eyebrow">Order Confirmed (Demo)</span>
          <h1 style={{ fontSize: '2.2rem' }}>Thank you for supporting handmade craft.</h1>
          <p className="muted">Order <strong>{placedOrder.orderNumber}</strong> has been placed. Your maker has been notified.</p>
          <div className="card-sand" style={{ textAlign: 'left', fontSize: 14 }}>
            <div className="row-between"><span>Total</span><strong>{formatINR(placedOrder.total)}</strong></div>
            <div className="row-between mt-2"><span>Deliver to</span><span>{placedOrder.shippingCity}, {placedOrder.shippingState}</span></div>
          </div>
          <div className="row" style={{ justifyContent: 'center', marginTop: 12 }}>
            <Link to="/account" className="btn btn-primary">View in My Roots</Link>
            <Link to="/shop" className="btn btn-outline">Continue exploring</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container section">
        <div className="empty-state" style={{ maxWidth: 520, margin: '0 auto' }}>
          <h2>Sign in to complete checkout</h2>
          <p className="muted mt-2">Your bag will be preserved automatically when you sign in.</p>
          <Link to="/login?next=/checkout" className="btn btn-primary mt-4">Sign in</Link>
        </div>
      </div>
    );
  }

  if (cart.lines.length === 0) {
    return (
      <div className="container section">
        <div className="empty-state" style={{ maxWidth: 520, margin: '0 auto' }}>
          <h2>Your bag is empty</h2>
          <Link to="/shop" className="btn btn-primary mt-4">Explore Marketplace</Link>
        </div>
      </div>
    );
  }

  const shippingCost =
    deliveryMethod === 'express' ? EXPRESS_SHIPPING : cart.totals.subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  const total = cart.totals.subtotal + shippingCost;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api<{ order: Order }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          shippingName,
          shippingPhone,
          shippingLine1,
          shippingLine2,
          shippingCity,
          shippingState,
          shippingPincode,
          deliveryMethod,
          paymentMethod,
          notes,
          saveAddress,
        }),
      });
      setPlacedOrder(res.order);
      await refreshCart();
      toast.push(`Order ${res.order.orderNumber} placed!`);
    } catch (err: any) {
      toast.push(err?.message || 'Could not place order.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container section-sm">
      <div className="section-head" style={{ marginBottom: 24 }}>
        <div>
          <span className="eyebrow">Checkout · Demo Mode</span>
          <h1 style={{ fontSize: '2.2rem', marginTop: 4 }}>Delivery & Payment</h1>
        </div>
      </div>

      <form onSubmit={submit} className="editorial-split" style={{ alignItems: 'start', gridTemplateColumns: '1.25fr 0.75fr' }}>
        <div className="card stack">
          <h3>Shipping address</h3>
          {addrData && addrData.addresses.length > 0 && (
            <div className="row wrap" style={{ gap: 8 }}>
              {addrData.addresses.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className="choice-btn"
                  onClick={() => {
                    setShippingName(a.fullName);
                    setShippingPhone(a.phone);
                    setShippingLine1(a.line1);
                    setShippingLine2(a.line2 || '');
                    setShippingCity(a.city);
                    setShippingState(a.state);
                    setShippingPincode(a.pincode);
                  }}
                >
                  Use {a.label} ({a.city})
                </button>
              ))}
            </div>
          )}

          <div className="form-grid-2">
            <div className="field"><label>Recipient name</label><input className="input" required value={shippingName} onChange={(e) => setShippingName(e.target.value)} /></div>
            <div className="field"><label>Phone number</label><input className="input" required value={shippingPhone} onChange={(e) => setShippingPhone(e.target.value)} placeholder="+91 98765 43210" /></div>
          </div>
          <div className="field"><label>Street address</label><input className="input" required value={shippingLine1} onChange={(e) => setShippingLine1(e.target.value)} /></div>
          <div className="field"><label>Apartment / landmark (optional)</label><input className="input" value={shippingLine2} onChange={(e) => setShippingLine2(e.target.value)} /></div>
          <div className="form-grid-2">
            <div className="field"><label>City</label><input className="input" required value={shippingCity} onChange={(e) => setShippingCity(e.target.value)} /></div>
            <div className="field"><label>State</label><input className="input" required value={shippingState} onChange={(e) => setShippingState(e.target.value)} /></div>
          </div>
          <div className="form-grid-2">
            <div className="field"><label>6-digit PIN code</label><input className="input" required pattern="[1-9][0-9]{5}" value={shippingPincode} onChange={(e) => setShippingPincode(e.target.value)} /></div>
            <label className="row" style={{ marginTop: 22, fontSize: 13.5 }}>
              <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />
              Save address to My Roots
            </label>
          </div>

          <hr className="divider" />
          <h3>Delivery speed</h3>
          <div className="row wrap" style={{ gap: 10 }}>
            <button type="button" className={`choice-btn${deliveryMethod === 'standard' ? ' active' : ''}`} onClick={() => setDeliveryMethod('standard')}>
              Standard (5–7 days) · {cart.totals.subtotal >= FREE_SHIPPING_THRESHOLD ? 'Free' : formatINR(STANDARD_SHIPPING)}
            </button>
            <button type="button" className={`choice-btn${deliveryMethod === 'express' ? ' active' : ''}`} onClick={() => setDeliveryMethod('express')}>
              Express (2–3 days) · {formatINR(EXPRESS_SHIPPING)}
            </button>
          </div>

          <hr className="divider" />
          <h3>Payment (simulated — no real charges)</h3>
          <div className="row wrap" style={{ gap: 10 }}>
            <button type="button" className={`choice-btn${paymentMethod === 'demo_upi' ? ' active' : ''}`} onClick={() => setPaymentMethod('demo_upi')}>Demo UPI</button>
            <button type="button" className={`choice-btn${paymentMethod === 'demo_card' ? ' active' : ''}`} onClick={() => setPaymentMethod('demo_card')}>Demo Card</button>
            <button type="button" className={`choice-btn${paymentMethod === 'cod' ? ' active' : ''}`} onClick={() => setPaymentMethod('cod')}>Cash on Delivery</button>
          </div>

          <div className="field">
            <label>Order note for makers (optional)</label>
            <textarea className="textarea" style={{ minHeight: 74 }} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Gift message or plastic-free request…" />
          </div>
        </div>

        <aside className="card-sand stack">
          <h3>Order summary</h3>
          {cart.lines.map((l) => (
            <div key={String(l.id)} className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
              <img src={l.image} alt={l.imageAlt} style={{ width: 52, height: 64, objectFit: 'cover', borderRadius: 6 }} />
              <div style={{ flex: 1, fontSize: 13 }}>
                <strong>{l.title}</strong> × {l.quantity}
                <div className="muted">{l.makerName}</div>
              </div>
              <strong style={{ fontSize: 13.5 }}>{formatINR(l.lineTotal)}</strong>
            </div>
          ))}
          <hr className="divider" style={{ margin: '8px 0' }} />
          <div className="row-between" style={{ fontSize: 14 }}><span className="muted">Subtotal</span><span>{formatINR(cart.totals.subtotal)}</span></div>
          <div className="row-between" style={{ fontSize: 14 }}><span className="muted">Shipping</span><span>{shippingCost === 0 ? 'Complimentary' : formatINR(shippingCost)}</span></div>
          <div className="row-between" style={{ fontSize: 18, marginTop: 4 }}><strong>Total</strong><strong>{formatINR(total)}</strong></div>
          <button type="submit" disabled={busy} className="btn btn-primary btn-lg mt-2">
            {busy ? 'Placing order…' : `Place Demo Order · ${formatINR(total)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
