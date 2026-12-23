import type {
  FitProfile,
  OutfitGenerationConfig,
  OutfitSlot,
  Product,
} from '../types';
import { computeFitRecommendation } from './fitEngine';

export interface OutfitScoreBreakdown {
  harmonyScore: number;
  colorScore: number;
  occasionScore: number;
  weatherScore: number;
  avgFitScore: number;
  totalPrice: number;
  bundleSavings: number;
  rationale: string;
  paletteSwatches: string[];
}

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function colorLuminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function colorSaturation(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  return max === 0 ? 0 : (max - min) / max;
}

export function scoreOutfit(
  selectedMap: Partial<Record<OutfitSlot, Product>>,
  config: OutfitGenerationConfig,
  profile: FitProfile
): OutfitScoreBreakdown {
  const items = Object.values(selectedMap).filter(Boolean) as Product[];
  if (items.length === 0) {
    return {
      harmonyScore: 0,
      colorScore: 0,
      occasionScore: 0,
      weatherScore: 0,
      avgFitScore: 0,
      totalPrice: 0,
      bundleSavings: 0,
      rationale: 'Add garments to calculate real-time AI style harmony and fit confidence.',
      paletteSwatches: [],
    };
  }

  // Occasion alignment
  const occHits = items.filter((i) => i.occasions.includes(config.occasion)).length;
  const occasionScore = Math.round(68 + (occHits / items.length) * 31);

  // Weather alignment
  const weatherHits = items.filter((i) => i.weather.includes(config.weather)).length;
  const weatherScore = Math.round(66 + (weatherHits / items.length) * 33);

  // Color harmony: reward balanced contrast + low conflicting saturation
  const lums = items.map((i) => colorLuminance(i.dominantHex));
  const sats = items.map((i) => colorSaturation(i.dominantHex));
  const lumSpread = Math.max(...lums) - Math.min(...lums);
  const highSatCount = sats.filter((s) => s > 0.45).length;

  let colorScore = 88;
  if (lumSpread > 0.25 && lumSpread < 0.85) colorScore += 8;
  if (highSatCount <= 1) colorScore += 3;
  else colorScore -= (highSatCount - 1) * 9;

  const paletteHits = items.filter((i) => i.palettes.includes(config.palette)).length;
  colorScore = Math.min(99, Math.max(70, Math.round(colorScore * 0.72 + (68 + (paletteHits / items.length) * 30) * 0.28)));

  // Avg Fit Score
  const fitScores = items.map((i) => computeFitRecommendation(i, profile).confidence);
  const avgFitScore = Math.round(fitScores.reduce((a, b) => a + b, 0) / fitScores.length);

  // Completeness boost
  const completenessBoost = items.length >= 4 ? 2 : -4;
  const harmonyScore = Math.min(
    99,
    Math.max(
      72,
      Math.round(colorScore * 0.36 + occasionScore * 0.34 + weatherScore * 0.2 + avgFitScore * 0.1 + completenessBoost)
    )
  );

  const totalPrice = items.reduce((sum, item) => sum + item.price, 0);
  const bundleSavings = items.length >= 3 ? Math.round(totalPrice * 0.1) : 0;

  const top = selectedMap.top;
  const outer = selectedMap.outerwear;
  const bottom = selectedMap.bottom;
  const footwear = selectedMap.footwear;

  const weatherLabel =
    config.weather === 'cool'
      ? 'cool-weather layering'
      : config.weather === 'warm'
      ? 'breathable warm-weather balance'
      : 'transitional day-to-evening versatility';

  const parts: string[] = [];
  if (outer && bottom) {
    parts.push(
      `Pairs the ${outer.fitStyle.toLowerCase()} silhouette of the ${outer.name} with the clean vertical drape of the ${bottom.name}.`
    );
  } else if (top && bottom) {
    parts.push(`Balances the ${top.name} against the structured proportion of the ${bottom.name}.`);
  }
  parts.push(
    `Engineered for ${config.occasion.toLowerCase()} with ${weatherLabel} and ${colorScore}% palette coherence.`
  );
  if (footwear) {
    parts.push(`Grounded with ${footwear.name} to anchor visual weight.`);
  }

  return {
    harmonyScore,
    colorScore,
    occasionScore,
    weatherScore,
    avgFitScore,
    totalPrice,
    bundleSavings,
    rationale: parts.join(' '),
    paletteSwatches: items.map((i) => i.dominantHex),
  };
}

export function generateAIOutfit(
  products: Product[],
  config: OutfitGenerationConfig,
  locked: Partial<Record<OutfitSlot, Product>>,
  profile: FitProfile,
  seed = 0
): Partial<Record<OutfitSlot, Product>> {
  const slots: OutfitSlot[] = ['outerwear', 'top', 'bottom', 'footwear', 'accessory'];
  const result: Partial<Record<OutfitSlot, Product>> = { ...locked };

  const rankItem = (p: Product, remainingBudget: number) => {
    let score = 0;
    if (p.occasions.includes(config.occasion)) score += 35;
    if (p.weather.includes(config.weather)) score += 25;
    if (p.palettes.includes(config.palette)) score += 28;
    const fit = computeFitRecommendation(p, profile).confidence;
    score += fit * 0.25;
    if (p.price <= remainingBudget) score += 10;
    else score -= 12;
    // Slight deterministic variation when user hits regenerate repeatedly
    const hash = (p.id.charCodeAt(p.id.length - 1) + seed * 7) % 13;
    score += hash;
    return score;
  };

  let spent = Object.values(result).reduce((sum, p) => sum + (p?.price ?? 0), 0);

  for (const slot of slots) {
    if (result[slot]) continue;
    // A festive set already covers the bottom half
    if (slot === 'bottom' && result.top?.category === 'dresses') continue;
    if (slot === 'outerwear' && config.occasion === 'Festive') continue;
    const candidates = products.filter((p) => p.slot === slot);
    if (candidates.length === 0) continue;

    // On warm weather, occasionally skip heavy coat if there's a lighter layer
    const ranked = [...candidates].sort(
      (a, b) => rankItem(b, config.maxBudget - spent) - rankItem(a, config.maxBudget - spent)
    );
    const pickIdx = seed > 0 && ranked.length > 1 ? seed % Math.min(3, ranked.length) : 0;
    const picked = ranked[pickIdx];
    result[slot] = picked;
    spent += picked.price;
  }

  return result;
}
