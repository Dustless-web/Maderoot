import { Link } from 'react-router-dom';
import { Heart, Star, Sparkles } from 'lucide-react';
import type { ProductSummary } from '../../shared/types';
import { formatINR } from '../lib/format';
import { useWishlist } from '../lib/wishlist';

export function ProductCard({ product }: { product: ProductSummary }) {
  const { has, toggle } = useWishlist();
  const saved = has(product.id);

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link to={`/products/${product.slug}`} aria-label={product.title}>
          <img src={product.image} alt={product.imageAlt || product.title} loading="lazy" />
        </Link>
        <div className="card-badges">
          {product.featured && <span className="pill pill-terra">Editor’s pick</span>}
          {product.customizable && (
            <span className="pill pill-white">
              <Sparkles size={10} /> Customisable
            </span>
          )}
          {product.stock === 0 && <span className="pill pill-danger">Sold out</span>}
          {product.stock > 0 && product.madeToOrder && <span className="pill pill-forest">Made to order</span>}
        </div>
        <button
          type="button"
          className={`wish-btn${saved ? ' active' : ''}`}
          onClick={() => void toggle(product.id)}
          aria-label={saved ? 'Remove from saved pieces' : 'Save piece'}
        >
          <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-card-body">
        <div className="product-card-meta">
          <span>{product.category.name}</span>
          {product.reviewCount > 0 && (
            <span className="rating-pill">
              <Star size={12} fill="#B8873D" stroke="#B8873D" /> {product.rating.toFixed(1)}
            </span>
          )}
        </div>
        <Link to={`/products/${product.slug}`} className="product-card-title">
          {product.title}
        </Link>
        <Link to={`/makers/${product.maker.slug}`} className="product-card-maker">
          {product.maker.displayName} · {product.maker.location}
        </Link>
        <div className="product-card-foot">
          <span className="price">{formatINR(product.price)}</span>
          <Link to={`/passport/${product.slug}`} className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
            Passport
          </Link>
        </div>
      </div>
    </article>
  );
}
