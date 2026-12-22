import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { CATEGORY_LABELS, PRODUCTS } from '../data/products';
import type { AudienceFilter, OccasionTag, ProductCategory } from '../types';
import { useStore } from '../context/StoreContext';
import { computeFitRecommendation, formatPrice } from '../utils/fitEngine';
import { ProductCard } from '../components/ProductCard';

const OCCASIONS: ('All' | OccasionTag)[] = [
  'All',
  'Festive',
  'Boardroom',
  'Smart Casual',
  'Evening Luxe',
  'Weekend Street',
  'Gallery Opening',
  'Resort',
];

type SortKey = 'featured' | 'fit' | 'price-asc' | 'price-desc' | 'newest';

const DEPARTMENTS: { key: AudienceFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'women', label: 'Women' },
  { key: 'men', label: 'Men' },
  { key: 'kids', label: 'Kids' },
];

export const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { fitProfile, audience, setAudience } = useStore();

  const initialCat = (searchParams.get('category') as 'all' | ProductCategory) || 'all';
  const paramDept = searchParams.get('department') as AudienceFilter | null;
  const activeDept: AudienceFilter =
    paramDept && ['all', 'women', 'men', 'kids'].includes(paramDept) ? paramDept : audience;

  const [category, setCategory] = useState<'all' | ProductCategory>(initialCat);
  const [occasion, setOccasion] = useState<'All' | OccasionTag>('All');
  const [maxPrice, setMaxPrice] = useState(25000);
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [showFilters, setShowFilters] = useState(false);

  const handleCategoryChange = (next: 'all' | ProductCategory) => {
    setCategory(next);
    if (next === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', next);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleDeptChange = (next: AudienceFilter) => {
    setAudience(next);
    if (next === 'all') {
      searchParams.delete('department');
    } else {
      searchParams.set('department', next);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const list = PRODUCTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (activeDept !== 'all') {
        if (activeDept === 'kids') {
          if (p.gender !== 'kids') return false;
        } else if (p.gender !== activeDept && p.gender !== 'unisex') {
          return false;
        }
      }
      if (occasion !== 'All' && !p.occasions.includes(occasion)) return false;
      if (p.price > maxPrice) return false;
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'newest') return [...list].sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
    if (sortBy === 'fit') {
      return [...list].sort(
        (a, b) =>
          computeFitRecommendation(b, fitProfile).confidence -
          computeFitRecommendation(a, fitProfile).confidence
      );
    }
    return list;
  }, [category, activeDept, occasion, maxPrice, sortBy, fitProfile]);

  const clearFilters = () => {
    handleCategoryChange('all');
    handleDeptChange('all');
    setOccasion('All');
    setMaxPrice(25000);
    setSortBy('featured');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      {/* Header */}
      <div className="pb-8 border-b border-[#E5E1D9] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#5C5954]">
            Collection · {activeDept === 'all' ? 'All Departments' : activeDept.toUpperCase()}
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl mt-2 leading-none">
            {CATEGORY_LABELS[category] ?? 'All Pieces'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Classic Department Switcher: All · Women · Men · Kids */}
          <div className="inline-flex bg-[#F2F0EC] border border-[#E5E1D9] p-1 rounded-sm">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept.key}
                type="button"
                onClick={() => handleDeptChange(dept.key)}
                className={`px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] rounded-sm cursor-pointer transition-colors ${
                  activeDept === dept.key
                    ? 'bg-[#0D0D0D] text-[#FAF9F6] font-semibold'
                    : 'text-[#5C5954] hover:text-[#0D0D0D]'
                }`}
              >
                {dept.label}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F2F0EC] border border-[#E5E1D9] rounded-full text-[11px] text-[#0D0D0D]">
            <Sparkles className="w-3.5 h-3.5 text-[#1E3A8A]" />
            <span>Ranked with your Fit Twin</span>
          </span>
          <span className="text-xs font-mono text-[#5C5954]">{filteredProducts.length} items</span>
        </div>
      </div>

      {/* Category Pills + Sort Bar */}
      <div className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E5E1D9]/60">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
          {(Object.keys(CATEGORY_LABELS) as ('all' | ProductCategory)[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleCategoryChange(key)}
              className={`px-4 py-2 text-[11px] uppercase tracking-[0.13em] rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                category === key
                  ? 'bg-[#0D0D0D] text-[#FAF9F6]'
                  : 'bg-[#F2F0EC] text-[#5C5954] hover:text-[#0D0D0D]'
              }`}
            >
              {CATEGORY_LABELS[key]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#DCD7CE] hover:border-[#0D0D0D] text-xs rounded-sm cursor-pointer transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="px-3.5 py-2 border border-[#DCD7CE] bg-[#FAF9F6] text-xs rounded-sm focus:outline-none focus:border-[#0D0D0D] cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="fit">Sort: Highest AI Fit Score</option>
            <option value="newest">Sort: New Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <div className="py-6 border-b border-[#E5E1D9] grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#F2F0EC]/40 px-5 -mx-5 sm:mx-0 sm:rounded-sm sm:mt-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C5954] mb-3">
              Department
            </p>
            <div className="flex flex-wrap gap-2">
              {DEPARTMENTS.map((dept) => (
                <button
                  key={dept.key}
                  type="button"
                  onClick={() => handleDeptChange(dept.key)}
                  className={`px-3 py-1.5 text-xs rounded-sm border cursor-pointer ${
                    activeDept === dept.key
                      ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                      : 'bg-white border-[#E5E1D9] text-[#5C5954]'
                  }`}
                >
                  {dept.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C5954] mb-3">
              Occasion
            </p>
            <div className="flex flex-wrap gap-1.5">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setOccasion(occ)}
                  className={`px-2.5 py-1 text-[11px] rounded-full border cursor-pointer ${
                    occasion === occ
                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                      : 'bg-white border-[#E5E1D9] text-[#5C5954]'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C5954] mb-3">
              <span>Max Price</span>
              <span className="text-[#0D0D0D] font-semibold">{formatPrice(maxPrice)}</span>
            </div>
            <input
              type="range"
              min={4000}
              max={25000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="styleiq-slider"
            />
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex items-center gap-1 text-[11px] text-[#5C5954] hover:text-[#0D0D0D] underline cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Reset all filters</span>
            </button>
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="pt-10">
        {filteredProducts.length === 0 ? (
          <div className="py-24 text-center space-y-4">
            <p className="font-editorial text-3xl">No garments match these filters.</p>
            <button
              type="button"
              onClick={clearFilters}
              className="px-6 py-3 bg-[#0D0D0D] text-white text-xs uppercase tracking-[0.14em] cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-12">
            {filteredProducts.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
