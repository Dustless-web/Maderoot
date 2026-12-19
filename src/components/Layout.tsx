import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState, type ReactNode } from 'react';
import { Search, ShoppingBag, Heart, User, Menu, X, Compass, ShieldCheck, Palette } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useCart } from '../lib/cart';
import { useWishlist } from '../lib/wishlist';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { CartDrawer } from './CartDrawer';
import { SearchModal } from './SearchModal';

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { cart, setOpen } = useCart();
  const { ids } = useWishlist();
  const toast = useToast();
  const nav = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [newsEmail, setNewsEmail] = useState('');
  const [newsBusy, setNewsBusy] = useState(false);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsEmail.trim()) return;
    setNewsBusy(true);
    try {
      const res = await api<{ message: string }>('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: newsEmail.trim(), source: 'footer' }),
      });
      toast.push(res.message);
      setNewsEmail('');
    } catch (err: any) {
      toast.push(err?.message || 'Could not subscribe.', 'error');
    } finally {
      setNewsBusy(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.push('Signed out.');
    nav('/');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <div className="announce-bar">
        Complimentary standard shipping over ₹2,499 &nbsp;·&nbsp; Every piece is handmade by independent artisans &nbsp;·&nbsp; Demo checkout (no real payments)
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label="MadeRoot home">
            <img src="/favicon.svg" alt="" width={30} height={30} />
            <span>MadeRoot</span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/shop">Marketplace</NavLink>
            <NavLink to="/crafts">Crafts</NavLink>
            <NavLink to="/makers">Makers</NavLink>
            <NavLink to="/journal">Journal</NavLink>
            <NavLink to="/become-a-maker">Become a Maker</NavLink>
          </nav>

          <div className="header-actions">
            <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search marketplace">
              <Search size={19} />
            </button>
            <Link to="/account?tab=wishlist" className="icon-btn" aria-label="Saved pieces">
              <Heart size={19} />
              {ids.size > 0 && <span className="badge-dot">{ids.size}</span>}
            </Link>
            <button type="button" className="icon-btn" onClick={() => setOpen(true)} aria-label="Shopping bag">
              <ShoppingBag size={19} />
              {cart.totals.itemCount > 0 && <span className="badge-dot">{cart.totals.itemCount}</span>}
            </button>

            {user ? (
              <div className="row" style={{ gap: 6, marginLeft: 4 }}>
                {user.role === 'artisan' && (
                  <Link to="/studio" className="btn btn-sm btn-outline" title="Artisan Studio">
                    <Palette size={14} /> Studio
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link to="/admin" className="btn btn-sm btn-outline" title="Admin Dashboard">
                    <ShieldCheck size={14} /> Admin
                  </Link>
                )}
                <Link to="/account" className="btn btn-sm btn-primary">
                  <Compass size={14} /> My Roots
                </Link>
              </div>
            ) : (
              <Link to="/login" className="btn btn-sm btn-primary" style={{ marginLeft: 4 }}>
                <User size={14} /> Sign in
              </Link>
            )}

            <button
              type="button"
              className="icon-btn mobile-only"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="mobile-drawer">
            <Link to="/shop" onClick={() => setMenuOpen(false)}>Marketplace</Link>
            <Link to="/crafts" onClick={() => setMenuOpen(false)}>Crafts</Link>
            <Link to="/makers" onClick={() => setMenuOpen(false)}>Makers</Link>
            <Link to="/journal" onClick={() => setMenuOpen(false)}>Journal</Link>
            <Link to="/become-a-maker" onClick={() => setMenuOpen(false)}>Become a Maker</Link>
            {user ? (
              <>
                <Link to="/account" onClick={() => setMenuOpen(false)}>My Roots</Link>
                {user.role === 'artisan' && <Link to="/studio" onClick={() => setMenuOpen(false)}>Artisan Studio</Link>}
                {user.role === 'admin' && <Link to="/admin" onClick={() => setMenuOpen(false)}>Admin Dashboard</Link>}
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>Sign out</button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)}>Sign in</Link>
            )}
          </div>
        )}
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="row" style={{ gap: 10, marginBottom: 12 }}>
                <img src="/favicon.svg" alt="" width={28} height={28} />
                <span className="serif" style={{ fontSize: '1.45rem', color: '#FAF7F0' }}>MadeRoot</span>
              </div>
              <p style={{ fontSize: 14, color: 'rgba(232,223,210,0.78)', maxWidth: '34ch', lineHeight: 1.6 }}>
                Made by hand. Rooted in stories. Connecting independent artisans with people who cherish craft traditions, honest materials and maker provenance.
              </p>
            </div>
            <div>
              <h4>Discover</h4>
              <Link to="/shop">All Handmade Pieces</Link>
              <Link to="/crafts">Craft Traditions</Link>
              <Link to="/makers">Meet the Makers</Link>
              <Link to="/journal">The Journal</Link>
            </div>
            <div>
              <h4>Community</h4>
              <Link to="/become-a-maker">Become a Maker</Link>
              <Link to="/account">My Roots</Link>
              <Link to="/studio">Artisan Studio</Link>
              <Link to="/admin">Admin Dashboard</Link>
            </div>
            <div>
              <h4>Letters from the Root</h4>
              <p style={{ fontSize: 13.5, color: 'rgba(232,223,210,0.72)', marginBottom: 12 }}>
                One thoughtful note a month about new craft releases and maker stories.
              </p>
              <form onSubmit={handleNewsletter} className="row" style={{ gap: 8 }}>
                <input
                  type="email"
                  required
                  value={newsEmail}
                  onChange={(e) => setNewsEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input"
                  style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.18)', color: '#FAF7F0' }}
                />
                <button type="submit" disabled={newsBusy} className="btn btn-terra btn-sm">
                  {newsBusy ? '…' : 'Join'}
                </button>
              </form>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} MadeRoot. Demo marketplace — no real payments are processed.</span>
            <span>Express 5 + SQLite + React 19 · Local asset library</span>
          </div>
        </div>
      </footer>

      <CartDrawer />
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </div>
  );
}
