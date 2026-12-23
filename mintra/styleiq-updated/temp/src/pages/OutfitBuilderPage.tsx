import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Box,
  Check,
  CloudSun,
  LayoutGrid,
  Lock,
  Palette,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Unlock,
  Wand2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { getProductById, PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import type {
  OccasionTag,
  OutfitGenerationConfig,
  OutfitSlot,
  PaletteTag,
  Product,
  WeatherTag,
} from '../types';
import { generateAIOutfit, scoreOutfit } from '../utils/outfitEngine';
import { computeFitRecommendation, formatPrice } from '../utils/fitEngine';
import { OutfitStack3D } from '../components/three/OutfitStack3D';

const SLOT_META: { slot: OutfitSlot; label: string; hint: string }[] = [
  { slot: 'outerwear', label: 'Outer Layer', hint: 'Coat, blazer, or jacket' },
  { slot: 'top', label: 'Base Top', hint: 'Knitwear or architectural shirt' },
  { slot: 'bottom', label: 'Tailored Bottoms', hint: 'Pleated wool drape' },
  { slot: 'footwear', label: 'Footwear', hint: 'Loafer or court sneaker' },
];

const OCCASIONS: OccasionTag[] = [
  'Festive',
  'Boardroom',
  'Smart Casual',
  'Evening Luxe',
  'Weekend Street',
  'Gallery Opening',
  'Resort',
];

const WEATHERS: { key: WeatherTag; label: string }[] = [
  { key: 'cool', label: 'Cool · 14°C' },
  { key: 'mild', label: 'Mild · 22°C' },
  { key: 'warm', label: 'Warm · 30°C' },
];

const PALETTES: { key: PaletteTag; label: string; colors: string[] }[] = [
  { key: 'monochrome', label: 'Monochrome', colors: ['#141414', '#5A5D62', '#EFECE6'] },
  { key: 'earth', label: 'Earth Tones', colors: ['#43312A', '#B78A5B', '#DFD7C8'] },
  { key: 'coastal', label: 'Coastal', colors: ['#9E9080', '#C7D6E4', '#F3F2EE'] },
  { key: 'contrast', label: 'Bold Contrast', colors: ['#141414', '#1E3A8A', '#F3F2EE'] },
];

export const OutfitBuilderPage: React.FC = () => {
  const {
    fitProfile,
    audience,
    builderSeed,
    setBuilderSeed,
    addOutfitToCart,
    saveLook,
    savedLooks,
  } = useStore();

  const [builderDept, setBuilderDept] = useState<'men' | 'women' | 'kids'>(() =>
    audience === 'women' ? 'women' : audience === 'kids' ? 'kids' : 'men'
  );

  const deptProducts = useMemo(
    () =>
      PRODUCTS.filter((p) =>
        builderDept === 'kids'
          ? p.gender === 'kids'
          : p.gender === builderDept || p.gender === 'unisex'
      ),
    [builderDept]
  );

  const [config, setConfig] = useState<OutfitGenerationConfig>({
    occasion: 'Gallery Opening',
    weather: 'cool',
    palette: 'monochrome',
    maxBudget: 55000,
  });

  const [seed, setSeed] = useState(0);
  const [lockedSlots, setLockedSlots] = useState<Partial<Record<OutfitSlot, boolean>>>(() => {
    if (!builderSeed) return {};
    const locks: Partial<Record<OutfitSlot, boolean>> = {};
    (Object.keys(builderSeed) as OutfitSlot[]).forEach((slot) => {
      if (builderSeed[slot] && getProductById(builderSeed[slot]!)) {
        locks[slot] = true;
      }
    });
    return locks;
  });
  const [outfit, setOutfit] = useState<Partial<Record<OutfitSlot, Product>>>(() => {
    const seedProducts: Partial<Record<OutfitSlot, Product>> = {};
    if (builderSeed) {
      (Object.keys(builderSeed) as OutfitSlot[]).forEach((slot) => {
        const id = builderSeed[slot];
        const p = id ? getProductById(id) : undefined;
        if (p) seedProducts[slot] = p;
      });
    }
    return generateAIOutfit(deptProducts, config, seedProducts, fitProfile, 0);
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [canvasMode, setCanvasMode] = useState<'grid' | '3d'>('grid');
  const [swapSlot, setSwapSlot] = useState<OutfitSlot | null>(null);

  // Clear consumed seed after mount
  useEffect(() => {
    if (builderSeed) {
      setBuilderSeed(null);
    }
  }, [builderSeed, setBuilderSeed]);

  const breakdown = useMemo(
    () => scoreOutfit(outfit, config, fitProfile),
    [outfit, config, fitProfile]
  );

  const handleDeptSwitch = (next: 'men' | 'women' | 'kids') => {
    setBuilderDept(next);
    setLockedSlots({});
    const filtered = PRODUCTS.filter((p) =>
      next === 'kids' ? p.gender === 'kids' : p.gender === next || p.gender === 'unisex'
    );
    setOutfit(generateAIOutfit(filtered, config, {}, fitProfile, seed + 1));
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    const nextSeed = seed + 1;
    setSeed(nextSeed);

    const lockedMap: Partial<Record<OutfitSlot, Product>> = {};
    (Object.keys(lockedSlots) as OutfitSlot[]).forEach((s) => {
      if (lockedSlots[s] && outfit[s]) {
        lockedMap[s] = outfit[s];
      }
    });

    window.setTimeout(() => {
      setOutfit(generateAIOutfit(deptProducts, config, lockedMap, fitProfile, nextSeed));
      setIsGenerating(false);
    }, 520);
  };

  const toggleLock = (slot: OutfitSlot) => {
    setLockedSlots((prev) => ({ ...prev, [slot]: !prev[slot] }));
  };

  const handleSwap = (slot: OutfitSlot, product: Product) => {
    setOutfit((prev) => ({ ...prev, [slot]: product }));
    setLockedSlots((prev) => ({ ...prev, [slot]: true }));
    setSwapSlot(null);
  };

  const handleSaveLook = () => {
    const items: Partial<Record<OutfitSlot, string>> = {};
    (Object.keys(outfit) as OutfitSlot[]).forEach((s) => {
      if (outfit[s]) items[s] = outfit[s]!.id;
    });
    saveLook({
      name: `${config.occasion} · ${
        PALETTES.find((p) => p.key === config.palette)?.label ?? 'Edit'
      }`,
      occasion: config.occasion,
      palette: config.palette,
      harmonyScore: breakdown.harmonyScore,
      avgFitScore: breakdown.avgFitScore,
      items,
    });
  };

  const handleAddCompleteLook = () => {
    const items: Partial<Record<OutfitSlot, string>> = {};
    (Object.keys(outfit) as OutfitSlot[]).forEach((s) => {
      if (outfit[s]) items[s] = outfit[s]!.id;
    });
    addOutfitToCart(items);
  };

  const swapCandidates = useMemo(
    () => (swapSlot ? deptProducts.filter((p) => p.slot === swapSlot) : []),
    [swapSlot, deptProducts]
  );

  const bundleTotal = breakdown.totalPrice - breakdown.bundleSavings;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-12">
      {/* Page Title */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E5E1D9]">
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#1E3A8A]">
            <Wand2 className="w-3.5 h-3.5" />
            StyleIQ Intelligence Studio
          </span>
          <h1 className="font-editorial text-4xl sm:text-6xl mt-2 leading-[0.98]">
            AI Smart Outfit <span className="italic">Builder</span>
          </h1>
          <p className="text-sm text-[#5C5954] mt-2 max-w-xl">
            Lock your favorite pieces, dial in occasion and palette, and generate a cohesive,
            size-verified ensemble in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Men / Women / Kids Builder Department Switch */}
          <div className="inline-flex bg-[#F2F0EC] border border-[#E5E1D9] p-1 rounded-sm">
            {(['men', 'women', 'kids'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDeptSwitch(d)}
                className={`px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] rounded-sm cursor-pointer transition-colors ${
                  builderDept === d ? 'bg-[#0D0D0D] text-white font-semibold' : 'text-[#5C5954]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="inline-flex bg-[#F2F0EC] border border-[#E5E1D9] p-1 rounded-sm">
            <button
              type="button"
              onClick={() => setCanvasMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] rounded-sm cursor-pointer transition-colors ${
                canvasMode === 'grid' ? 'bg-[#0D0D0D] text-white' : 'text-[#5C5954]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Flatlay</span>
            </button>
            <button
              type="button"
              onClick={() => setCanvasMode('3d')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] rounded-sm cursor-pointer transition-colors ${
                canvasMode === '3d' ? 'bg-[#0D0D0D] text-white' : 'text-[#5C5954]'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Layers</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
        {/* LEFT CONTROL SIDEBAR */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="p-6 bg-white border border-[#E5E1D9] rounded-sm space-y-6">
            {/* Occasion */}
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C5954] mb-3">
                01 · Occasion
              </p>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, occasion: occ }))}
                    className={`px-3 py-1.5 text-xs rounded-full border transition-colors cursor-pointer ${
                      config.occasion === occ
                        ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                        : 'bg-[#FAF9F6] text-[#5C5954] border-[#E5E1D9] hover:border-[#0D0D0D]'
                    }`}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            {/* Weather */}
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C5954] mb-3">
                <CloudSun className="w-3.5 h-3.5" /> 02 · Climate
              </p>
              <div className="grid grid-cols-3 gap-2">
                {WEATHERS.map((w) => (
                  <button
                    key={w.key}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, weather: w.key }))}
                    className={`py-2 px-1 text-[11px] rounded-sm border transition-colors cursor-pointer ${
                      config.weather === w.key
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                        : 'bg-[#FAF9F6] text-[#5C5954] border-[#E5E1D9]'
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Palette */}
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C5954] mb-3">
                <Palette className="w-3.5 h-3.5" /> 03 · Color Direction
              </p>
              <div className="grid grid-cols-2 gap-2">
                {PALETTES.map((pal) => (
                  <button
                    key={pal.key}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, palette: pal.key }))}
                    className={`p-2.5 rounded-sm border text-left transition-all cursor-pointer ${
                      config.palette === pal.key
                        ? 'border-[#0D0D0D] bg-[#F2F0EC]'
                        : 'border-[#E5E1D9] bg-white hover:border-[#8F897F]'
                    }`}
                  >
                    <div className="flex items-center gap-1 mb-1.5">
                      {pal.colors.map((hex) => (
                        <span
                          key={hex}
                          className="w-4 h-4 rounded-full border border-black/10"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-[#0D0D0D]">{pal.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Max Budget */}
            <div>
              <div className="flex justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C5954] mb-2">
                <span>04 · Look Budget</span>
                <span className="text-[#0D0D0D] font-semibold">
                  {formatPrice(config.maxBudget)}
                </span>
              </div>
              <input
                type="range"
                min={25000}
                max={75000}
                step={2500}
                value={config.maxBudget}
                onChange={(e) => setConfig((c) => ({ ...c, maxBudget: Number(e.target.value) }))}
                className="styleiq-slider"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-4 bg-[#0D0D0D] hover:bg-[#1E3A8A] text-[#FAF9F6] text-xs font-medium uppercase tracking-[0.16em] rounded-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'Composing Look…' : 'Generate AI Look'}</span>
            </button>
          </div>

          {/* Live AI Harmony Score Card */}
          <div className="p-6 bg-[#0D0D0D] text-[#FAF9F6] rounded-sm space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-emerald-300">
                  Live AI Harmony Score
                </p>
                <p className="font-mono text-5xl font-medium mt-1">
                  {breakdown.harmonyScore}
                  <span className="text-lg text-white/45">/100</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/55">
                  Avg Fit Match
                </p>
                <p className="font-mono text-2xl text-emerald-300 mt-1">
                  {breakdown.avgFitScore}%
                </p>
              </div>
            </div>

            {/* Sub-scores */}
            <div className="space-y-2.5 text-[11px]">
              {[
                { label: 'Palette Coherence', value: breakdown.colorScore },
                { label: 'Occasion Fit', value: breakdown.occasionScore },
                { label: 'Climate Balance', value: breakdown.weatherScore },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between mb-1">
                    <span className="text-white/70">{m.label}</span>
                    <span className="font-mono">{m.value}%</span>
                  </div>
                  <div className="h-1 bg-white/15 rounded-full overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={{ width: `${m.value}%` }}
                      transition={{ duration: 0.4 }}
                      className="h-full bg-[#8FA8FF]"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Palette Swatch Strip */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/50">
                Palette
              </span>
              <div className="flex gap-1.5">
                {breakdown.paletteSwatches.map((hex, i) => (
                  <span
                    key={`${hex}-${i}`}
                    className="w-5 h-5 rounded-full border border-white/25"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <p className="text-xs text-white/72 leading-relaxed border-t border-white/12 pt-4">
              <Sparkles className="w-3.5 h-3.5 inline mr-1.5 text-emerald-300" />
              {breakdown.rationale}
            </p>

            {/* Pricing & Bundle CTA */}
            <div className="pt-2 border-t border-white/12 space-y-3">
              <div className="flex justify-between items-baseline">
                <div>
                  <span className="text-xs text-white/60 block">Complete Look (10% off)</span>
                  <span className="font-mono text-xl font-semibold">
                    {formatPrice(bundleTotal)}
                  </span>
                  {breakdown.bundleSavings > 0 && (
                    <span className="ml-2 text-xs font-mono text-emerald-300">
                      Save {formatPrice(breakdown.bundleSavings)}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleAddCompleteLook}
                  className="flex-1 py-3.5 bg-[#FAF9F6] dark:bg-[#F5F3EE] hover:bg-emerald-300 dark:hover:bg-emerald-300 text-[#0D0D0D] dark:text-[#0A0A0C] text-[11px] font-semibold uppercase tracking-[0.14em] rounded-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add Complete Look</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveLook}
                  aria-label="Save look"
                  className="px-4 border border-white/25 hover:border-white rounded-sm cursor-pointer transition-colors"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* RIGHT CANVAS: Interactive Outfit Slots OR 3D Layered Silhouette */}
        <section className="lg:col-span-8 space-y-8">
          {canvasMode === '3d' ? (
            <div className="bg-[#F2F0EC] border border-[#E5E1D9] rounded-sm p-4 sm:p-6 h-[560px] relative">
              <div className="absolute top-5 left-5 z-10 pointer-events-none">
                <span className="px-3 py-1 bg-white/85 backdrop-blur-md border border-[#E5E1D9] rounded-full text-[10px] font-mono uppercase tracking-[0.16em]">
                  3D Layered Silhouette · Drag to Rotate
                </span>
              </div>
              <OutfitStack3D
                outerHex={outfit.outerwear?.dominantHex ?? '#181818'}
                topHex={outfit.top?.dominantHex ?? '#EDE8DE'}
                bottomHex={outfit.bottom?.dominantHex ?? '#34363A'}
                footwearHex={outfit.footwear?.dominantHex ?? '#141414'}
                harmonyScore={breakdown.harmonyScore}
              />
              <div className="absolute bottom-5 inset-x-5 flex flex-wrap justify-center gap-2 z-10">
                {SLOT_META.slice(0, 4).map(({ slot, label }) => {
                  const p = outfit[slot];
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSwapSlot(slot)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/92 backdrop-blur-md border border-[#E5E1D9] rounded-full text-[11px] hover:border-[#0D0D0D] cursor-pointer"
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/15"
                        style={{ backgroundColor: p?.dominantHex ?? '#ccc' }}
                      />
                      <span className="font-medium">{label}:</span>
                      <span className="text-[#5C5954] max-w-[120px] truncate">
                        {p?.name ?? 'Select'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {SLOT_META.map(({ slot, label, hint }) => {
                const item = outfit[slot];
                const locked = Boolean(lockedSlots[slot]);
                const rec = item ? computeFitRecommendation(item, fitProfile) : null;

                return (
                  <motion.div
                    key={slot}
                    layout
                    className={`bg-white border rounded-sm overflow-hidden flex flex-col transition-all ${
                      locked ? 'border-[#1E3A8A] shadow-sm' : 'border-[#E5E1D9]'
                    }`}
                  >
                    <div className="px-4 py-3 border-b border-[#E5E1D9]/80 flex items-center justify-between bg-[#FAF9F6]">
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#5C5954]">
                          {label}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleLock(slot)}
                        className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono rounded-sm cursor-pointer transition-colors ${
                          locked
                            ? 'bg-[#1E3A8A] text-white'
                            : 'text-[#5C5954] hover:bg-[#F2F0EC]'
                        }`}
                      >
                        {locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                        <span>{locked ? 'Locked' : 'Lock'}</span>
                      </button>
                    </div>

                    {item && rec ? (
                      <>
                        <div className="relative aspect-[3/4] bg-[#F2F0EC] overflow-hidden">
                          <img
                            src={item.image}
                            alt={item.name}
                            className={`w-full h-full object-cover transition-opacity duration-300 ${
                              isGenerating && !locked ? 'opacity-40' : 'opacity-100'
                            }`}
                          />
                          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#FAF9F6]/90 backdrop-blur-sm rounded-full text-[10px] font-mono text-[#245C4B] border border-black/10">
                            {rec.confidence}% · {rec.recommendedSize}
                          </div>
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div>
                            <p className="text-[13px] font-medium leading-snug text-[#0D0D0D]">
                              {item.name}
                            </p>
                            <p className="text-xs font-mono text-[#5C5954] mt-0.5">
                              {formatPrice(item.price)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSwapSlot(slot)}
                            className="w-full py-2 border border-[#DCD7CE] hover:border-[#0D0D0D] text-[11px] uppercase tracking-[0.12em] rounded-sm cursor-pointer transition-colors"
                          >
                            Swap Piece
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="p-8 text-center flex-1 flex flex-col items-center justify-center gap-3">
                        <p className="text-xs text-[#5C5954]">{hint}</p>
                        <button
                          type="button"
                          onClick={() => setSwapSlot(slot)}
                          className="px-4 py-2 bg-[#0D0D0D] text-white text-[11px] uppercase tracking-[0.12em] cursor-pointer"
                        >
                          Choose Item
                        </button>
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {/* Summary Banner across bottom */}
              <div className="sm:col-span-2 bg-[#F2F0EC] border border-[#E5E1D9] rounded-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2 max-w-md">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#1E3A8A]">
                    <Sparkles className="w-3.5 h-3.5" />
                    Bundle Advantage
                  </span>
                  <h3 className="font-editorial text-2xl sm:text-3xl leading-tight">
                    Curated & sized as one look.
                  </h3>
                  <p className="text-xs text-[#5C5954] leading-relaxed">
                    Every piece in this canvas is auto-matched to your Fit Twin profile with an
                    automatic 10% complete-look discount applied at checkout.
                  </p>
                </div>
                <div className="space-y-2 text-[11px] text-[#0D0D0D] shrink-0">
                  <p className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#245C4B]" /> Auto-sized to {fitProfile.name}
                    ’s Fit Twin
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#245C4B]" /> Color harmony verified (
                    {breakdown.colorScore}%)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Saved Wardrobe Looks */}
          {savedLooks.length > 0 && (
            <div className="pt-6 border-t border-[#E5E1D9]">
              <h2 className="font-editorial text-2xl sm:text-3xl mb-4">
                Saved Looks ({savedLooks.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {savedLooks.slice(0, 4).map((look) => {
                  const previewIds = Object.values(look.items).filter(Boolean).slice(0, 3) as string[];
                  return (
                    <div
                      key={look.id}
                      className="p-4 bg-white border border-[#E5E1D9] rounded-sm flex items-center gap-4"
                    >
                      <div className="flex -space-x-4 shrink-0">
                        {previewIds.map((id) => {
                          const p = getProductById(id);
                          return p ? (
                            <img
                              key={id}
                              src={p.image}
                              alt=""
                              className="w-12 h-16 object-cover rounded-sm border-2 border-white shadow-xs"
                            />
                          ) : null;
                        })}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium truncate">{look.name}</p>
                        <p className="text-[11px] font-mono text-[#245C4B] mt-0.5">
                          {look.harmonyScore}% Harmony · {look.avgFitScore}% Fit
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            const next: Partial<Record<OutfitSlot, Product>> = {};
                            (Object.keys(look.items) as OutfitSlot[]).forEach((s) => {
                              const id = look.items[s];
                              const prod = id ? getProductById(id) : undefined;
                              if (prod) next[s] = prod;
                            });
                            setOutfit(next);
                          }}
                          className="mt-1.5 text-[10px] font-mono uppercase tracking-[0.12em] underline text-[#1E3A8A] cursor-pointer"
                        >
                          Load Look
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* SWAP ITEM MODAL */}
      <AnimatePresence>
        {swapSlot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSwapSlot(null)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="relative w-full max-w-2xl bg-[#FAF9F6] border border-[#E5E1D9] rounded-sm shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
            >
              <div className="px-6 py-4 border-b border-[#E5E1D9] flex items-center justify-between">
                <h3 className="font-editorial text-2xl capitalize">Swap {swapSlot}</h3>
                <button
                  type="button"
                  onClick={() => setSwapSlot(null)}
                  className="p-1.5 cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-4">
                {swapCandidates.map((cand) => {
                  const rec = computeFitRecommendation(cand, fitProfile);
                  const active = outfit[swapSlot]?.id === cand.id;
                  return (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => handleSwap(swapSlot, cand)}
                      className={`text-left border rounded-sm overflow-hidden transition-all cursor-pointer ${
                        active ? 'border-[#1E3A8A] ring-1 ring-[#1E3A8A]' : 'border-[#E5E1D9] hover:border-[#0D0D0D]'
                      }`}
                    >
                      <div className="aspect-[3/4] bg-[#F2F0EC] relative">
                        <img src={cand.image} alt={cand.name} className="w-full h-full object-cover" />
                        <span className="absolute top-2 left-2 px-1.5 py-0.5 bg-[#FAF9F6]/90 text-[9px] font-mono rounded-full text-[#245C4B]">
                          {rec.confidence}% · {rec.recommendedSize}
                        </span>
                      </div>
                      <div className="p-2.5">
                        <p className="text-[12px] font-medium line-clamp-1">{cand.name}</p>
                        <p className="text-[11px] font-mono text-[#5C5954]">
                          {formatPrice(cand.price)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
