import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { api, IS_DEMO_MODE } from '../utils/api';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (IS_DEMO_MODE) {
        const key = 'styleiq_demo_newsletter_v1';
        const saved = JSON.parse(localStorage.getItem(key) || '[]') as string[];
        const cleanEmail = email.trim().toLowerCase();
        if (!saved.includes(cleanEmail)) localStorage.setItem(key, JSON.stringify([...saved, cleanEmail]));
        setMessage('Saved locally in this browser (demo only).');
      } else {
        await api.subscribe(email);
        setMessage('You are on the list.');
      }
      setEmail('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Subscription failed.');
    } finally { setSubmitting(false); }
  };
  return (
    <footer className="bg-[#0D0D0D] text-[#FAF9F6] border-t border-white/10 mt-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-white/10">
          <div className="md:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 flex items-center justify-center border border-white/70 rotate-45">
                <span className="w-2 h-2 bg-emerald-300 -rotate-45" />
              </span>
              <span className="font-editorial text-3xl font-semibold tracking-[-0.02em]">
                Style<span className="italic text-[#8FA8FF]">IQ</span>
              </span>
            </div>
            <p className="text-sm text-white/65 max-w-sm leading-relaxed">
              Precision fashion-tech storefront uniting luxury editorial curation, AI-powered
              outfit engineering, and 3D biometric size-confidence fitting.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/15 text-[11px] font-mono text-white/75">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span>96.2% First-Order Fit Accuracy · 82% Lower Returns</span>
            </div>
          </div>

          <div className="md:col-span-2 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-white/45">Departments</p>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/shop?department=women" className="hover:text-white transition-colors">Women</Link></li>
              <li><Link to="/shop?department=men" className="hover:text-white transition-colors">Men</Link></li>
              <li><Link to="/shop?department=kids" className="hover:text-white transition-colors">Kids</Link></li>
              <li><Link to="/shop" className="hover:text-white transition-colors">All Pieces</Link></li>
              <li><Link to="/policies/returns" className="hover:text-white transition-colors">Returns & Policies</Link></li>
              <li><Link to="/shop?category=footwear" className="hover:text-white transition-colors">Footwear</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-white/45">Intelligence</p>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/builder" className="hover:text-white transition-colors">AI Outfit Builder</Link></li>
              <li><Link to="/fit-lab" className="hover:text-white transition-colors">3D Size Fit Lab</Link></li>
              <li><Link to="/lookbook" className="hover:text-white transition-colors">Editorial Lookbook</Link></li>
              <li><Link to="/wishlist" className="hover:text-white transition-colors">Saved Wardrobe</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-white/45">Private Access</p>
            <p className="text-sm text-white/65">
              Early capsule drops, AI styling notes, and seasonal tailoring previews.
            </p>
            <form
              onSubmit={handleSubscribe}
              className="flex items-center border-b border-white/30 pb-2"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Email address"
                className="bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none w-full"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe"
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </form>
            {message && <p aria-live="polite" className="text-xs text-white/65">{message}</p>}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/45 font-mono uppercase tracking-[0.12em]">
          <span>© 2026 StyleIQ Atelier Labs. Hackathon Showcase Build.</span>
          <span>Engineered with React · Three.js · Framer Motion</span>
        </div>
      </div>
    </footer>
  );
};
