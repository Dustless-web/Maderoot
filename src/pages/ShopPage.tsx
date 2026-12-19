import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import type { ProductSummary } from '../../shared/types';
import { api } from '../lib/api';
import { formatINR } from '../lib/format';
import { ProductCard } from '../components/ProductCard';

interface ShopResponse {
  items: ProductSummary[];
  total: number;
  page: number;
  pages: number;
  limit: number;
  facets: {
    categories: Array<{ slug: string; name: string; count: number }>;
    makers: Array<{ slug: string; displayName: string; count: number }>;
    price: { min: number; max: number };
    inStock: number;
    madeToOrder: number;
  };
}

export function ShopPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const maker = params.get('maker') || '';
  const maxPrice = params.get('maxPrice') || '';
  const inStock = params.get('inStock') === 'true';
  const madeToOrder = params.get('madeToOrder') === 'true';
  const sort = params.get('sort') || 'featured';
  const page = Number(params.get('page') || 1);

  const queryStr = params.toString();
  const { data, isLoading } = useQuery({
    queryKey: ['products', queryStr],
    queryFn: () => api<ShopResponse>(`/api/products?${queryStr}`),
  });

  const updateParam = (key: string, val: string | null) => {
    const next = new URLSearchParams(params);
    if (!val) next.delete(key);
    else next.set(key, val);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const resetAll = () => setParams(new URLSearchParams());

  const activeFilters = [
    q && { key: 'q', label: `“${q}”` },
    category && { key: 'category', label: data?.facets.categories.find((c) => c.slug === category)?.name || category },
    maker && { key: 'maker', label: data?.facets.makers.find((m) => m.slug === maker)?.displayName || maker },
    maxPrice && { key: 'maxPrice', label: `Under ${formatINR(Number(maxPrice))}` },
    inStock && { key: 'inStock', label: 'In stock only' },
    madeToOrder && { key: 'madeToOrder', label: 'Made to order' },
  ].filter(Boolean) as Array<{ key: string; label: string }>;

  return (
    <div className="container section-sm">
      <div className="section-head" style={{ marginBottom: 24 }}>
        <div>
          <span className="eyebrow">Marketplace</span>
          <h1 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.75rem)', marginTop: 6 }}>
            {category ? data?.facets.categories.find((c) => c.slug === category)?.name || 'Handmade Pieces' : 'All Handmade Pieces'}
          </h1>
          <p>{data ? `${data.total} pieces crafted across India` : 'Loading marketplace…'}</p>
        </div>
        <div className="row wrap">
          <input
            className="input"
            style={{ width: 220 }}
            placeholder="Search pieces or materials…"
            value={q}
            onChange={(e) => updateParam('q', e.target.value || null)}
          />
          <select className="select" style={{ width: 185 }} value={sort} onChange={(e) => updateParam('sort', e.target.value)}>
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="row wrap mb-4" style={{ gap: 8 }}>
          {activeFilters.map((f) => (
            <button
              key={f.key}
              type="button"
              className="pill pill-forest"
              style={{ border: 'none', padding: '6px 12px', fontSize: 12.5 }}
              onClick={() => updateParam(f.key, null)}
            >
              {f.label} <X size={13} />
            </button>
          ))}
          <button type="button" className="btn btn-ghost btn-sm" onClick={resetAll}>Clear all</button>
        </div>
      )}

      <div className="shop-layout">
        <aside className="filter-panel">
          <div className="row" style={{ gap: 8 }}>
            <SlidersHorizontal size={16} />
            <strong style={{ fontSize: 14 }}>Filter catalogue</strong>
          </div>

          <div className="filter-group">
            <h4>Craft tradition</h4>
            <div className="filter-list">
              <button
                type="button"
                className={`filter-chip-btn${!category ? ' active' : ''}`}
                onClick={() => updateParam('category', null)}
              >
                <span>All crafts</span>
                <span className="muted">{data?.total ?? ''}</span>
              </button>
              {data?.facets.categories.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  className={`filter-chip-btn${category === c.slug ? ' active' : ''}`}
                  onClick={() => updateParam('category', category === c.slug ? null : c.slug)}
                >
                  <span>{c.name}</span>
                  <span className="muted">{c.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Availability</h4>
            <div className="stack-sm">
              <label className="row" style={{ fontSize: 13.5, cursor: 'pointer' }}>
                <input type="checkbox" checked={inStock} onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : null)} />
                In stock ready to ship
              </label>
              <label className="row" style={{ fontSize: 13.5, cursor: 'pointer' }}>
                <input type="checkbox" checked={madeToOrder} onChange={(e) => updateParam('madeToOrder', e.target.checked ? 'true' : null)} />
                Made to order
              </label>
            </div>
          </div>

          <div className="filter-group">
            <h4>Max price</h4>
            <select className="select" value={maxPrice} onChange={(e) => updateParam('maxPrice', e.target.value || null)}>
              <option value="">Any price</option>
              <option value="1000">Under ₹1,000</option>
              <option value="2500">Under ₹2,500</option>
              <option value="5000">Under ₹5,000</option>
              <option value="10000">Under ₹10,000</option>
            </select>
          </div>

          <div className="filter-group">
            <h4>Maker</h4>
            <select className="select" value={maker} onChange={(e) => updateParam('maker', e.target.value || null)}>
              <option value="">All makers</option>
              {data?.facets.makers.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.displayName} ({m.count})
                </option>
              ))}
            </select>
          </div>
        </aside>

        <div>
          {isLoading ? (
            <div className="product-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              {Array.from({ length: 9 }).map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '4/5' }} />)}
            </div>
          ) : data && data.items.length > 0 ? (
            <>
              <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))' }}>
                {data.items.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>

              {data.pages > 1 && (
                <div className="row" style={{ justifyContent: 'center', marginTop: 32, gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', String(page - 1))}
                  >
                    Previous
                  </button>
                  <span className="muted" style={{ fontSize: 13.5, padding: '0 10px' }}>
                    Page {data.page} of {data.pages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={page >= data.pages}
                    onClick={() => updateParam('page', String(page + 1))}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <h3>No pieces match those filters</h3>
              <p className="muted mt-2">Try widening your search or clearing a filter.</p>
              <button type="button" className="btn btn-primary btn-sm mt-4" onClick={resetAll}>Reset filters</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
