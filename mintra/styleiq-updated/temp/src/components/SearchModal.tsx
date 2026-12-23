import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { computeFitRecommendation, formatPrice } from '../utils/fitEngine';

const QUICK_TAGS = ['Trench', 'Cashmere', 'Tailored', 'Sneaker', 'Cobalt', 'Boardroom'];

export const SearchModal: React.FC = () => {
  const { isSearchOpen, setSearchOpen, fitProfile } = useStore();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 6);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.occasions.some((o) => o.toLowerCase().includes(q)) ||
        p.colorways.some((c) => c.name.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-2xl bg-[#FAF9F6] border border-[#E5E1D9] rounded-sm shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E5E1D9]">
              <Search className="w-5 h-5 text-[#5C5954]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search garments, fabrics, occasions, or silhouettes…"
                className="flex-1 bg-transparent text-sm sm:text-base focus:outline-none placeholder:text-[#8F897F]"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 text-[#5C5954] hover:text-[#0D0D0D] cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 flex flex-wrap items-center gap-2 border-b border-[#E5E1D9]/60 bg-[#F2F0EC]/50">
              <Sparkles className="w-3.5 h-3.5 text-[#1E3A8A]" />
              {QUICK_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setQuery(tag)}
                  className="px-2.5 py-1 text-[11px] bg-white hover:bg-[#0D0D0D] hover:text-white border border-[#E5E1D9] rounded-full transition-colors cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="max-h-[420px] overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {results.length === 0 ? (
                <div className="col-span-full py-10 text-center text-sm text-[#5C5954]">
                  No pieces matched “{query}”. Try searching for “Wool”, “Blazer”, or “Evening”.
                </div>
              ) : (
                results.map((product) => {
                  const rec = computeFitRecommendation(product, fitProfile);
                  return (
                    <Link
                      key={product.id}
                      to={`/product/${product.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3 p-2 hover:bg-[#F2F0EC] rounded-sm transition-colors group"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-14 h-18 object-cover rounded-sm bg-[#F2F0EC]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium truncate group-hover:text-[#1E3A8A]">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-[#5C5954] font-mono">
                          {formatPrice(product.price)}
                        </p>
                        <p className="text-[10px] font-mono text-[#245C4B] mt-0.5">
                          {rec.confidence}% Match · Size {rec.recommendedSize}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#8F897F] group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
