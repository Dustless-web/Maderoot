import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { CraftsListPage, CraftDetailPage } from './pages/CraftsPage';
import { MakersListPage, MakerDetailPage } from './pages/MakersPage';
import { JournalListPage, JournalDetailPage } from './pages/JournalPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CraftPassportPage } from './pages/CraftPassportPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { LoginPage, RegisterPage, BecomeMakerPage } from './pages/AuthPages';
import { AccountPage } from './pages/AccountPage';
import { StudioPage } from './pages/StudioPage';
import { AdminPage } from './pages/AdminPage';

function NotFoundPage() {
  return (
    <div className="container section">
      <div className="empty-state" style={{ maxWidth: 520, margin: '0 auto' }}>
        <span className="eyebrow">404</span>
        <h1 style={{ fontSize: '2.2rem', marginTop: 8 }}>Page not found</h1>
        <p className="muted mt-2">That path does not lead anywhere in MadeRoot.</p>
        <Link to="/" className="btn btn-primary mt-4">Return home</Link>
      </div>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/crafts" element={<CraftsListPage />} />
          <Route path="/crafts/:slug" element={<CraftDetailPage />} />
          <Route path="/makers" element={<MakersListPage />} />
          <Route path="/makers/:slug" element={<MakerDetailPage />} />
          <Route path="/journal" element={<JournalListPage />} />
          <Route path="/journal/:slug" element={<JournalDetailPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/passport/:slug" element={<CraftPassportPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/become-a-maker" element={<BecomeMakerPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
