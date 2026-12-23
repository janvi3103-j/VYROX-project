import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  Menu,
  Moon,
  ScanLine,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import { computeFitRecommendation } from '../utils/fitEngine';
import { PRODUCTS } from '../data/products';
import type { AudienceFilter } from '../types';
import { useAuth } from '../context/AuthContext';

const AUDIENCE_LINKS: { key: AudienceFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'women', label: 'Women' },
  { key: 'men', label: 'Men' },
  { key: 'kids', label: 'Kids' },
];

const NAV_LINKS = [
  { label: 'Shop', to: '/shop' },
  { label: 'Festive', to: '/festive' },
  { label: 'AI Outfit Builder', to: '/builder', badge: 'AI' },
  { label: 'Size Fit Lab', to: '/fit-lab' },
  { label: 'Lookbook', to: '/lookbook' },
];

export const Navbar: React.FC = () => {
  const {
    theme,
    toggleTheme,
    audience,
    setAudience,
    cartCount,
    wishlist,
    setCartOpen,
    setSearchOpen,
    fitProfile,
  } = useStore();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sampleRec = computeFitRecommendation(PRODUCTS[0], fitProfile);

  const handleSelectAudience = (key: AudienceFilter) => {
    setAudience(key);
    navigate(key === 'all' ? '/shop' : `/shop?department=${key}`);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Top Announcement Ribbon */}
      <div className="bg-[#0D0D0D] dark:bg-[#050507] text-[#FAF9F6] text-[10px] sm:text-[11px] tracking-[0.16em] uppercase py-2 px-4 text-center border-b border-transparent dark:border-white/10">
        <span className="inline-flex items-center gap-2">
          <Sparkles className="w-3 h-3 text-emerald-300" />
          <span>Autumn / Winter ’26 · 10% Off Complete AI-Built Looks · Code: STYLEIQ15</span>
        </span>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 glass-panel border-b border-[#E5E1D9]/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#0D0D0D] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="flex items-center gap-2.5 group">
              <span className="relative w-7 h-7 flex items-center justify-center border border-[#0D0D0D] rotate-45 group-hover:rotate-[225deg] transition-transform duration-700">
                <span className="w-2 h-2 bg-[#1E3A8A] -rotate-45" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-editorial text-[24px] sm:text-[26px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                  Style<span className="italic text-[#1E3A8A]">IQ</span>
                </span>
              </span>
            </Link>
          </div>

          {/* Center: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `relative inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.14em] transition-colors py-1 ${
                    isActive
                      ? 'text-[#0D0D0D] font-semibold'
                      : 'text-[#5C5954] hover:text-[#0D0D0D]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {link.badge && (
                      <span className="px-1.5 py-0.5 text-[9px] font-mono bg-[#1E3A8A] text-white rounded-sm leading-none">
                        {link.badge}
                      </span>
                    )}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#0D0D0D] dark:bg-[#F5F3EE]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Active Fit Twin Chip */}
            <Link
              to="/fit-lab"
              className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F2F0EC] hover:bg-[#E7E3DA] border border-[#E5E1D9] text-[11px] transition-colors"
            >
              <ScanLine className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span className="text-[#5C5954]">Fit Twin:</span>
              <span className="font-semibold text-[#0D0D0D]">{sampleRec.recommendedSize}</span>
              <span className="font-mono text-[#245C4B] font-medium">{sampleRec.confidence}%</span>
            </Link>

            <Link to={user ? (user.role === 'admin' ? '/admin' : '/account') : '/login'} title={user ? 'My account' : 'Sign in'} className="inline-flex items-center gap-1 px-2 py-2 text-[10px] uppercase tracking-wider text-[#5C5954] hover:text-[#0D0D0D]">{user ? 'Account' : 'Sign in'}</Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="w-9 h-9 rounded-full flex items-center justify-center border border-[#E5E1D9] dark:border-white/15 bg-[#F2F0EC] dark:bg-[#1C1C21] text-[#0D0D0D] dark:text-[#F5F3EE] hover:border-[#0D0D0D] dark:hover:border-white/40 transition-colors cursor-pointer"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -30, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 30, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center justify-center"
                >
                  {theme === 'dark' ? (
                    <Sun className="w-[16px] h-[16px]" />
                  ) : (
                    <Moon className="w-[16px] h-[16px]" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search catalog"
              className="inline-flex items-center gap-1.5 p-2 text-[#0D0D0D] hover:text-[#1E3A8A] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" />
              <span className="hidden xl:inline text-[10px] font-mono px-1.5 py-0.5 border border-[#DCD7CE] rounded text-[#5C5954]">
                ⌘K
              </span>
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative p-2 text-[#0D0D0D] hover:text-[#1E3A8A] transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-0.5 w-4 h-4 rounded-full bg-[#1E3A8A] text-white text-[9px] font-mono flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {user?.role === 'admin' && <Link to="/admin" className="hidden sm:inline-flex px-2 text-[10px] uppercase tracking-[0.14em] text-[#0D0D0D] hover:text-[#1E3A8A]">Admin</Link>}
            <Link to={user ? '/account' : '/login'} className="hidden sm:inline-flex px-2 text-[10px] uppercase tracking-[0.14em] text-[#0D0D0D] hover:text-[#1E3A8A]" aria-label={user ? 'Account' : 'Sign in'}>
              {user ? 'Account' : 'Sign in'}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Shopping bag"
              className="relative p-2 text-[#0D0D0D] hover:text-[#1E3A8A] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-0.5 w-4 h-4 rounded-full bg-[#0D0D0D] dark:bg-[#F5F3EE] text-[#FAF9F6] dark:text-[#0A0A0C] text-[9px] font-mono flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Classic Department Strip: Women · Men · Kids */}
        <div className="border-t border-[#E5E1D9]/70 dark:border-white/10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-10 flex items-center justify-center gap-6 sm:gap-10">
            {AUDIENCE_LINKS.map((item) => {
              const active = audience === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleSelectAudience(item.key)}
                  className={`relative h-full inline-flex items-center text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0D0D0D] dark:text-[#F5F3EE] font-semibold'
                      : 'text-[#5C5954] dark:text-[#9A958B] hover:text-[#0D0D0D] dark:hover:text-[#F5F3EE]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="dept-underline"
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#9C7E4F] dark:bg-[#C9A86A]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 280 }}
              className="fixed top-0 left-0 bottom-0 z-50 w-[82%] max-w-sm bg-[#FAF9F6] p-6 flex flex-col justify-between lg:hidden shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#E5E1D9]">
                  <span className="font-editorial text-2xl font-semibold">
                    Style<span className="italic text-[#1E3A8A]">IQ</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                    className="p-1.5 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="pt-6 pb-2 flex gap-2 border-b border-[#E5E1D9]">
                  {AUDIENCE_LINKS.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleSelectAudience(item.key)}
                      className={`flex-1 py-2 text-[10px] uppercase tracking-[0.14em] rounded-sm border cursor-pointer transition-colors ${
                        audience === item.key
                          ? 'bg-[#0D0D0D] text-[#FAF9F6] border-[#0D0D0D]'
                          : 'border-[#E5E1D9] text-[#5C5954]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <nav className="pt-6 flex flex-col gap-5">
                  <Link
                    to="/"
                    onClick={() => setMobileOpen(false)}
                    className="font-editorial text-3xl text-[#0D0D0D]"
                  >
                    Home
                  </Link>
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileOpen(false)}
                      className="font-editorial text-3xl text-[#0D0D0D] flex items-center gap-3"
                    >
                      <span>{link.label}</span>
                      {link.badge && (
                        <span className="px-2 py-0.5 text-[10px] font-mono bg-[#1E3A8A] text-white rounded-sm">
                          {link.badge}
                        </span>
                      )}
                    </Link>
                  ))}
                  <Link
                    to="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className="font-editorial text-3xl text-[#0D0D0D]"
                  >
                    Wishlist ({wishlist.length})
                  </Link>
                </nav>
              </div>

              <div className="pt-6 border-t border-[#E5E1D9] space-y-3">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-full flex items-center justify-between px-4 py-3 bg-[#F2F0EC] rounded-sm text-xs font-medium uppercase tracking-[0.14em] cursor-pointer"
                >
                  <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                <Link
                  to="/fit-lab"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between p-4 bg-[#F2F0EC] rounded-sm"
                >
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#5C5954]">
                      Active Fit Twin
                    </p>
                    <p className="text-sm font-semibold mt-0.5">
                      Size {sampleRec.recommendedSize} · {sampleRec.confidence}% Match
                    </p>
                  </div>
                  <ScanLine className="w-5 h-5 text-[#1E3A8A]" />
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
