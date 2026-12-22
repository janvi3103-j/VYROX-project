import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Layers, Plus, Sparkles } from 'lucide-react';
import { LOOKBOOK_STORIES } from '../data/lookbook';
import { getProductById } from '../data/products';
import { useStore } from '../context/StoreContext';
import { computeFitRecommendation, formatPrice } from '../utils/fitEngine';

export const LookbookPage: React.FC = () => {
  const { fitProfile, setBuilderSeed } = useStore();
  const navigate = useNavigate();
  const [activePin, setActivePin] = useState<string | null>('p-obsidian-trench');

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 space-y-20">
      <div className="pb-8 border-b border-[#E5E1D9]">
        <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#1E3A8A]">
          Editorial Archive · AW’26
        </p>
        <h1 className="font-editorial text-5xl sm:text-7xl mt-2 leading-[0.95]">
          Shoppable <span className="italic">Lookbook</span>
        </h1>
        <p className="text-sm text-[#5C5954] mt-3 max-w-xl">
          Tap any interactive pin to inspect fit confidence or load the complete editorial
          silhouette straight into the AI Outfit Builder.
        </p>
      </div>

      {LOOKBOOK_STORIES.map((story, idx) => (
        <section
          key={story.id}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
        >
          {/* Interactive Hotspot Photo */}
          <div
            className={`lg:col-span-7 relative aspect-[4/5] sm:aspect-[16/11] bg-[#F2F0EC] rounded-sm overflow-hidden ${
              idx % 2 === 1 ? 'lg:order-2' : ''
            }`}
          >
            <img
              src={story.image}
              alt={story.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

            {story.hotspots.map((pin) => {
              const p = getProductById(pin.productId);
              if (!p) return null;
              const rec = computeFitRecommendation(p, fitProfile);
              const isOpen = activePin === `${story.id}-${pin.productId}`;
              return (
                <div
                  key={pin.productId}
                  style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActivePin(isOpen ? null : `${story.id}-${pin.productId}`)
                    }
                    className="w-8 h-8 rounded-full bg-[#FAF9F6]/90 border border-[#0D0D0D]/40 text-[#0D0D0D] shadow-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
                    aria-label={pin.label}
                  >
                    <Plus
                      className={`w-3.5 h-3.5 transition-transform ${
                        isOpen ? 'rotate-45' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <Link
                      to={`/product/${p.slug}`}
                      className="mt-2 absolute left-1/2 -translate-x-1/2 w-52 glass-panel p-2.5 rounded-sm shadow-xl flex items-center gap-2.5 hover:bg-white transition-colors"
                    >
                      <img
                        src={p.image}
                        alt=""
                        className="w-10 h-14 object-cover rounded-sm shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium truncate text-[#0D0D0D]">
                          {p.name}
                        </p>
                        <p className="text-[10px] font-mono text-[#5C5954]">
                          {formatPrice(p.price)}
                        </p>
                        <p className="text-[9px] font-mono text-[#245C4B]">
                          {rec.confidence}% · Size {rec.recommendedSize}
                        </p>
                      </div>
                    </Link>
                  )}
                </div>
              );
            })}
          </div>

          {/* Story Copy & CTA */}
          <div className={`lg:col-span-5 space-y-5 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
            <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#5C5954]">
              {story.edition} · {story.occasion}
            </span>
            <h2 className="font-editorial text-4xl sm:text-5xl leading-[1.02]">{story.title}</h2>
            <p className="font-editorial italic text-xl text-[#1E3A8A]">{story.subtitle}</p>
            <p className="text-sm text-[#5C5954] leading-relaxed">{story.description}</p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F2F0EC] border border-[#E5E1D9] rounded-full text-xs font-mono">
              <Sparkles className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>AI Harmony Score: {story.harmonyScore}/100</span>
            </div>

            <div className="pt-2 space-y-2 border-t border-[#E5E1D9]">
              {Object.values(story.outfitMap)
                .filter(Boolean)
                .slice(0, 4)
                .map((id) => {
                  const p = getProductById(id!);
                  if (!p) return null;
                  return (
                    <Link
                      key={p.id}
                      to={`/product/${p.slug}`}
                      className="flex items-center justify-between py-2 text-xs hover:text-[#1E3A8A] transition-colors"
                    >
                      <span>{p.name}</span>
                      <span className="font-mono text-[#5C5954]">{formatPrice(p.price)}</span>
                    </Link>
                  );
                })}
            </div>

            <button
              type="button"
              onClick={() => {
                setBuilderSeed(story.outfitMap);
                navigate('/builder');
              }}
              className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#0D0D0D] hover:bg-[#1E3A8A] text-[#FAF9F6] text-xs font-medium uppercase tracking-[0.16em] rounded-sm transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Load into AI Outfit Builder</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      ))}
    </div>
  );
};
