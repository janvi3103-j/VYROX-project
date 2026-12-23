import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Box,
  Check,
  ChevronDown,
  Heart,
  Image as ImageIcon,
  Layers,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { getProductBySlug, PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import {
  computeFitRecommendation,
  computeZoneScoresForSize,
  formatPrice,
} from '../utils/fitEngine';
import type { SizeLabel } from '../types';
import { OutfitStack3D } from '../components/three/OutfitStack3D';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { fitProfile, addToCart, toggleWishlist, isWishlisted, setBuilderSeed } = useStore();

  const product = slug ? getProductBySlug(slug) : undefined;
  const rec = useMemo(
    () => (product ? computeFitRecommendation(product, fitProfile) : null),
    [product, fitProfile]
  );

  const [selectedSize, setSelectedSize] = useState<SizeLabel | null>(null);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const [activeImg, setActiveImg] = useState(0);
  const [openAccordion, setOpenAccordion] = useState<'fabric' | 'fit' | 'shipping' | null>('fabric');

  if (!product || !rec) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center space-y-4">
        <h1 className="font-editorial text-4xl">Piece not found</h1>
        <Link to="/shop" className="inline-block px-6 py-3 bg-[#0D0D0D] text-white text-xs uppercase tracking-[0.14em]">
          Return to Shop
        </Link>
      </div>
    );
  }

  const activeSize = selectedSize ?? rec.recommendedSize;
  const activeColor = product.colorways[selectedColorIdx] ?? product.colorways[0];
  const zoneScores = computeZoneScoresForSize(product, fitProfile, activeSize);
  const activeSizeConfidence = rec.allSizeScores[activeSize] ?? rec.confidence;
  const wished = isWishlisted(product.id);

  const pairings = PRODUCTS.filter((p) => {
    if (p.id === product.id || p.slot === product.slot) return false;
    if (product.gender === 'kids') return p.gender === 'kids';
    if (product.gender === 'men') return p.gender === 'men' || p.gender === 'unisex';
    if (product.gender === 'women') return p.gender === 'women' || p.gender === 'unisex';
    return true;
  }).slice(0, 4);

  const handleOpenInBuilder = () => {
    setBuilderSeed({ [product.slot]: product.id });
    navigate('/builder');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
      {/* Breadcrumb */}
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#5C5954] hover:text-[#0D0D0D] mb-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Collection</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* LEFT: Editorial Gallery / 3D Drape Toggle */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[3/4] sm:aspect-[4/5] w-full bg-[#F2F0EC] rounded-sm overflow-hidden border border-[#E5E1D9]">
            {viewMode === 'photo' ? (
              <motion.img
                key={`${product.id}-${activeImg}`}
                initial={{ opacity: 0.4, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                src={product.gallery[activeImg] ?? product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full relative">
                <OutfitStack3D
                  outerHex={product.slot === 'outerwear' ? activeColor.hex : '#EAE6DD'}
                  topHex={product.slot === 'top' ? activeColor.hex : '#F3F1EB'}
                  bottomHex={product.slot === 'bottom' ? activeColor.hex : '#2E3034'}
                  footwearHex={product.slot === 'footwear' ? activeColor.hex : '#181818'}
                  selectedSize={activeSize}
                />
                <div className="absolute top-4 left-4 glass-panel px-3 py-1.5 rounded-sm text-[10px] font-mono uppercase tracking-[0.14em]">
                  Interactive 3D Drape · Size {activeSize} · Drag to Orbit
                </div>
              </div>
            )}

            {/* Mode Switcher */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex bg-[#0D0D0D]/85 backdrop-blur-md p-1 rounded-full border border-white/15">
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                  viewMode === 'photo'
                    ? 'bg-[#FAF9F6] dark:bg-[#F5F3EE] text-[#0D0D0D] dark:text-[#0A0A0C]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Studio</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                  viewMode === '3d'
                    ? 'bg-[#FAF9F6] dark:bg-[#F5F3EE] text-[#0D0D0D] dark:text-[#0A0A0C]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>3D Drape</span>
              </button>
            </div>
          </div>

          {product.gallery.length > 1 && viewMode === 'photo' && (
            <div className="flex gap-3">
              {product.gallery.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  className={`w-20 aspect-[3/4] rounded-sm overflow-hidden border-2 cursor-pointer transition-all ${
                    activeImg === i ? 'border-[#0D0D0D]' : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Product Details + AI Size-Confidence Engine */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 pb-5 border-b border-[#E5E1D9]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#5C5954]">
                {product.brand} · {product.fitStyle}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-mono text-[#0D0D0D]">
                <Star className="w-3.5 h-3.5 fill-[#0D0D0D] dark:fill-[#F5F3EE]" />
                {product.rating} ({product.reviewCount})
              </span>
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.02]">{product.name}</h1>
            <p className="text-sm text-[#5C5954]">{product.subtitle}</p>
            <div className="pt-2 flex items-baseline gap-3">
              <span className="font-mono text-2xl font-medium text-[#0D0D0D]">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="font-mono text-sm text-[#8F897F] line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
              <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#5C5954]">
                Incl. all taxes
              </span>
            </div>
          </div>

          {/* Colorway Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.14em] text-[#5C5954]">Colorway</span>
              <span className="font-medium text-[#0D0D0D]">{activeColor.name}</span>
            </div>
            <div className="flex gap-2.5">
              {product.colorways.map((sw, idx) => (
                <button
                  key={sw.name}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  aria-label={sw.name}
                  className={`w-9 h-9 rounded-full p-0.5 border-2 transition-all cursor-pointer ${
                    idx === selectedColorIdx ? 'border-[#0D0D0D]' : 'border-transparent hover:border-[#C9C3B8]'
                  }`}
                >
                  <span
                    className="block w-full h-full rounded-full border border-black/10"
                    style={{ backgroundColor: sw.hex }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* AI Size-Confidence Card */}
          <div className="p-5 bg-[#F2F0EC] border border-[#E5E1D9] rounded-sm space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#1E3A8A]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Size-Confidence Engine</span>
                </div>
                <p className="text-sm font-semibold text-[#0D0D0D] mt-1">
                  Size {activeSize} is a{' '}
                  <span className="font-mono text-[#245C4B]">{activeSizeConfidence}%</span> match
                  {activeSize === rec.recommendedSize ? ' (Recommended)' : ''}
                </p>
                <p className="text-[11px] text-[#5C5954] mt-0.5">{rec.alternativeNote}</p>
              </div>
              <Link
                to="/fit-lab"
                className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.12em] text-[#1E3A8A] underline shrink-0"
              >
                <ScanLine className="w-3 h-3" />
                Edit Twin
              </Link>
            </div>

            {/* Size Buttons */}
            <div className="grid grid-cols-5 gap-2">
              {product.sizes.map((size) => {
                const isRec = size === rec.recommendedSize;
                const isActive = size === activeSize;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`relative py-2.5 text-center rounded-sm border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#0D0D0D] text-[#FAF9F6] border-[#0D0D0D]'
                        : 'bg-white text-[#0D0D0D] border-[#DCD7CE] hover:border-[#0D0D0D]'
                    }`}
                  >
                    <span className="text-xs font-semibold block">{size}</span>
                    <span
                      className={`text-[9px] font-mono block mt-0.5 ${
                        isActive ? 'text-emerald-300 dark:text-[#245C4B]' : 'text-[#5C5954]'
                      }`}
                    >
                      {rec.allSizeScores[size]}%
                    </span>
                    {isRec && (
                      <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 px-1.5 py-[1px] bg-[#1E3A8A] text-white text-[8px] font-mono uppercase rounded-full leading-none">
                        Best
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Zone-by-Zone Fit Breakdown */}
            <div className="pt-2 space-y-2.5">
              {zoneScores.map((z) => {
                const barColor =
                  z.status === 'Optimal'
                    ? 'bg-[#245C4B]'
                    : z.status === 'Relaxed'
                    ? 'bg-[#1E3A8A]'
                    : 'bg-[#A8573B]';
                return (
                  <div key={z.zone}>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-[#5C5954]">{z.zone}</span>
                      <span className="font-mono text-[#0D0D0D]">
                        {z.status} · {z.deltaCm > 0 ? `+${z.deltaCm}` : z.deltaCm} cm
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#DCD7CE] rounded-full overflow-hidden">
                      <motion.div
                        initial={false}
                        animate={{ width: `${z.score}%` }}
                        transition={{ duration: 0.35 }}
                        className={`h-full rounded-full ${barColor}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="space-y-2.5">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => addToCart(product.id, activeSize, activeColor)}
                className="flex-1 py-4 bg-[#0D0D0D] hover:bg-[#1E3A8A] text-[#FAF9F6] text-xs font-medium uppercase tracking-[0.16em] rounded-sm transition-colors cursor-pointer"
              >
                Add to Bag · Size {activeSize}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`px-4 border rounded-sm transition-colors cursor-pointer ${
                  wished
                    ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                    : 'border-[#0D0D0D] text-[#0D0D0D] hover:bg-[#F2F0EC]'
                }`}
              >
                <Heart className={`w-4 h-4 ${wished ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleOpenInBuilder}
              className="w-full py-3.5 border border-[#1E3A8A] dark:border-[#8FA8FF] text-[#1E3A8A] dark:text-[#8FA8FF] hover:bg-[#1E3A8A] dark:hover:bg-[#8FA8FF] hover:text-white dark:hover:text-[#0A0A0C] text-xs font-medium uppercase tracking-[0.16em] rounded-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Style This Piece in AI Outfit Builder</span>
            </button>
          </div>

          {/* Description + Stylist Note */}
          <p className="text-sm text-[#5C5954] leading-relaxed">{product.description}</p>
          <div className="p-4 border-l-2 border-[#1E3A8A] bg-[#F2F0EC]/60 text-xs text-[#0D0D0D] leading-relaxed">
            <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.12em] text-[10px] text-[#1E3A8A] mb-1">
              <Sparkles className="w-3 h-3" /> Stylist Intelligence
            </span>
            <p>{product.stylistNote}</p>
          </div>

          {/* Accordions */}
          <div className="border-t border-[#E5E1D9] divide-y divide-[#E5E1D9]">
            {[
              {
                id: 'fabric' as const,
                title: 'Composition & Care',
                body: `${product.fabric}. ${product.care}`,
              },
              {
                id: 'fit' as const,
                title: 'Community Fit Consensus',
                body: `${product.trueToSizePct}% of verified buyers with a similar profile confirmed this garment fits true to StyleIQ’s recommended size.`,
              },
              {
                id: 'shipping' as const,
                title: 'Delivery & Zero-Friction Returns',
                body: 'Complimentary insured express shipping across India in 2–4 business days. Free 30-day instant size exchange.',
              },
            ].map((item) => (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === item.id ? null : item.id)}
                  className="w-full py-4 flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#0D0D0D] cursor-pointer"
                >
                  <span>{item.title}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      openAccordion === item.id ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === item.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="pb-4 text-xs text-[#5C5954] leading-relaxed">{item.body}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-4 text-[11px] text-[#5C5954]">
            <span className="inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-[#245C4B]" /> Verified Authentic
            </span>
            <span className="inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-[#245C4B]" /> 30-Day Easy Returns
            </span>
          </div>
        </div>
      </div>

      {/* Pair It With */}
      <section className="pt-20 mt-20 border-t border-[#E5E1D9]">
        <div className="mb-8">
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#5C5954]">
            AI-Matched Complements
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl mt-1">Complete the Silhouette</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {pairings.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
};
