import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Compass, HeartHandshake } from 'lucide-react';
import type { ProductSummary, StorySummary, MakerDetail } from '../../shared/types';
import { api } from '../lib/api';
import { ProductCard } from '../components/ProductCard';

interface HomeData {
  featured: ProductSummary[];
  categories: Array<{
    id: number;
    slug: string;
    name: string;
    tagline: string;
    productCount: number;
    heroImage: string;
  }>;
  makers: MakerDetail[];
  stories: StorySummary[];
  stats: {
    products: number;
    makers: number;
    categories: number;
    stories: number;
    reviews: number;
    averageRating: number;
  };
}

export function HomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['home'],
    queryFn: () => api<HomeData>('/api/home'),
  });

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <img src="/images/editorial/hero-workshop.webp" alt="Artisan hands shaping clay on a sunlit potter's wheel" className="hero-img" />
        <div className="hero-scrim" />
        <div className="container">
          <div className="hero-content">
            <span className="eyebrow" style={{ color: '#E8B8A4' }}>Made by hand · Rooted in stories</span>
            <h1>Everyday objects with a maker’s handprint.</h1>
            <p>
              Discover ceramics, handloom weaves, carved wood, brassware and folk art made in small batches by independent artisans across India — every piece paired with its Craft Passport.
            </p>
            <div className="hero-actions">
              <Link to="/shop" className="btn btn-terra btn-lg">
                Explore Marketplace <ArrowRight size={17} />
              </Link>
              <Link to="/makers" className="btn btn-lg" style={{ background: 'rgba(250,247,240,0.14)', color: '#FAF7F0', border: '1px solid rgba(250,247,240,0.34)' }}>
                Meet the Makers
              </Link>
            </div>
            {data && (
              <div className="hero-stats">
                <div className="hero-stat"><strong>{data.stats.products}</strong><span>Handmade pieces</span></div>
                <div className="hero-stat"><strong>{data.stats.makers}</strong><span>Verified artisans</span></div>
                <div className="hero-stat"><strong>{data.stats.categories}</strong><span>Craft traditions</span></div>
                <div className="hero-stat"><strong>{data.stats.averageRating} ★</strong><span>{data.stats.reviews} reviews</span></div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Values strip */}
      <section style={{ background: 'var(--sand)', borderBottom: '1px solid var(--line)', padding: '24px 0' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
          <div className="row" style={{ gap: 12 }}>
            <Compass size={22} color="#294B3B" />
            <div><strong style={{ fontSize: 14 }}>Craft Passport</strong><div className="muted" style={{ fontSize: 12.5 }}>Provenance for every piece</div></div>
          </div>
          <div className="row" style={{ gap: 12 }}>
            <Sparkles size={22} color="#B8664D" />
            <div><strong style={{ fontSize: 14 }}>Made to Order</strong><div className="muted" style={{ fontSize: 12.5 }}>Custom finishes, sizes & notes</div></div>
          </div>
          <div className="row" style={{ gap: 12 }}>
            <HeartHandshake size={22} color="#294B3B" />
            <div><strong style={{ fontSize: 14 }}>Direct to Artisans</strong><div className="muted" style={{ fontSize: 12.5 }}>Enquire or commission directly</div></div>
          </div>
          <div className="row" style={{ gap: 12 }}>
            <ShieldCheck size={22} color="#B8873D" />
            <div><strong style={{ fontSize: 14 }}>Plastic-Free Packing</strong><div className="muted" style={{ fontSize: 12.5 }}>Wrapped carefully in kraft & cloth</div></div>
          </div>
        </div>
      </section>

      {/* Craft index */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Explore by Tradition</span>
              <h2>Thirteen living crafts</h2>
              <p>From river clay in Kutch and Madurai handlooms to Jaipur meenakari and Gond forests.</p>
            </div>
            <Link to="/crafts" className="btn btn-outline btn-sm">View all crafts <ArrowRight size={15} /></Link>
          </div>
          <div className="craft-strip">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 190 }} />)
              : data?.categories.map((c) => (
                  <Link key={c.slug} to={`/crafts/${c.slug}`} className="craft-tile">
                    <div className="craft-tile-img">
                      <img src={c.heroImage} alt={c.name} loading="lazy" />
                    </div>
                    <div className="craft-tile-info">
                      <strong>{c.name}</strong>
                      <span>{c.productCount} pieces</span>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* Featured pieces */}
      <section className="section" style={{ background: 'var(--surface)', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Curated Edit</span>
              <h2>Featured handmade pieces</h2>
              <p>Chosen by our curation team for honest materials, slow finishing and lasting utility.</p>
            </div>
            <Link to="/shop" className="btn btn-primary btn-sm">Shop all {data?.stats.products ?? ''} pieces <ArrowRight size={15} /></Link>
          </div>
          <div className="product-grid">
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '4/5' }} />)
              : data?.featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* Editorial story band */}
      <section className="section">
        <div className="container">
          <div className="editorial-split">
            <img src="/images/editorial/crafted-still-life.webp" alt="Terracotta vase, hammered brass bowl, block-printed cloth, woven basket and handmade paper journal" />
            <div className="stack">
              <span className="eyebrow">Our Philosophy</span>
              <h2 style={{ fontSize: 'clamp(1.85rem, 3vw, 2.6rem)' }}>Every handmade piece holds an afternoon, a region and a name.</h2>
              <p className="muted" style={{ fontSize: 16, lineHeight: 1.7 }}>
                MadeRoot exists to slow down how we choose objects for our homes. Instead of anonymous inventory, each listing connects directly to the maker’s studio — complete with materials, technique, care notes and a digital Craft Passport you can keep or print.
              </p>
              <div className="row wrap mt-2">
                <Link to="/journal" className="btn btn-primary">Read the Journal</Link>
                <Link to="/become-a-maker" className="btn btn-outline">Apply as a Maker</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Makers */}
      <section className="section" style={{ background: 'var(--sand)', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">The Hands Behind</span>
              <h2>Meet our makers</h2>
              <p>Independent studios, family workshops and women-led collectives across the country.</p>
            </div>
            <Link to="/makers" className="btn btn-outline btn-sm">All makers <ArrowRight size={15} /></Link>
          </div>
          <div className="maker-grid">
            {data?.makers.map((m) => (
              <Link key={m.slug} to={`/makers/${m.slug}`} className="maker-card">
                <img src={m.portraitUrl} alt={m.displayName} loading="lazy" />
                <div className="maker-card-body">
                  <span className="eyebrow">{m.craftName}</span>
                  <h3>{m.displayName}</h3>
                  <div className="muted" style={{ fontSize: 12.5 }}>{m.location} · {m.yearsExperience} yrs</div>
                  <p>{m.shortBio}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Journal */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">The MadeRoot Journal</span>
              <h2>Field notes from the studio</h2>
            </div>
            <Link to="/journal" className="btn btn-outline btn-sm">All stories <ArrowRight size={15} /></Link>
          </div>
          <div className="story-grid">
            {data?.stories.map((s) => (
              <Link key={s.slug} to={`/journal/${s.slug}`} className="story-card">
                <img src={s.coverImage} alt={s.title} loading="lazy" />
                <div className="story-card-body">
                  <span className="eyebrow">{s.categoryName || 'Journal'} · {s.readTime} min read</span>
                  <h3>{s.title}</h3>
                  <p>{s.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
