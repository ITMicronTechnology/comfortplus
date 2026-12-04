import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { QuoteProvider } from './context/QuoteContext';
import { SiteProvider } from './context/SiteContext';
import Header from './components/Header';
import Footer from './components/Footer';
import QuoteFloat from './components/QuoteFloat';
import WhatsAppFloat from './components/WhatsAppFloat';
import ScrollToTop from './components/ScrollToTop';
import ScrollProgress from './components/ScrollProgress';
import AnnouncementBar from './components/AnnouncementBar';
import PromoPopup from './components/PromoPopup';
import Snowfall from './components/Snowfall';
import { SiteIntroProvider } from './components/IntroSplash';
import Home from './pages/Home';
import Products from './pages/Products';
import About from './pages/About';
import Contact from './pages/Contact';
import { trackPageview } from './utils/analytics';

// The admin panel is a separate bundle, only downloaded when someone visits /admin.
const AdminApp = lazy(() => import('./admin/AdminApp'));

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </AnimatePresence>
  );
}

function PageviewTracker() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    trackPageview(pathname + search);
  }, [pathname, search]);
  return null;
}

function PublicSite() {
  return (
    <SiteProvider>
      <SiteIntroProvider>
      <QuoteProvider>
        <PageviewTracker />
        <ScrollToTop />
        <ScrollProgress />
        <AnnouncementBar />
        <Header />
        <main>
          <AnimatedRoutes />
        </main>
        <Footer />
        <QuoteFloat />
        <WhatsAppFloat />
        <PromoPopup />
        <Snowfall />
      </QuoteProvider>
      </SiteIntroProvider>
    </SiteProvider>
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={<div className="admin-boot">Loading admin…</div>}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route path="*" element={<PublicSite />} />
    </Routes>
  );
}
