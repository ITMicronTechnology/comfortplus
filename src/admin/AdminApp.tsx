import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import './admin.css';
import { api, getToken, setToken, setUnauthorizedHandler } from './api';
import { AdminProvider, useAdmin } from './AdminContext';
import { Icon } from './ui';
import { IntroProvider } from '../components/IntroSplash';
import Dashboard from './pages/Dashboard';
import Visitors from './pages/Visitors';
import Leads from './pages/Leads';
import ProductsAdmin from './pages/ProductsAdmin';
import CategoriesAdmin from './pages/CategoriesAdmin';
import Promotions from './pages/Promotions';
import MediaLibrary from './pages/MediaLibrary';
import PagesAdmin from './pages/PagesAdmin';
import BrandAdmin from './pages/BrandAdmin';
import ContactAdmin from './pages/ContactAdmin';
import Settings from './pages/Settings';

const NAV = [
  { group: 'Overview', items: [
    { to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true },
    { to: '/admin/visitors', label: 'Visitors', icon: 'visitors' },
    { to: '/admin/leads', label: 'Quote Requests', icon: 'leads' },
  ] },
  { group: 'Catalogue', items: [
    { to: '/admin/products', label: 'Products', icon: 'products' },
    { to: '/admin/categories', label: 'Categories', icon: 'categories' },
  ] },
  { group: 'Marketing', items: [
    { to: '/admin/promotions', label: 'Banners & Discounts', icon: 'promotions' },
    { to: '/admin/media', label: 'Media Library', icon: 'media' },
  ] },
  { group: 'Website', items: [
    { to: '/admin/pages', label: 'Page Content', icon: 'pages' },
    { to: '/admin/brand', label: 'Brand, Theme & SEO', icon: 'brand' },
    { to: '/admin/contact', label: 'Contact & Social', icon: 'contact' },
    { to: '/admin/settings', label: 'Settings', icon: 'settings' },
  ] },
];

function Login({ onLogin }: { onLogin: (isDefault: boolean) => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await api<{ token: string; isDefaultPassword: boolean }>('/api/admin/login', { method: 'POST', body: { password } });
      setToken(r.token);
      onLogin(r.isDefaultPassword);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-root a-login">
      <div className="a-login-art">
        <img src="/images/comfort-plus-logo-round.png" alt="Comfort+" />
        <p>Manage your catalogue, banners, page content and see who's visiting — all in one place.</p>
        <span className="a-login-foot">Powered by MetroPlus</span>
      </div>
      <form className="a-login-form" onSubmit={submit}>
        <span className="a-eyebrow">Secure area</span>
        <h1>Sign in</h1>
        <p className="a-muted">Enter the admin password to continue.</p>
        <label className="a-field wide">
          <span className="a-label">Password</span>
          <input className="a-input" type="password" autoFocus autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <div className="a-alert error">{error}</div>}
        <button type="submit" className="a-btn a-btn-primary a-btn-block" disabled={busy || !password}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <a className="a-back" href="/">← Back to website</a>
      </form>
    </div>
  );
}

function PublishBar() {
  const { dirty, saving, publish, discard, updatedAt } = useAdmin();
  return (
    <div className={`a-publish${dirty ? ' dirty' : ''}`}>
      {dirty ? (
        <>
          <span className="a-dot-pulse" /> <span className="a-publish-text">Unsaved changes</span>
          <button type="button" className="a-btn a-btn-ghost" onClick={discard} disabled={saving}>
            Discard
          </button>
          <button type="button" className="a-btn a-btn-brass" onClick={publish} disabled={saving}>
            {saving ? 'Publishing…' : 'Publish changes'}
          </button>
        </>
      ) : (
        <span className="a-publish-text muted">
          <Icon name="check" size={16} /> {updatedAt ? `Live · saved ${new Date(updatedAt).toLocaleString()}` : 'Live · default content'}
        </span>
      )}
    </div>
  );
}

function Shell() {
  const { loading, toasts, logout, isDefaultPassword } = useAdmin();
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setNavOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="admin-root a-shell">
      <aside className={`a-sidebar${navOpen ? ' open' : ''}`}>
        <div className="a-brand">
          <img src="/images/comfort-plus-logo-round.png" alt="" />
          <div>
            <strong>Comfort+</strong>
            <span>Admin Console</span>
          </div>
        </div>
        <nav>
          {NAV.map((g) => (
            <div key={g.group} className="a-nav-group">
              <span className="a-nav-title">{g.group}</span>
              {g.items.map((i) => (
                <NavLink key={i.to} to={i.to} end={'end' in i} className={({ isActive }) => `a-nav-link${isActive ? ' active' : ''}`}>
                  <Icon name={i.icon} /> {i.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="a-sidebar-foot">
          <a href="/" target="_blank" rel="noopener noreferrer" className="a-nav-link">
            <Icon name="external" /> View website
          </a>
          <button type="button" className="a-nav-link" onClick={logout}>
            <Icon name="logout" /> Sign out
          </button>
        </div>
      </aside>
      {navOpen && <div className="a-scrim" onClick={() => setNavOpen(false)} />}

      <div className="a-main">
        <header className="a-topbar">
          <button type="button" className="a-icon-btn a-menu-btn" aria-label="Open menu" onClick={() => setNavOpen(true)}>
            <Icon name="menu" />
          </button>
          <PublishBar />
        </header>

        {isDefaultPassword && (
          <div className="a-banner-warn">
            You're using the default admin password. <NavLink to="/admin/settings">Change it in Settings →</NavLink>
          </div>
        )}

        <div className="a-content">
          {loading ? (
            <div className="a-loading">Loading…</div>
          ) : (
            <Routes>
              <Route index element={<Dashboard />} />
              <Route path="visitors" element={<Visitors />} />
              <Route path="leads" element={<Leads />} />
              <Route path="products" element={<ProductsAdmin />} />
              <Route path="categories" element={<CategoriesAdmin />} />
              <Route path="promotions" element={<Promotions />} />
              <Route path="media" element={<MediaLibrary />} />
              <Route path="pages" element={<PagesAdmin />} />
              <Route path="brand" element={<BrandAdmin />} />
              <Route path="contact" element={<ContactAdmin />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<Dashboard />} />
            </Routes>
          )}
        </div>
      </div>

      <div className="a-toasts">
        {toasts.map((t) => (
          <div key={t.id} className={`a-toast ${t.kind}`}>
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminApp() {
  return (
    <IntroProvider>
      <AdminGate />
    </IntroProvider>
  );
}

function AdminGate() {
  const [status, setStatus] = useState<'checking' | 'in' | 'out'>(() => (getToken() ? 'checking' : 'out'));
  const [isDefault, setIsDefault] = useState(false);

  const logout = useCallback(() => {
    setToken(null);
    setStatus('out');
  }, []);

  useEffect(() => {
    document.title = 'Comfort+ Admin';
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    if (status !== 'checking') return;
    api<{ isDefaultPassword: boolean }>('/api/admin/me')
      .then((r) => {
        setIsDefault(r.isDefaultPassword);
        setStatus('in');
      })
      .catch(() => logout());
  }, [status, logout]);

  if (status === 'checking') return <div className="admin-root a-loading full">Loading…</div>;
  if (status === 'out')
    return (
      <Login
        onLogin={(d) => {
          setIsDefault(d);
          setStatus('in');
        }}
      />
    );
  return (
    <AdminProvider onLogout={logout} initialDefaultPassword={isDefault}>
      <Shell />
    </AdminProvider>
  );
}
