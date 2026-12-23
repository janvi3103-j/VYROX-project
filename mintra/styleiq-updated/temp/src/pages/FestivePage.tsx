import React, { useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { getProductBySlug, PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { getRecent } from '../utils/recent';
import type { Product } from '../types';

const field = 'border border-current rounded-sm px-3 py-2 bg-transparent text-sm';

const Grid: React.FC<{ items: Product[] }> = ({ items }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
    {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
  </div>
);

export const FestivePage: React.FC = () => {
  useStore();
  const [query, setQuery] = useState('');
  const [max, setMax] = useState(10000);
  const [sort, setSort] = useState('featured');

  const list = PRODUCTS.filter((p) => p.category === 'dresses' || p.occasions.includes('Festive')).filter(
    (p) => p.price <= max && `${p.name} ${p.colorways[0].name}`.toLowerCase().includes(query.toLowerCase())
  );
  if (sort === 'low') list.sort((a, b) => a.price - b.price);
  if (sort === 'high') list.sort((a, b) => b.price - a.price);

  const recent = getRecent().map(getProductBySlug).filter((p): p is Product => Boolean(p));

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      <h1 className="font-editorial text-4xl sm:text-6xl">Festive Edit</h1>
      <div className="flex flex-wrap items-center gap-3 my-8">
        <input className={field} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search colour or name" />
        <label className="text-sm">
          Under ₹{max.toLocaleString('en-IN')}
          <input type="range" min={3000} max={10000} step={500} value={max}
            onChange={(e) => setMax(Number(e.target.value))} className="ml-2 align-middle" />
        </label>
        <select className={field} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="featured">Featured</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>
      {list.length ? <Grid items={list} /> : <p>No sets match. Try a higher budget or another colour.</p>}
      {recent.length > 0 && (
        <section className="mt-16">
          <h2 className="font-editorial text-3xl mb-6">Recently viewed</h2>
          <Grid items={recent} />
        </section>
      )}
    </div>
  );
};
