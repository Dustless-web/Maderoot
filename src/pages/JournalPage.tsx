import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import type { ProductSummary, StoryDetail, StorySummary } from '../../shared/types';
import { api } from '../lib/api';
import { formatDate } from '../lib/format';
import { ProductCard } from '../components/ProductCard';

export function JournalListPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['stories'],
    queryFn: () => api<{ stories: StorySummary[] }>('/api/stories'),
  });

  return (
    <div className="container section-sm">
      <div className="section-head">
        <div>
          <span className="eyebrow">The MadeRoot Journal</span>
          <h1 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.8rem)', marginTop: 6 }}>Stories from the workshop</h1>
          <p>Long-form dispatches on natural dye, wood-fired clay, slow weaving and the makers keeping them alive.</p>
        </div>
      </div>

      <div className="story-grid">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 320 }} />)
          : data?.stories.map((s) => (
              <Link key={s.slug} to={`/journal/${s.slug}`} className="story-card">
                <img src={s.coverImage} alt={s.title} loading="lazy" />
                <div className="story-card-body">
                  <span className="eyebrow">{s.categoryName || 'Journal'} · {s.readTime} min read</span>
                  <h3>{s.title}</h3>
                  <p>{s.excerpt}</p>
                  <span className="muted mt-2" style={{ fontSize: 12 }}>{formatDate(s.publishedAt)}</span>
                </div>
              </Link>
            ))}
      </div>
    </div>
  );
}

export function JournalDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['story', slug],
    queryFn: () => api<{ story: StoryDetail; related: StorySummary[]; products: ProductSummary[] }>(`/api/stories/${slug}`),
  });

  if (isLoading) return <div className="container section"><div className="skeleton" style={{ height: 380 }} /></div>;
  if (!data) return <div className="container section"><div className="empty-state"><h3>Story not found</h3><Link to="/journal" className="btn btn-primary mt-4">Back to journal</Link></div></div>;

  const { story, related, products } = data;
  return (
    <div className="container section-sm">
      <article style={{ maxWidth: 780, margin: '0 auto' }}>
        <Link to="/journal" className="row muted mb-4" style={{ fontSize: 13.5 }}><ArrowLeft size={15} /> Back to journal</Link>
        <span className="eyebrow">{story.categoryName || 'Journal'} · {story.readTime} min read · {formatDate(story.publishedAt)}</span>
        <h1 style={{ fontSize: 'clamp(2rem, 4.2vw, 3.2rem)', margin: '10px 0 14px' }}>{story.title}</h1>
        <p className="muted" style={{ fontSize: 18, lineHeight: 1.6, marginBottom: 24 }}>{story.excerpt}</p>
        <img src={story.coverImage} alt={story.title} style={{ width: '100%', borderRadius: 'var(--radius-lg)', marginBottom: 32 }} />

        <div className="stack-lg" style={{ fontSize: 16.5, lineHeight: 1.8 }}>
          {story.body.map((b, i) => {
            if (b.type === 'heading') return <h2 key={i} style={{ fontSize: '1.65rem', marginTop: 12 }}>{b.text}</h2>;
            if (b.type === 'quote') {
              return (
                <blockquote
                  key={i}
                  className="serif"
                  style={{ fontSize: '1.45rem', fontStyle: 'italic', color: 'var(--forest)', borderLeft: '3px solid var(--terra)', paddingLeft: 20, margin: '10px 0' }}
                >
                  “{b.text}”
                </blockquote>
              );
            }
            if (b.type === 'image' && b.url) {
              return (
                <figure key={i} style={{ margin: '10px 0' }}>
                  <img src={b.url} alt={b.caption || story.title} style={{ width: '100%', borderRadius: 'var(--radius)' }} />
                  {b.caption && <figcaption className="muted mt-2" style={{ fontSize: 13, textAlign: 'center' }}>{b.caption}</figcaption>}
                </figure>
              );
            }
            return <p key={i}>{b.text}</p>;
          })}
        </div>

        {story.makerSlug && story.makerName && (
          <div className="card-sand mt-6 row-between wrap">
            <div>
              <span className="eyebrow">Featured Maker</span>
              <h3 style={{ fontSize: '1.3rem', marginTop: 4 }}>{story.makerName}</h3>
            </div>
            <Link to={`/makers/${story.makerSlug}`} className="btn btn-primary btn-sm">Visit maker studio</Link>
          </div>
        )}
      </article>

      {products.length > 0 && (
        <section className="mt-6" style={{ paddingTop: 32, borderTop: '1px solid var(--line)' }}>
          <h2 style={{ fontSize: '1.65rem', marginBottom: 18 }}>Pieces from this craft</h2>
          <div className="product-grid">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-6" style={{ paddingTop: 32, borderTop: '1px solid var(--line)' }}>
          <h2 style={{ fontSize: '1.65rem', marginBottom: 18 }}>More from the journal</h2>
          <div className="story-grid">
            {related.map((r) => (
              <Link key={r.slug} to={`/journal/${r.slug}`} className="story-card">
                <img src={r.coverImage} alt={r.title} />
                <div className="story-card-body"><h3>{r.title}</h3><p>{r.excerpt}</p></div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
