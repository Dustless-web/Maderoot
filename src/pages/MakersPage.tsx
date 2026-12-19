import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, MessageSquare } from 'lucide-react';
import type { MakerDetail, ProductSummary, StorySummary } from '../../shared/types';
import { api } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import { EnquiryModal } from '../components/EnquiryModal';

export function MakersListPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['makers'],
    queryFn: () => api<{ makers: MakerDetail[] }>('/api/makers'),
  });

  return (
    <div className="container section-sm">
      <div className="section-head">
        <div>
          <span className="eyebrow">Artisan Directory</span>
          <h1 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.8rem)', marginTop: 6 }}>Meet our makers</h1>
          <p>Every piece on MadeRoot is crafted by a named artisan or cooperative working in their own region.</p>
        </div>
        <Link to="/become-a-maker" className="btn btn-primary btn-sm">Join as a Maker</Link>
      </div>

      <div className="maker-grid">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 340 }} />)
          : data?.makers.map((m) => (
              <Link key={m.slug} to={`/makers/${m.slug}`} className="maker-card">
                <img src={m.portraitUrl} alt={m.displayName} loading="lazy" />
                <div className="maker-card-body">
                  <span className="eyebrow">{m.craftName}</span>
                  <h3>{m.displayName}</h3>
                  <div className="muted row" style={{ fontSize: 12.5, gap: 4 }}>
                    <MapPin size={12} /> {m.location} · {m.yearsExperience} yrs
                  </div>
                  <p>{m.shortBio}</p>
                  <div className="muted mt-2" style={{ fontSize: 12, fontWeight: 500 }}>
                    {m.productCount ?? 0} pieces available
                  </div>
                </div>
              </Link>
            ))}
      </div>
    </div>
  );
}

export function MakerDetailPage() {
  const { slug } = useParams();
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['maker', slug],
    queryFn: () => api<{ maker: MakerDetail; products: { items: ProductSummary[] }; stories: StorySummary[] }>(`/api/makers/${slug}`),
  });

  if (isLoading) return <div className="container section"><div className="skeleton" style={{ height: 340 }} /></div>;
  if (!data) return <div className="container section"><div className="empty-state"><h3>Maker not found</h3><Link to="/makers" className="btn btn-primary mt-4">All makers</Link></div></div>;

  const { maker, products, stories } = data;
  return (
    <div className="container section-sm">
      <Link to="/makers" className="row muted mb-4" style={{ fontSize: 13.5 }}><ArrowLeft size={15} /> All makers</Link>

      <div className="editorial-split" style={{ marginBottom: 48 }}>
        <img src={maker.portraitUrl} alt={maker.displayName} style={{ aspectRatio: '4/5', objectFit: 'cover', maxHeight: 540 }} />
        <div className="stack">
          <span className="eyebrow">{maker.craftName} · {maker.yearsExperience} years experience</span>
          <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)' }}>{maker.displayName}</h1>
          <div className="row muted" style={{ fontSize: 14 }}><MapPin size={15} /> {maker.location}</div>
          {maker.quote && (
            <blockquote className="serif" style={{ fontSize: '1.35rem', fontStyle: 'italic', color: 'var(--forest)', borderLeft: '3px solid var(--terra)', paddingLeft: 18, margin: '8px 0' }}>
              “{maker.quote}”
            </blockquote>
          )}
          <div className="stack-sm muted" style={{ lineHeight: 1.75 }}>
            {maker.story.split('\n\n').map((para, i) => <p key={i}>{para}</p>)}
          </div>
          {maker.philosophy && (
            <div className="card-sand" style={{ fontSize: 14 }}>
              <strong>Studio philosophy:</strong> {maker.philosophy}
            </div>
          )}
          <div className="row wrap mt-2">
            <button type="button" className="btn btn-primary" onClick={() => setEnquiryOpen(true)}>
              <MessageSquare size={16} /> Enquire / Commission Custom Piece
            </button>
            <Link to={`/crafts/${maker.craftSlug}`} className="btn btn-outline">About {maker.craftName}</Link>
          </div>
        </div>
      </div>

      {maker.workshopUrl && (
        <div style={{ marginBottom: 48 }}>
          <img src={maker.workshopUrl} alt={`${maker.displayName}'s workshop`} style={{ width: '100%', maxHeight: 420, objectFit: 'cover', borderRadius: 'var(--radius-lg)' }} />
        </div>
      )}

      <section>
        <h2 style={{ fontSize: '1.85rem', marginBottom: 20 }}>Pieces by {maker.displayName} ({products.items.length})</h2>
        <div className="product-grid">
          {products.items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {stories.length > 0 && (
        <section style={{ marginTop: 48 }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: 18 }}>Featured in the Journal</h2>
          <div className="story-grid">
            {stories.map((s) => (
              <Link key={s.slug} to={`/journal/${s.slug}`} className="story-card">
                <img src={s.coverImage} alt={s.title} />
                <div className="story-card-body"><h3>{s.title}</h3><p>{s.excerpt}</p></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {enquiryOpen && (
        <EnquiryModal
          artisanId={maker.id}
          makerName={maker.displayName}
          defaultKind="custom_request"
          onClose={() => setEnquiryOpen(false)}
        />
      )}
    </div>
  );
}
