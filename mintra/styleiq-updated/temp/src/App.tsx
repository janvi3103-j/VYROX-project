import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { saveRecent } from './utils/recent';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchModal } from './components/SearchModal';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { OutfitBuilderPage } from './pages/OutfitBuilderPage';
import { FitLabPage } from './pages/FitLabPage';
import { LookbookPage } from './pages/LookbookPage';
import { FestivePage } from './pages/FestivePage';
import { WishlistPage } from './pages/WishlistPage';
import { AuthProvider } from './context/AuthContext';
import { AuthPage, AccountPage } from './pages/AuthPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { PoliciesPage } from './pages/PoliciesPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const slug = pathname.match(/^\/product\/(.+)/)?.[1];
    if (slug) saveRecent(slug);
  }, [pathname]);
  return null;
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1"
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/builder" element={<OutfitBuilderPage />} />
          <Route path="/fit-lab" element={<FitLabPage />} />
          <Route path="/lookbook" element={<LookbookPage />} />
          <Route path="/festive" element={<FestivePage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute admin><AdminDashboardPage /></ProtectedRoute>} />
          <Route path="/policies/returns" element={<PoliciesPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  );
};

export function App() {
  return (
    <StoreProvider>
      <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#0A0A0C] text-[#0D0D0D] dark:text-[#F5F3EE] transition-colors duration-300">
          <Navbar />
          <AnimatedRoutes />
          <Footer />
          <CartDrawer />
          <SearchModal />
          <ToastContainer />
        </div>
      </BrowserRouter>
      </AuthProvider>
    </StoreProvider>
  );
}

export default App;
