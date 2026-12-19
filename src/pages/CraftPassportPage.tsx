import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Printer, ShieldCheck, CheckCircle2 } from 'lucide-react';
import type { CraftPassport } from '../../shared/types';
import { api } from '../lib/api';
import { formatDate, formatINR } from '../lib/format';

export function CraftPassportPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['passport', slug],
    queryFn: () => api<{ passport: CraftPassport }>(`/api/passport/${slug}`),
  });

  if (isLoading) return <div className="container section"><div className="skeleton" style={{ height: 480, maxWidth: 880, margin: '0 auto' }} /></div>;
  if (!data) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h3>Craft Passport not found</h3>
          <Link to="/shop" className="btn btn-primary mt-4">Explore Marketplace</Link>
        </div>
      </div>
    );
  }

  const p = data.passport;
  return (
    <div className="container section-sm">
      <div className="row-between no-print" style={{ maxWidth: 880, margin: '0 auto 20px' }}>
        <Link to={`/products/${p.product.slug}`} className="row muted" style={{ fontSize: 13.5 }}>
          <ArrowLeft size={15} /> Back to piece
        </Link>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
          <Printer size={14} /> Print Passport
        </button>
      </div>

      <article className="passport-shell">
        <div className="passport-banner">
          <div>
            <span className="eyebrow" style={{ color: '#E8B8A4' }}>MadeRoot Digital Craft Passport</span>
            <h1 style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.7rem)', marginTop: 8 }}>{p.product.title}</h1>
            <div className="row wrap mt-2" style={{ gap: 14, fontSize: 13.5, opacity: 0.88 }}>
              <span>{p.craft.name}</span>
              <span>·</span>
              <span className="row" style={{ gap: 4 }}><MapPin size={14} /> {p.maker.location}</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="row" style={{ justifyContent: 'flex-end', gap: 6, color: '#E8B8A4', fontSize: 12 }}>
              <ShieldCheck size={16} /> VERIFIED PROVENANCE
            </div>
            <div className="serif" style={{ fontSize: '1.5rem', marginTop: 4, letterSpacing: '0.06em' }}>{p.code}</div>
            <div style={{ fontSize: 12, opacity: 0.72 }}>Issued {formatDate(p.issuedAt)}</div>
          </div>
        </div>

        <div style={{ padding: '36px 40px' }} className="stack-lg">
          <div className="editorial-split" style={{ gap: 32 }}>
            <img src={p.product.image} alt={p.product.title} style={{ aspectRatio: '4/5', objectFit: 'cover', borderRadius: 'var(--radius)' }} />
            <div className="stack">
              <div>
                <span className="eyebrow">Piece Details</span>
                <p className="muted mt-2" style={{ lineHeight: 1.7 }}>{p.product.blurb}</p>
              </div>
              <div className="card-sand stack-sm" style={{ fontSize: 14 }}>
                <div><strong>Maker:</strong> <Link to={`/makers/${p.maker.slug}`} style={{ color: 'var(--forest)', textDecoration: 'underline' }}>{p.maker.displayName}</Link> ({p.maker.yearsExperience} yrs)</div>
                <div><strong>Origin:</strong> {p.maker.location}</div>
                <div><strong>Materials:</strong> {p.product.materials}</div>
                {p.product.dimensions && <div><strong>Dimensions:</strong> {p.product.dimensions}</div>}
                <div><strong>Price:</strong> {formatINR(p.product.price)}</div>
              </div>
              {p.maker.quote && (
                <blockquote className="serif" style={{ fontSize: '1.2rem', fontStyle: 'italic', color: 'var(--forest)', borderLeft: '3px solid var(--terra)', paddingLeft: 16 }}>
                  “{p.maker.quote}”
                </blockquote>
              )}
            </div>
          </div>

          <hr className="divider" />

          <div>
            <span className="eyebrow">Origin & Making Journey</span>
            <h2 style={{ fontSize: '1.6rem', margin: '6px 0 18px' }}>From raw material to your home</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              {p.provenance.map((step, i) => (
                <div key={i} className="card stack-sm" style={{ padding: 18 }}>
                  <div className="row" style={{ gap: 8, color: 'var(--forest)' }}>
                    <CheckCircle2 size={17} />
                    <strong style={{ fontSize: 13.5 }}>{i + 1}. {step.stage}</strong>
                  </div>
                  <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>{step.detail}</p>
                  <span style={{ fontSize: 11.5, color: 'var(--terra-dark)', fontWeight: 600 }}>{step.location}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="card-sand stack-sm">
              <span className="eyebrow">Technique</span>
              <p style={{ fontSize: 14, lineHeight: 1.65 }}>{p.product.technique || p.craft.tagline}</p>
            </div>
            <div className="card-sand stack-sm">
              <span className="eyebrow">Care Instructions</span>
              <p style={{ fontSize: 14, lineHeight: 1.65 }}>{p.product.care}</p>
            </div>
          </div>

          <div className="row-between wrap no-print" style={{ paddingTop: 8 }}>
            <Link to={`/makers/${p.maker.slug}`} className="btn btn-outline">Meet {p.maker.displayName}</Link>
            <Link to={`/products/${p.product.slug}`} className="btn btn-primary">Shop this piece</Link>
          </div>
        </div>
      </article>
    </div>
  );
}
