import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { clearGuestCart, readGuestCart, useCart } from '../lib/cart';
import { useToast } from '../lib/toast';
import type { ArtisanApplication, Category } from '../../shared/types';
import { statusPillClass, humanStatus, formatDate } from '../lib/format';

export function LoginPage() {
  const { login } = useAuth();
  const { refresh: refreshCart } = useCart();
  const toast = useToast();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const { data: demos } = useQuery({
    queryKey: ['demo-accounts'],
    queryFn: () =>
      api<{ enabled: boolean; password: string; accounts: Array<{ role: string; label: string; email: string; name: string; description: string }> }>('/api/auth/demo-accounts'),
  });

  const submit = async (em: string, pw: string) => {
    setBusy(true);
    try {
      const guest = readGuestCart();
      const user = await login(em, pw, guest);
      clearGuestCart();
      await refreshCart();
      toast.push(`Welcome back, ${user.name}!`);
      if (next !== '/') nav(next);
      else if (user.role === 'admin') nav('/admin');
      else if (user.role === 'artisan') nav('/studio');
      else nav('/account');
    } catch (err: any) {
      toast.push(err?.message || 'Sign in failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container section">
      <div style={{ maxWidth: 500, margin: '0 auto' }} className="card stack">
        <div>
          <span className="eyebrow">Welcome back</span>
          <h1 style={{ fontSize: '2rem', marginTop: 4 }}>Sign in to MadeRoot</h1>
        </div>

        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            void submit(email, password);
          }}
        >
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary">{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>

        <p className="muted" style={{ fontSize: 13.5, textAlign: 'center' }}>
          New to MadeRoot? <Link to="/register" style={{ color: 'var(--forest)', fontWeight: 600 }}>Create an account</Link>
        </p>

        {demos?.enabled && demos.accounts.length > 0 && (
          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 18 }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>Demo accounts (one-click sign in)</div>
            <div className="stack-sm">
              {demos.accounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  className="card-sand"
                  disabled={busy}
                  onClick={() => void submit(acc.email, demos.password)}
                  style={{ textAlign: 'left', padding: '12px 14px', cursor: 'pointer' }}
                >
                  <div className="row-between">
                    <strong style={{ fontSize: 14 }}>{acc.label}: {acc.name}</strong>
                    <span className="pill pill-forest">Sign in</span>
                  </div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{acc.description}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const { refresh: refreshCart } = useCart();
  const toast = useToast();
  const nav = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const guest = readGuestCart();
      await register(name, email, password, guest);
      clearGuestCart();
      await refreshCart();
      toast.push('Your MadeRoot account is ready!');
      nav('/account');
    } catch (err: any) {
      toast.push(err?.message || 'Registration failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container section">
      <div style={{ maxWidth: 460, margin: '0 auto' }} className="card stack">
        <div>
          <span className="eyebrow">Join MadeRoot</span>
          <h1 style={{ fontSize: '2rem', marginTop: 4 }}>Create your account</h1>
        </div>
        <form onSubmit={submit} className="stack">
          <div className="field">
            <label>Full name</label>
            <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
            <span className="field-help">At least 8 characters, with a letter and a number.</span>
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary">{busy ? 'Creating…' : 'Create account'}</button>
        </form>
        <p className="muted" style={{ fontSize: 13.5, textAlign: 'center' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--forest)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export function BecomeMakerPage() {
  const { user } = useAuth();
  const toast = useToast();
  const { data: cats } = useQuery({ queryKey: ['categories'], queryFn: () => api<{ categories: Category[] }>('/api/categories') });
  const { data: existing, refetch } = useQuery({
    queryKey: ['my-application', user?.id],
    queryFn: () => api<{ application: ArtisanApplication | null }>('/api/artisan/application'),
    enabled: !!user,
  });

  const [displayName, setDisplayName] = useState('');
  const [craftCategoryId, setCraftCategoryId] = useState('');
  const [location, setLocation] = useState('');
  const [yearsExperience, setYearsExperience] = useState('5');
  const [story, setStory] = useState('');
  const [whyMaderoot, setWhyMaderoot] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/artisan/apply', {
        method: 'POST',
        body: JSON.stringify({ displayName, craftCategoryId: Number(craftCategoryId), location, yearsExperience: Number(yearsExperience), story, whyMaderoot, portfolioUrl }),
      });
      toast.push('Application received! Our curation team reviews within 3 working days.');
      await refetch();
    } catch (err: any) {
      toast.push(err?.message || 'Could not submit application.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container section-sm">
      <div style={{ maxWidth: 740, margin: '0 auto' }} className="stack-lg">
        <div>
          <span className="eyebrow">Become a Maker</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', marginTop: 6 }}>Share your craft with homes that care.</h1>
          <p className="muted mt-2" style={{ fontSize: 16 }}>
            We partner with independent artisans, family workshops and cooperatives across every craft tradition and region.
          </p>
        </div>

        {!user ? (
          <div className="card-sand">
            <h3>Sign in to start your application</h3>
            <p className="muted mt-2">Create a free account so you can track your curation status and unlock the Artisan Studio once approved.</p>
            <div className="row mt-4">
              <Link to="/login?next=/become-a-maker" className="btn btn-primary">Sign in</Link>
              <Link to="/register" className="btn btn-outline">Create account</Link>
            </div>
          </div>
        ) : user.role === 'artisan' ? (
          <div className="card-sand">
            <h3>You are already an approved maker!</h3>
            <p className="muted mt-2">Manage your listings, customisation options, orders and customer enquiries from your Artisan Studio.</p>
            <Link to="/studio" className="btn btn-primary mt-4">Open Artisan Studio</Link>
          </div>
        ) : existing?.application && existing.application.status === 'pending' ? (
          <div className="card stack-sm">
            <div className="row-between">
              <h3>Application under review</h3>
              <span className={statusPillClass(existing.application.status)}>{humanStatus(existing.application.status)}</span>
            </div>
            <p className="muted">Submitted on {formatDate(existing.application.createdAt)} for <strong>{existing.application.displayName}</strong> ({existing.application.craftName}).</p>
          </div>
        ) : (
          <form onSubmit={submit} className="card stack">
            <div className="form-grid-2">
              <div className="field">
                <label>Studio / maker name</label>
                <input className="input" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
              </div>
              <div className="field">
                <label>Primary craft</label>
                <select className="select" required value={craftCategoryId} onChange={(e) => setCraftCategoryId(e.target.value)}>
                  <option value="">Choose a craft…</option>
                  {cats?.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Studio location (City, State)</label>
                <input className="input" required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Jaipur, Rajasthan" />
              </div>
              <div className="field">
                <label>Years of experience</label>
                <input className="input" type="number" min={0} max={80} required value={yearsExperience} onChange={(e) => setYearsExperience(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label>Tell us about your craft (min 60 characters)</label>
              <textarea className="textarea" required minLength={60} value={story} onChange={(e) => setStory(e.target.value)} />
            </div>
            <div className="field">
              <label>Why does MadeRoot feel like the right home? (min 30 characters)</label>
              <textarea className="textarea" required minLength={30} value={whyMaderoot} onChange={(e) => setWhyMaderoot(e.target.value)} />
            </div>
            <div className="field">
              <label>Portfolio or social URL (optional)</label>
              <input className="input" type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://…" />
            </div>
            <button type="submit" disabled={busy} className="btn btn-primary">{busy ? 'Submitting…' : 'Submit maker application'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
