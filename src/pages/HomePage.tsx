import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Layers,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { computeFitRecommendation, formatLength, formatWeight } from '../utils/fitEngine';
import { ProductCard } from '../components/ProductCard';
import { HeroFashionScene } from '../components/three/HeroFashionScene';
import { AtelierOrb3D } from '../components/three/AtelierOrb3D';
import { Tilt3DCard } from '../components/Tilt3DCard';

const DEPARTMENTS = [
  {
    key: 'women' as const,
    title: 'Women',
    subtitle: 'Tailored drape & quiet essentials',
    image: '/images/coat-camel-overcoat.jpg',
  },
  {
    key: 'men' as const,
    title: 'Men',
    subtitle: 'Architectural suiting & outerwear',
    image: '/images/men-obsidian-blazer.jpg',
  },
  {
    key: 'kids' as const,
    title: 'Kids',
    subtitle: 'Organic layers & classics · Ages 4–13',
    image: '/images/kids-corduroy-overshirt.jpg',
  },
];

const CATEGORIES = [
  {
    key: 'outerwear',
    title: 'Outerwear',
    subtitle: 'Architectural wool & coats',
    image: '/images/men-charcoal-overcoat.jpg',
  },
  {
    key: 'tops',
    title: 'Knitwear & Tops',
    subtitle: 'Merino, poplin & cashmere',
    image: '/images/knit-espresso-cardigan.jpg',
  },
  {
    key: 'bottoms',
    title: 'Tailoring',
    subtitle: 'Wool suiting & crisp drape',
    image: '/images/men-obsidian-trousers.jpg',
  },
  {
    key: 'footwear',
    title: 'Footwear',
    subtitle: 'Italian calfskin & suede',
    image: '/images/shoes-obsidian-loafer.jpg',
  },
];

export const HomePage: React.FC = () => {
  const { fitProfile, updateFitProfile, audience, setAudience } = useStore();
  const trending = PRODUCTS.filter((p) => {
    if (!p.isTrending) return false;
    if (audience === 'men') return p.gender === 'men' || p.gender === 'unisex';
    if (audience === 'women') return p.gender === 'women' || p.gender === 'unisex';
    if (audience === 'kids') return p.gender === 'kids';
    return true;
  }).slice(0, 8);
  const heroProduct = PRODUCTS[0];
  const heroRec = computeFitRecommendation(heroProduct, fitProfile);

  return (
    <div className="bg-[#FAF9F6]">
      {/* ================= HERO SPLIT EDITORIAL + 3D STAGE ================= */}
      <section className="relative overflow-hidden border-b border-[#E5E1D9]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-148px)]">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 relative flex flex-col justify-between px-4 sm:px-6 lg:px-12 py-12 lg:py-16">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F2F0EC] border border-[#E5E1D9] text-[11px] uppercase tracking-[0.16em] text-[#0D0D0D]">
                <Sparkles className="w-3.5 h-3.5 text-[#1E3A8A]" />
                <span>Autumn / Winter ’26 · AI Fit Architecture</span>
              </div>

              <h1 className="font-editorial text-[52px] sm:text-[68px] xl:text-[82px] leading-[0.94] tracking-[-0.02em] text-[#0D0D0D]">
                Dress with
                <br />
                <span className="italic font-normal text-[#1E3A8A]">Precision</span>
                <br />
                Confidence.
              </h1>

              <p className="text-[15px] sm:text-[16px] text-[#5C5954] max-w-md leading-relaxed">
                StyleIQ pairs editorial luxury garments with an AI outfit engineer and live 3D Fit
                Twin — so every silhouette matches your proportions before it ships.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to="/builder"
                  className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#0D0D0D] hover:bg-[#1E3A8A] text-[#FAF9F6] text-xs font-medium uppercase tracking-[0.16em] rounded-sm transition-colors"
                >
                  <Wand2 className="w-4 h-4" />
                  <span>Build AI Outfit</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/fit-lab"
                  className="inline-flex items-center gap-2 px-6 py-4 border border-[#0D0D0D] text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-[#FAF9F6] text-xs font-medium uppercase tracking-[0.16em] rounded-sm transition-colors"
                >
                  <ScanLine className="w-4 h-4" />
                  <span>Open 3D Fit Lab</span>
                </Link>
              </div>
            </motion.div>

            {/* Bottom Live Telemetry Strip */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-12 pt-8 border-t border-[#E5E1D9] grid grid-cols-3 gap-6 max-w-lg"
            >
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-medium text-[#0D0D0D]">96.2%</p>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#5C5954] mt-1">
                  Fit Accuracy
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-medium text-[#0D0D0D]">−82%</p>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#5C5954] mt-1">
                  Return Rate
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-medium text-[#0D0D0D]">400+</p>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#5C5954] mt-1">
                  Body Landmarks
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right Split: Editorial Photography + Interactive 3D Couture Form */}
          <div className="lg:col-span-6 relative bg-[#ECE8DF] min-h-[480px] lg:min-h-full">
            <img
              src="/images/hero-editorial.jpg"
              alt="StyleIQ Autumn Winter Editorial Campaign"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#0D0D0D]/55 via-[#0D0D0D]/15 to-transparent" />

            {/* Floating 3D Couture Form Glass Stage */}
            <div className="hidden sm:block absolute right-6 top-6 w-[230px] h-[290px] xl:w-[270px] xl:h-[330px] glass-panel rounded-sm overflow-hidden shadow-2xl border border-white/40">
              <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between z-10 pointer-events-none">
                <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-[#0D0D0D]">
                  3D Fit Twin · Live
                </span>
                <span className="w-2 h-2 rounded-full bg-[#245C4B] animate-pulse" />
              </div>
              <HeroFashionScene />
              <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between z-10 pointer-events-none">
                <span className="text-[10px] font-mono text-[#5C5954]">Drag to rotate</span>
                <span className="text-[10px] font-mono font-semibold text-[#1E3A8A]">
                  Size {heroRec.recommendedSize}
                </span>
              </div>
            </div>

            {/* Bottom Floating Confidence Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="absolute left-4 right-4 sm:left-8 sm:right-auto bottom-6 sm:bottom-8 max-w-sm glass-dark text-[#FAF9F6] p-4 sm:p-5 rounded-sm"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-emerald-300">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Size-Confidence Verified
                  </span>
                  <p className="font-editorial text-xl mt-1">{heroProduct.name}</p>
                  <p className="text-xs text-white/70 mt-0.5">
                    Recommended: <strong className="text-white">Size {heroRec.recommendedSize}</strong> ·{' '}
                    <span className="font-mono text-emerald-300">{heroRec.confidence}% match</span>
                  </p>
                </div>
                <Link
                  to={`/product/${heroProduct.slug}`}
                  className="shrink-0 w-10 h-10 rounded-full bg-[#FAF9F6] dark:bg-[#F5F3EE] text-[#0D0D0D] dark:text-[#0A0A0C] flex items-center justify-center hover:bg-[#8FA8FF] dark:hover:bg-[#8FA8FF] transition-colors"
                  aria-label="Inspect hero piece"
                >
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================= MARQUEE TICKER ================= */}
      <div className="overflow-hidden border-b border-[#E5E1D9] bg-[#F2F0EC] py-3.5">
        <div className="flex whitespace-nowrap animate-marquee gap-12 text-[11px] font-mono uppercase tracking-[0.22em] text-[#5C5954]">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-12 shrink-0">
              <span>AI Outfit Architecture</span>
              <span className="text-[#1E3A8A]">◆</span>
              <span>Real-Time 3D Fit Twin</span>
              <span className="text-[#1E3A8A]">◆</span>
              <span>Zero-Return Precision Sizing</span>
              <span className="text-[#1E3A8A]">◆</span>
              <span>Italian Virgin Wool & Cashmere</span>
              <span className="text-[#1E3A8A]">◆</span>
              <span>Color Harmony Engine</span>
              <span className="text-[#1E3A8A]">◆</span>
              <span>Complimentary Express Shipping</span>
              <span className="text-[#1E3A8A]">◆</span>
            </div>
          ))}
        </div>
      </div>

      {/* ================= CLASSIC DEPARTMENTS: WOMEN · MEN · KIDS ================= */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-20 pb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9C7E4F] dark:text-[#C9A86A]">
              Classic Departments
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl mt-2 tracking-[-0.015em]">
              Women, Men &amp; Kids
            </h2>
          </div>
          <Link
            to="/shop"
            onClick={() => setAudience('all')}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#0D0D0D] border-b border-[#0D0D0D] pb-1 self-start sm:self-auto hover:text-[#1E3A8A] hover:border-[#1E3A8A] transition-colors"
          >
            <span>Browse All Departments</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {DEPARTMENTS.map((dept, idx) => (
            <motion.div
              key={dept.key}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
            >
              <Tilt3DCard maxTilt={3.5}>
                <Link
                  to={`/shop?department=${dept.key}`}
                  onClick={() => setAudience(dept.key)}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-sm bg-[#F2F0EC] border border-[#E5E1D9]"
                >
                  <img
                    src={dept.image}
                    alt={`${dept.title} Collection`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/72 via-[#0D0D0D]/12 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-[#FAF9F6] flex items-end justify-between gap-3">
                    <div>
                      <p className="font-editorial text-4xl leading-none">{dept.title}</p>
                      <p className="text-[11px] text-white/80 mt-2 uppercase tracking-[0.14em]">
                        {dept.subtitle}
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-full border border-white/40 flex items-center justify-center group-hover:bg-[#FAF9F6] group-hover:text-[#0D0D0D] transition-colors shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= CLEAN CLASSIC 3D ATELIER PHILOSOPHY BAND ================= */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center bg-[#F2F0EC] border border-[#E5E1D9] rounded-sm overflow-hidden">
          <div className="lg:col-span-5 h-[320px] sm:h-[380px] relative">
            <AtelierOrb3D />
            <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#5C5954]">
              Drag to orbit · 3D Atelier Core
            </span>
          </div>
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 space-y-5">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9C7E4F] dark:text-[#C9A86A]">
              Timeless Tailoring · Modern Science
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl leading-[1.02]">
              Clean classic forms,
              <br />
              calibrated to <span className="italic">every generation</span>.
            </h2>
            <p className="text-sm text-[#5C5954] max-w-xl leading-relaxed">
              From structured wool suiting for Men and fluid cashmere coats for Women to soft,
              breathable organic essentials for Kids — every silhouette is mapped across 400+
              body landmarks for enduring fit and quiet confidence.
            </p>
            <div className="grid grid-cols-3 gap-6 pt-3 border-t border-[#E5E1D9] max-w-lg">
              <div>
                <p className="font-editorial text-2xl sm:text-3xl text-[#0D0D0D]">Classic</p>
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#5C5954]">
                  Zero Logos
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl sm:text-3xl text-[#0D0D0D]">3D Fit</p>
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#5C5954]">
                  Live Morph
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl sm:text-3xl text-[#0D0D0D]">Family</p>
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#5C5954]">
                  Women · Men · Kids
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CURATED CATEGORIES ================= */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#5C5954]">
              Curated Wardrobe
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl mt-2 tracking-[-0.015em]">
              Shop by Architecture
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#0D0D0D] border-b border-[#0D0D0D] pb-1 self-start sm:self-auto hover:text-[#1E3A8A] hover:border-[#1E3A8A] transition-colors"
          >
            <span>Explore Full Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {CATEGORIES.map((cat, idx) => (
            <motion.div
              key={cat.key}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
            >
              <Tilt3DCard maxTilt={3.5}>
              <Link
                to={`/shop?category=${cat.key}`}
                className="group relative block aspect-[3/4] overflow-hidden rounded-sm bg-[#F2F0EC]"
              >
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/70 via-[#0D0D0D]/10 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-[#FAF9F6]">
                  <p className="font-editorial text-2xl sm:text-3xl leading-none">{cat.title}</p>
                  <p className="text-[11px] text-white/75 mt-1.5 uppercase tracking-[0.12em]">
                    {cat.subtitle}
                  </p>
                </div>
              </Link>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= LIVE SIZE-CONFIDENCE INTERACTIVE SIMULATOR ================= */}
      <section className="bg-[#0D0D0D] text-[#FAF9F6] py-20 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 text-[10px] font-mono uppercase tracking-[0.18em] text-emerald-300">
              <ScanLine className="w-3.5 h-3.5" />
              Live Size-Confidence Engine
            </span>
            <h2 className="font-editorial text-4xl sm:text-5xl leading-[1.02]">
              Adjust your frame.
              <br />
              Watch every size <span className="italic text-[#8FA8FF]">adapt</span>.
            </h2>
            <p className="text-sm text-white/68 leading-relaxed max-w-md">
              Slide your height, chest, or preferred drape below. StyleIQ immediately recalculates
              your personalized confidence score across every garment in the storefront.
            </p>

            {/* Quick Live Sliders */}
            <div className="space-y-5 pt-2">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-white/65 uppercase tracking-[0.12em]">Height</span>
                  <span className="font-mono">{formatLength(fitProfile.heightCm, fitProfile.unit)}</span>
                </div>
                <input
                  type="range"
                  min={155}
                  max={200}
                  value={fitProfile.heightCm}
                  onChange={(e) => updateFitProfile({ heightCm: Number(e.target.value) })}
                  className="styleiq-slider-dark"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-white/65 uppercase tracking-[0.12em]">Weight</span>
                  <span className="font-mono">{formatWeight(fitProfile.weightKg, fitProfile.unit)}</span>
                </div>
                <input
                  type="range"
                  min={45}
                  max={115}
                  value={fitProfile.weightKg}
                  onChange={(e) => updateFitProfile({ weightKg: Number(e.target.value) })}
                  className="styleiq-slider-dark"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-white/65 uppercase tracking-[0.12em]">Chest</span>
                  <span className="font-mono">{formatLength(fitProfile.chestCm, fitProfile.unit)}</span>
                </div>
                <input
                  type="range"
                  min={82}
                  max={122}
                  value={fitProfile.chestCm}
                  onChange={(e) => updateFitProfile({ chestCm: Number(e.target.value) })}
                  className="styleiq-slider-dark"
                />
              </div>

              <div className="flex gap-2 pt-2">
                {(['sculpted', 'tailored', 'relaxed'] as const).map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => updateFitProfile({ preference: pref })}
                    className={`flex-1 py-2.5 text-[11px] uppercase tracking-[0.12em] rounded-sm border transition-colors cursor-pointer ${
                      fitProfile.preference === pref
                        ? 'bg-[#FAF9F6] dark:bg-[#F5F3EE] text-[#0D0D0D] dark:text-[#0A0A0C] border-[#FAF9F6] dark:border-[#F5F3EE] font-semibold'
                        : 'border-white/20 text-white/70 hover:border-white/50'
                    }`}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>

            <Link
              to="/fit-lab"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-emerald-300 hover:text-white transition-colors pt-2"
            >
              <span>Launch Full 3D Fit Twin Studio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Right Live Scored Garment Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PRODUCTS.slice(0, 3).map((p) => {
              const r = computeFitRecommendation(p, fitProfile);
              return (
                <Link
                  key={p.id}
                  to={`/product/${p.slug}`}
                  className="bg-white/[0.06] border border-white/12 rounded-sm p-4 hover:bg-white/[0.1] transition-colors flex flex-col gap-3"
                >
                  <div className="aspect-[3/4] overflow-hidden rounded-sm bg-white/5">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium truncate">{p.name}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[11px] font-mono text-white/60">Recommended</span>
                      <span className="px-2 py-0.5 bg-[#1E3A8A] text-white text-[11px] font-mono rounded-sm">
                        {r.recommendedSize}
                      </span>
                    </div>
                    <div className="mt-2">
                      <div className="flex justify-between text-[10px] font-mono mb-1">
                        <span className="text-emerald-300">{r.label}</span>
                        <span>{r.confidence}%</span>
                      </div>
                      <div className="h-1 bg-white/15 rounded-full overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ width: `${r.confidence}%` }}
                          transition={{ duration: 0.35 }}
                          className="h-full bg-emerald-300"
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= TRENDING EDITORIAL GRID ================= */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#5C5954]">
              Personalized to Your Fit Twin
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl mt-2 tracking-[-0.015em]">
              Trending This Season
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#0D0D0D] border-b border-[#0D0D0D] pb-1 self-start sm:self-auto"
          >
            <span>View All {PRODUCTS.length} Pieces</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
          {trending.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>

      {/* ================= AI OUTFIT BUILDER SPOTLIGHT BANNER ================= */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#F2F0EC] border border-[#E5E1D9] rounded-sm overflow-hidden">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center space-y-6">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#1E3A8A]">
              <Layers className="w-4 h-4" />
              <span>Signature Feature · Smart Outfit Builder</span>
            </div>
            <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl leading-[0.98]">
              One occasion.
              <br />
              Complete <span className="italic">harmonized</span> look in seconds.
            </h2>
            <p className="text-sm sm:text-[15px] text-[#5C5954] max-w-md leading-relaxed">
              Select your occasion, weather, palette, and budget. Our styling engine scores color
              harmony, fabric pairing, and fit confidence across every layer — with a 3D layered
              silhouette preview and 10% bundle savings.
            </p>
            <div className="flex flex-wrap gap-2">
              {['Boardroom', 'Gallery Opening', 'Smart Casual', 'Evening Luxe'].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-white border border-[#E5E1D9] text-[11px] text-[#5C5954] rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/builder"
                className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#0D0D0D] hover:bg-[#1E3A8A] text-[#FAF9F6] text-xs font-medium uppercase tracking-[0.16em] rounded-sm transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Launch Outfit Builder</span>
              </Link>
              <Link
                to="/lookbook"
                className="inline-flex items-center gap-2 px-6 py-4 border border-[#0D0D0D] text-xs font-medium uppercase tracking-[0.16em] rounded-sm hover:bg-[#0D0D0D] hover:text-white transition-colors"
              >
                <span>Shoppable Lookbook</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[380px]">
            <img
              src="/images/lookbook-tailoring.jpg"
              alt="StyleIQ Editorial Tailoring Lookbook"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-6 right-6 glass-panel px-4 py-2.5 rounded-sm shadow-lg">
              <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#5C5954]">
                AI Style Harmony
              </p>
              <p className="font-mono text-2xl font-semibold text-[#1E3A8A]">97 / 100</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
