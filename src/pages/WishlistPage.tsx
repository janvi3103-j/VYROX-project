import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { ProductCard } from '../components/ProductCard';

export const WishlistPage: React.FC = () => {
  const { wishlist, savedLooks } = useStore();
  const items = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <div className="pb-8 border-b border-[#E5E1D9] flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#5C5954]">
            Personal Archive
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl mt-2">Saved Wardrobe</h1>
        </div>
        <span className="text-xs font-mono text-[#5C5954]">
          {items.length} pieces · {savedLooks.length} looks
        </span>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#F2F0EC] flex items-center justify-center">
            <Heart className="w-6 h-6 text-[#8F897F]" />
          </div>
          <p className="font-editorial text-3xl">Your wishlist is empty</p>
          <Link
            to="/shop"
            className="inline-block px-6 py-3 bg-[#0D0D0D] text-white text-xs uppercase tracking-[0.14em]"
          >
            Discover Pieces
          </Link>
        </div>
      ) : (
        <div className="pt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-12">
          {items.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}

      <div className="mt-16 p-8 bg-[#F2F0EC] border border-[#E5E1D9] rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#1E3A8A]">
            <Sparkles className="w-3.5 h-3.5" />
            Ready to Style
          </span>
          <p className="font-editorial text-2xl sm:text-3xl">
            Turn your saved pieces into a complete AI-scored outfit.
          </p>
        </div>
        <Link
          to="/builder"
          className="px-6 py-3.5 bg-[#0D0D0D] hover:bg-[#1E3A8A] text-white text-xs uppercase tracking-[0.14em] rounded-sm transition-colors"
        >
          Open Outfit Builder
        </Link>
      </div>
    </div>
  );
};
