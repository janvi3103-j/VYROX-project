import React from 'react';
import { Sparkles } from 'lucide-react';
import type { SizeLabel } from '../types';

interface ConfidenceBadgeProps {
  size: SizeLabel;
  confidence: number;
  compact?: boolean;
  tone?: 'light' | 'dark';
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({
  size,
  confidence,
  compact = false,
  tone = 'light',
}) => {
  const accentColor =
    confidence >= 94
      ? 'text-[#245C4B]'
      : confidence >= 88
      ? 'text-[#1E3A8A]'
      : 'text-[#A8573B]';

  const dotColor =
    confidence >= 94
      ? 'bg-[#245C4B]'
      : confidence >= 88
      ? 'bg-[#1E3A8A]'
      : 'bg-[#A8573B]';

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wide ${
          tone === 'dark'
            ? 'bg-[#0D0D0D]/80 text-[#FAF9F6] border border-white/15 backdrop-blur-md'
            : 'bg-[#FAF9F6]/90 text-[#0D0D0D] border border-black/10 backdrop-blur-md shadow-xs'
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
        <span className="font-mono">{confidence}%</span>
        <span className={tone === 'dark' ? 'text-white/60' : 'text-[#5C5954]'}>·</span>
        <span className="font-semibold">{size}</span>
      </span>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
        tone === 'dark'
          ? 'bg-[#0D0D0D]/85 text-[#FAF9F6] border border-white/15 backdrop-blur-md'
          : 'bg-white/95 text-[#0D0D0D] border border-[#E5E1D9] shadow-xs'
      }`}
    >
      <Sparkles className={`w-3.5 h-3.5 ${tone === 'dark' ? 'text-emerald-300' : accentColor}`} />
      <span>AI Fit Match:</span>
      <span className="font-mono font-semibold">{confidence}%</span>
      <span className="text-[#8F897F]">|</span>
      <span className="font-semibold">Size {size}</span>
    </div>
  );
};
