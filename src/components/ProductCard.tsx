import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { computeFitRecommendation, formatPrice } from '../utils/fitEngine';
import { ConfidenceBadge } from './ConfidenceBadge';
import { Tilt3DCard } from './Tilt3DCard';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0 }) => {
  const { fitProfile, addToCart, toggleWishlist, isWishlisted } = useStore();
  const rec = computeFitRecommendation(product, fitProfile);
  const wished = isWishlisted(product.id);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col"
    >
      <Tilt3DCard maxTilt={4} className="w-full">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2F0EC] rounded-sm">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          />
        </Link>

        {/* Top Row Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
          <ConfidenceBadge size={rec.recommendedSize} confidence={rec.confidence} compact />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product.id);
            }}
            aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`pointer-events-auto w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer ${
              wished
                ? 'bg-[#0D0D0D] text-white'
                : 'bg-[#FAF9F6]/85 text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${wished ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom Quick-Add Bar on Hover */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <button
            type="button"
            onClick={() => addToCart(product.id, rec.recommendedSize, product.colorways[0])}
            className="w-full py-2.5 px-3 bg-[#0D0D0D]/92 hover:bg-[#0D0D0D] text-[#FAF9F6] backdrop-blur-md text-[11px] font-medium uppercase tracking-[0.14em] flex items-center justify-center gap-2 rounded-sm cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Quick Add · {rec.recommendedSize}</span>
          </button>
        </div>

        {/* Optional Editorial Badge */}
        {product.badge && (
          <div className="absolute bottom-3 left-3 group-hover:opacity-0 transition-opacity pointer-events-none">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0D0D0D]/80 text-[#FAF9F6] text-[10px] uppercase tracking-[0.14em] backdrop-blur-sm">
              {product.badge === 'AI Favorite' && <Sparkles className="w-2.5 h-2.5 text-emerald-300" />}
              {product.badge}
            </span>
          </div>
        )}
      </div>
      </Tilt3DCard>

      {/* Product Meta */}
      <div className="pt-3.5 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/product/${product.slug}`}
            className="text-[14px] font-medium text-[#0D0D0D] leading-snug hover:text-[#1E3A8A] transition-colors"
          >
            {product.name}
          </Link>
          <div className="text-right shrink-0">
            <span className="text-[13px] font-medium font-mono text-[#0D0D0D]">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="block text-[11px] font-mono text-[#8F897F] line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
        </div>

        <p className="text-[12px] text-[#5C5954] line-clamp-1">{product.subtitle}</p>

        {/* Colorway Swatches */}
        <div className="pt-1.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {product.colorways.map((sw) => (
              <span
                key={sw.name}
                title={sw.name}
                className="w-3 h-3 rounded-full border border-black/15"
                style={{ backgroundColor: sw.hex }}
              />
            ))}
          </div>
          <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#5C5954]">
            {product.fitStyle}
          </span>
        </div>
      </div>
    </motion.article>
  );
};
