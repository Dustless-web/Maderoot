import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Category, MakerDetail, ProductSummary, StorySummary } from '../../shared/types';
import { api } from '../lib/api';
import { ProductCard } from '../components/ProductCard';

export function CraftsListPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api<{ categories: Category[] }>('/api/categories'),
  });

  return (
    <div className="container section-sm">
      <div className="section-head">
        <div>
          <span className="eyebrow">Craft Traditions</span>
          <h1 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.8rem)', marginTop: 6 }}>Living crafts of India</h1>
          <p>Explore thirteen heritage techniques, their materials, care traditions and contemporary makers.</p>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 22 }}>
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 320 }} />)
          : data?.categories.map((c) => (
              <Link key={c.slug} to={`/crafts/${c.slug}`} className="story-card">
                <img src={c.imageUrl} alt={c.name} style={{ aspectRatio: '4/3' }} loading="lazy" />
                <div className="story-card-body">
                  <span className="eyebrow">{c.productCount} handmade pieces</span>
                  <h3>{c.name}</h3>
                  <p>{c.tagline}</p>
                  <div className="row mt-2" style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--forest)' }}>
                    Explore tradition <ArrowRight size={14} />
                  </div>
                </div>
              </Link>
            ))}
      </div>
    </div>
  );
}

export function CraftDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['category', slug],
    queryFn: () =>
      api<{
        category: Category & { craftStory: string; technique: string; care: string };
        products: { items: ProductSummary[]; total: number };
        makers: MakerDetail[];
        stories: StorySummary[];
      }>(`/api/categories/${slug}`),
  });

  if (isLoading) return <div className="container section"><div className="skeleton" style={{ height: 320 }} /></div>;
  if (!data) return <div className="container section"><div className="empty-state"><h3>Craft tradition not found</h3><Link to="/crafts" className="btn btn-primary mt-4">All crafts</Link></div></div>;

  const { category, products, makers, stories } = data;
  return (
    <div className="container section-sm">
      <Link to="/crafts" className="row muted mb-4" style={{ fontSize: 13.5 }}><ArrowLeft size={15} /> All craft traditions</Link>
      <div className="editorial-split" style={{ marginBottom: 48 }}>
        <div className="stack">
          <span className="eyebrow">Craft Tradition</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>{category.name}</h1>
          <p style={{ fontSize: 18, color: 'var(--ink-soft)' }}>{category.tagline}</p>
          <p className="muted" style={{ lineHeight: 1.7 }}>{category.craftStory}</p>
          <div className="card-sand stack-sm">
            <div><strong style={{ fontSize: 13 }}>Technique:</strong> <span className="muted" style={{ fontSize: 13.5 }}>{category.technique}</span></div>
            <div><strong style={{ fontSize: 13 }}>Care:</strong> <span className="muted" style={{ fontSize: 13.5 }}>{category.care}</span></div>
          </div>
        </div>
        <img src={category.imageUrl} alt={category.name} style={{ aspectRatio: '4/4.3', objectFit: 'cover' }} />
      </div>

      {makers.length > 0 && (
        <section style={{ marginBottom: 48 }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: 18 }}>Makers in this tradition</h2>
          <div className="maker-grid">
            {makers.map((m) => (
              <Link key={m.slug} to={`/makers/${m.slug}`} className="maker-card">
                <img src={m.portraitUrl} alt={m.displayName} />
                <div className="maker-card-body">
                  <h3>{m.displayName}</h3>
                  <div className="muted" style={{ fontSize: 12.5 }}>{m.location} · {m.yearsExperience} yrs</div>
                  <p>{m.shortBio}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="section-head">
          <h2>Pieces in {category.name} ({products.total})</h2>
          <Link to={`/shop?category=${category.slug}`} className="btn btn-outline btn-sm">Open in marketplace</Link>
        </div>
        <div className="product-grid">
          {products.items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {stories.length > 0 && (
        <section style={{ marginTop: 48 }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: 18 }}>Related journal stories</h2>
          <div className="story-grid">
            {stories.map((s) => (
              <Link key={s.slug} to={`/journal/${s.slug}`} className="story-card">
                <img src={s.coverImage} alt={s.title} />
                <div className="story-card-body">
                  <h3>{s.title}</h3>
                  <p>{s.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
