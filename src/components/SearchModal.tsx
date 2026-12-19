import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { api } from '../lib/api';

interface Suggestions {
  products: Array<{ slug: string; title: string; image: string; categoryName: string; blurb: string }>;
  makers: Array<{ slug: string; displayName: string; location: string; portraitUrl: string }>;
  categories: Array<{ slug: string; name: string; tagline: string }>;
}

export function SearchModal({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const [data, setData] = useState<Suggestions>({ products: [], makers: [], categories: [] });
  const nav = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (q.trim().length < 2) {
      setData({ products: [], makers: [], categories: [] });
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api<Suggestions>(`/api/search/suggestions?q=${encodeURIComponent(q.trim())}`);
        setData(res);
      } catch {
        /* ignore */
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    onClose();
    nav(`/shop?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className="search-overlay" onClick={onClose}>
      <div className="search-panel" onClick={(e) => e.stopPropagation()}>
        <form className="search-input-row" onSubmit={submit}>
          <Search size={19} className="muted" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search pieces, crafts, materials, or makers…"
          />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search">
            <X size={18} />
          </button>
        </form>
        <div className="search-results">
          {q.trim().length < 2 ? (
            <div style={{ padding: '14px 12px' }}>
              <p className="eyebrow" style={{ marginBottom: 10 }}>Popular searches</p>
              <div className="row wrap" style={{ gap: 8 }}>
                {['Ajrakh', 'Terracotta vase', 'Brass diya', 'Chikankari', 'Gond art', 'Journal', 'Jhumka'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="pill"
                    style={{ border: 'none', padding: '7px 14px', fontSize: 13 }}
                    onClick={() => setQ(term)}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="stack">
              {data.categories.length > 0 && (
                <div>
                  <div className="eyebrow" style={{ padding: '4px 10px' }}>Crafts</div>
                  {data.categories.map((c) => (
                    <Link key={c.slug} to={`/crafts/${c.slug}`} className="search-hit" onClick={onClose}>
                      <div>
                        <div style={{ fontWeight: 500 }}>{c.name}</div>
                        <div className="muted" style={{ fontSize: 12 }}>{c.tagline}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              {data.makers.length > 0 && (
                <div>
                  <div className="eyebrow" style={{ padding: '4px 10px' }}>Makers</div>
                  {data.makers.map((m) => (
                    <Link key={m.slug} to={`/makers/${m.slug}`} className="search-hit" onClick={onClose}>
                      <img src={m.portraitUrl} alt={m.displayName} />
                      <div>
                        <div style={{ fontWeight: 500 }}>{m.displayName}</div>
                        <div className="muted" style={{ fontSize: 12 }}>{m.location}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              {data.products.length > 0 && (
                <div>
                  <div className="eyebrow" style={{ padding: '4px 10px' }}>Pieces</div>
                  {data.products.map((p) => (
                    <Link key={p.slug} to={`/products/${p.slug}`} className="search-hit" onClick={onClose}>
                      <img src={p.image} alt={p.title} />
                      <div>
                        <div style={{ fontWeight: 500 }}>{p.title}</div>
                        <div className="muted" style={{ fontSize: 12 }}>{p.categoryName}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              {data.products.length === 0 && data.makers.length === 0 && data.categories.length === 0 && (
                <p className="muted" style={{ padding: 20, textAlign: 'center' }}>
                  No instant matches for “{q}”. Press Enter to search all pieces.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
