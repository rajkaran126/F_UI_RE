import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import AnnouncementBar from './components/layout/AnnouncementBar';
import ScrollProgress from './components/layout/ScrollProgress';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import CustomCursor from './components/common/CustomCursor';
import Home from './pages/Home';
import { ROUTES } from './constants/routes';

// Future pages: routes are registered now, designs arrive in later phases.
const ComingSoon = lazy(() => import('./pages/ComingSoon'));
const RingDemo = lazy(() => import('./pages/RingDemo'));
const Catalog = lazy(() => import('./pages/Catalog'));
const PCBuilder = lazy(() => import('./pages/PCBuilder'));
const Offers = lazy(() => import('./pages/Offers'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Cart = lazy(() => import('./pages/Cart'));
const SignIn = lazy(() => import('./pages/SignIn'));
const CreateAccount = lazy(() => import('./pages/CreateAccount'));

const FUTURE_ROUTES = [
  ['/shop/:slug/:product', 'Product'],
  [ROUTES.search, 'Search'],
  [ROUTES.profile, 'Profile'],
  [ROUTES.orders, 'Orders'],
  [ROUTES.contact, 'Contact'],
  [ROUTES.faq, 'FAQ'],
  ['/newsletter/unsubscribe', 'Unsubscribe'],
];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  // Component showcase renders on its own, without the store chrome.
  if (pathname === '/ring-carousel') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#03070c]" />}>
        <RingDemo />
      </Suspense>
    );
  }
  return (
    <>
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-[100] rounded bg-white px-4 py-2 text-black">
        Skip to content
      </a>
      <ScrollToTop />
      <AnnouncementBar />
      <header className="sticky top-0 z-50">
        <ScrollProgress />
        <Navbar />
      </header>
      <main id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <Routes>
            <Route path={ROUTES.home} element={<Home />} />
            <Route path={ROUTES.shop} element={<Catalog />} />
            <Route path="/shop/:slug" element={<Catalog />} />
            <Route path={ROUTES.newIn} element={<Catalog />} />
            <Route path={ROUTES.pcBuilder} element={<PCBuilder />} />
            <Route path={ROUTES.offers} element={<Offers />} />
            <Route path={ROUTES.wishlist} element={<Wishlist />} />
            <Route path={ROUTES.cart} element={<Cart />} />
            <Route path={ROUTES.signIn} element={<SignIn />} />
            <Route path={ROUTES.register} element={<CreateAccount />} />
            {FUTURE_ROUTES.map(([path, title]) => (
              <Route key={path} path={path} element={<ComingSoon title={title} />} />
            ))}
            <Route path="*" element={<ComingSoon title="Not found" notFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <CustomCursor />
    </>
  );
}
