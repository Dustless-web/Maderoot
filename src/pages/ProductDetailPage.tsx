import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Compass, Heart, MessageSquare, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react';
import type { OptionGroup, ProductDetail, SelectionInput } from '../../shared/types';
import { api } from '../lib/api';
import { formatDate, formatINR } from '../lib/format';
import { useCart } from '../lib/cart';
import { useWishlist } from '../lib/wishlist';
import { useToast } from '../lib/toast';
import { ProductCard } from '../components/ProductCard';
import { EnquiryModal } from '../components/EnquiryModal';

function defaultSelectionMap(options: OptionGroup[]): SelectionInput {
  const map: SelectionInput = {};
  for (const g of options) {
    if (g.type === 'choice' && g.choices?.length) map[g.id] = g.choices[0].id;
    if (g.type === 'toggle') map[g.id] = false;
    if (g.type === 'text') map[g.id] = '';
  }
  return map;
}

export function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const toast = useToast();

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api<ProductDetail>(`/api/products/${slug}`),
  });

  const [imgIdx, setImgIdx] = useState(0);
  const [selections, setSelections] = useState<SelectionInput>({});
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState<'enquiry' | 'custom_request' | null>(null);

  useEffect(() => {
    if (product) {
      setImgIdx(0);
      setQty(1);
      setSelections(defaultSelectionMap(product.options));
    }
  }, [product?.id]);

  const unitPrice = useMemo(() => {
    if (!product) return 0;
    let delta = 0;
    for (const g of product.options) {
      const val = selections[g.id];
      if (g.type === 'choice') {
        const ch = g.choices?.find((c) => c.id === val);
        if (ch) delta += ch.delta;
      } else if (g.type === 'toggle' && val === true) {
        delta += g.delta ?? 0;
      } else if (g.type === 'text' && typeof val === 'string' && val.trim()) {
        delta += g.delta ?? 0;
      }
    }
    return product.price + delta;
  }, [product, selections]);

  if (isLoading) {
    return (
      <div className="container section">
        <div className="pdp-grid">
          <div className="skeleton" style={{ aspectRatio: '4/5' }} />
          <div className="stack"><div className="skeleton" style={{ height: 48 }} /><div className="skeleton" style={{ height: 220 }} /></div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h3>Piece not found</h3>
          <p className="muted mt-2">It may have been retired by its maker.</p>
          <Link to="/shop" className="btn btn-primary mt-4">Explore Marketplace</Link>
        </div>
      </div>
    );
  }

  const saved = has(product.id);
  const activeImage = product.images[imgIdx] ?? product.images[0];

  const handleAdd = async () => {
    setAdding(true);
    try {
      await addItem(product.id, qty, selections);
      toast.push(`Added “${product.title}” to your bag.`);
    } catch (e: any) {
      toast.push(e?.message || 'Could not add to bag.', 'error');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="container section-sm">
      <div className="row wrap muted mb-4" style={{ fontSize: 13.5, gap: 8 }}>
        <Link to="/shop" className="row" style={{ gap: 4 }}><ArrowLeft size={14} /> Marketplace</Link>
        <span>/</span>
        <Link to={`/crafts/${product.category.slug}`}>{product.category.name}</Link>
        <span>/</span>
        <span style={{ color: 'var(--ink)' }}>{product.title}</span>
      </div>

      <div className="pdp-grid">
        {/* Gallery */}
        <div>
          <div className="gallery-main">
            <img src={activeImage.url} alt={activeImage.alt || product.title} />
          </div>
          {product.images.length > 1 && (
            <div className="gallery-thumbs">
              {product.images.map((im, i) => (
                <button
                  key={im.id}
                  type="button"
                  className={`gallery-thumb${i === imgIdx ? ' active' : ''}`}
                  onClick={() => setImgIdx(i)}
                  aria-label={`View image ${i + 1}`}
                >
                  <img src={im.url} alt={im.alt} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Customisation */}
        <div className="stack">
          <div className="row wrap" style={{ gap: 8 }}>
            <Link to={`/crafts/${product.category.slug}`} className="pill pill-forest">{product.category.name}</Link>
            {product.madeToOrder && <span className="pill pill-brass">Made to order · {product.leadTimeDays} days</span>}
            {product.stock > 0 && product.stock <= 5 && <span className="pill pill-terra">Only {product.stock} left</span>}
            {product.stock === 0 && <span className="pill pill-danger">Currently sold out</span>}
          </div>

          <h1 style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.6rem)' }}>{product.title}</h1>
          <div className="row wrap" style={{ gap: 12, fontSize: 14 }}>
            <Link to={`/makers/${product.maker.slug}`} style={{ fontWeight: 500, color: 'var(--forest)', textDecoration: 'underline' }}>
              By {product.maker.displayName}
            </Link>
            <span className="muted">{product.maker.location}</span>
            {product.reviewSummary.count > 0 && (
              <span className="rating-pill">
                <Star size={14} fill="#B8873D" stroke="#B8873D" /> {product.reviewSummary.average.toFixed(1)} ({product.reviewSummary.count})
              </span>
            )}
          </div>

          <p className="muted" style={{ fontSize: 15.5, lineHeight: 1.65 }}>{product.blurb}</p>

          <div className="row" style={{ gap: 12, alignItems: 'baseline' }}>
            <strong className="serif" style={{ fontSize: '2rem', fontWeight: 500 }}>{formatINR(unitPrice)}</strong>
            {unitPrice !== product.price && (
              <span className="muted" style={{ fontSize: 13 }}>Base {formatINR(product.price)} + customisation</span>
            )}
          </div>

          {/* Interactive customisation options */}
          {product.options.length > 0 && (
            <div className="card-sand stack" style={{ padding: 18 }}>
              <div className="row" style={{ gap: 6 }}>
                <Sparkles size={15} color="#B8664D" />
                <strong style={{ fontSize: 13.5, letterSpacing: '0.02em' }}>Personalise this piece</strong>
              </div>
              {product.options.map((g) => (
                <div key={g.id} className="field">
                  <label>
                    {g.label}
                    {g.type === 'toggle' && (g.delta ?? 0) > 0 ? ` (+${formatINR(g.delta ?? 0)})` : ''}
                    {g.type === 'text' && (g.delta ?? 0) > 0 ? ` (+${formatINR(g.delta ?? 0)})` : ''}
                  </label>
                  {g.type === 'choice' && (
                    <div className="swatch-row">
                      {g.choices?.map((ch) => (
                        <button
                          key={ch.id}
                          type="button"
                          className={`choice-btn${selections[g.id] === ch.id ? ' active' : ''}`}
                          onClick={() => setSelections((prev) => ({ ...prev, [g.id]: ch.id }))}
                        >
                          {ch.swatch && <span className="swatch-dot" style={{ background: ch.swatch }} />}
                          <span>{ch.label}</span>
                          {ch.delta !== 0 && <span className="muted" style={{ fontSize: 12 }}>{ch.delta > 0 ? `+${formatINR(ch.delta)}` : formatINR(ch.delta)}</span>}
                        </button>
                      ))}
                    </div>
                  )}
                  {g.type === 'text' && (
                    <input
                      className="input"
                      maxLength={g.maxLength}
                      placeholder={g.placeholder || 'Optional note…'}
                      value={String(selections[g.id] ?? '')}
                      onChange={(e) => setSelections((prev) => ({ ...prev, [g.id]: e.target.value }))}
                    />
                  )}
                  {g.type === 'toggle' && (
                    <label className="row" style={{ cursor: 'pointer', fontSize: 14 }}>
                      <input
                        type="checkbox"
                        checked={Boolean(selections[g.id])}
                        onChange={(e) => setSelections((prev) => ({ ...prev, [g.id]: e.target.checked }))}
                      />
                      Add {g.label.toLowerCase()}
                    </label>
                  )}
                  {g.help && <span className="field-help">{g.help}</span>}
                </div>
              ))}
            </div>
          )}

          {/* Add to bag + Wishlist */}
          <div className="row wrap" style={{ gap: 10 }}>
            <select
              className="select"
              style={{ width: 82 }}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              aria-label="Quantity"
              disabled={product.stock === 0}
            >
              {Array.from({ length: Math.min(10, Math.max(1, product.stock)) }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ flex: 1, minWidth: 190 }}
              disabled={product.stock === 0 || adding}
              onClick={() => void handleAdd()}
            >
              {product.stock === 0 ? 'Sold out' : adding ? 'Adding…' : `Add to Bag · ${formatINR(unitPrice * qty)}`}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-lg"
              onClick={() => void toggle(product.id)}
              aria-label="Save piece"
            >
              <Heart size={18} fill={saved ? '#B8664D' : 'none'} color={saved ? '#B8664D' : 'currentColor'} />
            </button>
          </div>

          {/* Craft Passport & Direct Enquiry actions */}
          <div className="row wrap" style={{ gap: 10 }}>
            <Link to={`/passport/${product.slug}`} className="btn btn-outline btn-sm">
              <Compass size={15} /> View Craft Passport
            </Link>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setEnquiryOpen('custom_request')}>
              <Sparkles size={15} /> Request Bespoke Customisation
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEnquiryOpen('enquiry')}>
              <MessageSquare size={15} /> Ask the Maker
            </button>
          </div>

          {/* Specs */}
          <div className="card stack-sm" style={{ padding: 18 }}>
            <div className="row" style={{ fontSize: 13.5 }}><Truck size={15} color="#294B3B" /> Free standard shipping above ₹2,499 · Plastic-free packing</div>
            <div className="row" style={{ fontSize: 13.5 }}><ShieldCheck size={15} color="#294B3B" /> Authentic Craft Passport MR-CP-{String(product.id).padStart(4, '0')}</div>
            <hr className="divider" style={{ margin: '10px 0' }} />
            <div style={{ fontSize: 13.5 }}><strong>Materials:</strong> <span className="muted">{product.materials}</span></div>
            {product.dimensions && <div style={{ fontSize: 13.5 }}><strong>Dimensions:</strong> <span className="muted">{product.dimensions}</span></div>}
            {product.technique && <div style={{ fontSize: 13.5 }}><strong>Technique:</strong> <span className="muted">{product.technique}</span></div>}
            {product.care && <div style={{ fontSize: 13.5 }}><strong>Care:</strong> <span className="muted">{product.care}</span></div>}
          </div>
        </div>
      </div>

      {/* Story + Maker card */}
      <div className="editorial-split mt-6" style={{ paddingTop: 40, borderTop: '1px solid var(--line)' }}>
        <div className="stack">
          <span className="eyebrow">Story of the Piece</span>
          <h2 style={{ fontSize: '1.85rem' }}>How it is made</h2>
          {product.story.split('\n\n').map((para, i) => (
            <p key={i} className="muted" style={{ fontSize: 15.5, lineHeight: 1.75 }}>{para}</p>
          ))}
        </div>
        <Link to={`/makers/${product.makerDetail.slug}`} className="card row" style={{ gap: 18, alignItems: 'center' }}>
          <img
            src={product.makerDetail.portraitUrl}
            alt={product.makerDetail.displayName}
            style={{ width: 108, height: 132, objectFit: 'cover', borderRadius: 10, flexShrink: 0 }}
          />
          <div className="stack-sm">
            <span className="eyebrow">The Maker</span>
            <h3 style={{ fontSize: '1.35rem' }}>{product.makerDetail.displayName}</h3>
            <div className="muted" style={{ fontSize: 13 }}>{product.makerDetail.location} · {product.makerDetail.yearsExperience} years</div>
            <p className="muted" style={{ fontSize: 13.5 }}>{product.makerDetail.shortBio}</p>
          </div>
        </Link>
      </div>

      {/* Reviews */}
      <section className="mt-6" style={{ paddingTop: 40, borderTop: '1px solid var(--line)' }}>
        <div className="section-head">
          <div>
            <span className="eyebrow">Customer Voices</span>
            <h2>Reviews ({product.reviewSummary.count})</h2>
          </div>
          {product.reviewSummary.count > 0 && (
            <div className="row">
              <Star size={20} fill="#B8873D" stroke="#B8873D" />
              <strong className="serif" style={{ fontSize: '1.75rem' }}>{product.reviewSummary.average.toFixed(1)}</strong>
              <span className="muted">/ 5</span>
            </div>
          )}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18 }}>
          {product.reviews.map((r) => (
            <div key={r.id} className="card stack-sm" style={{ padding: 18 }}>
              <div className="row-between">
                <div className="row" style={{ gap: 2 }}>
                  {Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={13} fill="#B8873D" stroke="#B8873D" />)}
                </div>
                <span className="muted" style={{ fontSize: 12 }}>{formatDate(r.createdAt)}</span>
              </div>
              <strong style={{ fontSize: 14.5 }}>{r.title}</strong>
              <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6 }}>{r.body}</p>
              <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                {r.customerName} {r.verified && <span className="pill pill-forest" style={{ marginLeft: 6, padding: '2px 7px' }}>Verified</span>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Related */}
      {product.related.length > 0 && (
        <section className="mt-6" style={{ paddingTop: 40, borderTop: '1px solid var(--line)' }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: 20 }}>You may also like</h2>
          <div className="product-grid">
            {product.related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {enquiryOpen && (
        <EnquiryModal
          productId={product.id}
          productTitle={product.title}
          artisanId={product.makerDetail.id}
          makerName={product.makerDetail.displayName}
          defaultKind={enquiryOpen}
          onClose={() => setEnquiryOpen(null)}
        />
      )}
    </div>
  );
}
