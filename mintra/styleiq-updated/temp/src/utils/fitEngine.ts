import type {
  FitProfile,
  FitRecommendation,
  FitZoneScore,
  Product,
  SizeLabel,
} from '../types';

export const DEFAULT_FIT_PROFILE: FitProfile = {
  name: 'Aarav',
  heightCm: 178,
  weightKg: 73,
  chestCm: 97,
  waistCm: 81,
  hipsCm: 96,
  shoulderCm: 45,
  build: 'athletic',
  preference: 'tailored',
  unit: 'cm',
  scanCompleted: true,
};

export function cmToIn(cm: number): number {
  return Math.round((cm / 2.54) * 10) / 10;
}

export function formatLength(cm: number, unit: 'cm' | 'in'): string {
  return unit === 'cm' ? `${Math.round(cm)} cm` : `${cmToIn(cm)}"`;
}

export function formatWeight(kg: number, unit: 'cm' | 'in'): string {
  return unit === 'cm' ? `${Math.round(kg)} kg` : `${Math.round(kg * 2.20462)} lb`;
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Estimates body chest/waist/shoulder ease target based on user preference & build.
 */
function easeTarget(profile: FitProfile, fitStyle: Product['fitStyle']) {
  let baseChestEase = 6;
  let baseWaistEase = 4;
  let baseShoulderEase = 2;

  if (profile.preference === 'sculpted') {
    baseChestEase = 2.5;
    baseWaistEase = 1.5;
    baseShoulderEase = 0.5;
  } else if (profile.preference === 'relaxed') {
    baseChestEase = 10;
    baseWaistEase = 7;
    baseShoulderEase = 3.5;
  }

  if (fitStyle === 'Oversized') {
    baseChestEase += 4;
    baseShoulderEase += 2;
  } else if (fitStyle === 'Relaxed') {
    baseChestEase += 2;
  } else if (fitStyle === 'Structured') {
    baseChestEase -= 0.5;
    baseShoulderEase += 0.5;
  }

  return { baseChestEase, baseWaistEase, baseShoulderEase };
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function statusFromDelta(delta: number): FitZoneScore['status'] {
  if (delta < -1.8) return 'Snug';
  if (delta > 3.2) return 'Relaxed';
  return 'Optimal';
}

export function computeFitRecommendation(
  product: Product,
  profile: FitProfile
): FitRecommendation {
  const { baseChestEase, baseWaistEase, baseShoulderEase } = easeTarget(
    profile,
    product.fitStyle
  );

  // Build multiplier subtly shifts proportion weights
  const shoulderWeight = profile.build === 'broad' || profile.build === 'athletic' ? 1.25 : 0.9;
  const waistWeight = product.category === 'bottoms' ? 1.65 : 0.75;
  const chestWeight = product.category === 'bottoms' ? 0.35 : 1.45;
  const lengthBias = (profile.heightCm - 174) * 0.25;

  const sizeScores: Record<SizeLabel, number> = {
    XS: 0,
    S: 0,
    M: 0,
    L: 0,
    XL: 0,
  };

  const sizeZones: Partial<Record<SizeLabel, FitZoneScore[]>> = {};

  const targetChest = profile.chestCm + baseChestEase;
  const targetWaist = profile.waistCm + baseWaistEase;
  const targetShoulder = profile.shoulderCm + baseShoulderEase;
  const idealLengthBase =
    product.category === 'outerwear'
      ? 96 + lengthBias * 2.2
      : product.category === 'bottoms'
      ? 101 + lengthBias * 2.4
      : product.category === 'dresses'
      ? 118 + lengthBias * 2.0
      : product.category === 'footwear' || product.category === 'accessories'
      ? 28 + lengthBias * 0.35
      : 69 + lengthBias * 1.4;

  const sizes: SizeLabel[] = product.sizes;
  for (const size of sizes) {
    const spec = product.sizeSpecs[size];

    const chestDelta = Math.round((spec.chest - targetChest) * 10) / 10;
    const waistDelta = Math.round((spec.waist - targetWaist) * 10) / 10;
    const shoulderDelta = Math.round((spec.shoulder - targetShoulder) * 10) / 10;
    const lengthDelta = Math.round((spec.length - idealLengthBase) * 10) / 10;

    // For accessories/footwear, center around height+weight index
    if (product.category === 'accessories' || product.category === 'footwear') {
      const idx = (profile.heightCm - 158) / 8 + (profile.weightKg - 55) / 18;
      const sizeIdxMap: Record<SizeLabel, number> = { XS: 0, S: 1.2, M: 2.3, L: 3.4, XL: 4.5 };
      const dist = Math.abs(idx - sizeIdxMap[size]);
      const score = clamp(Math.round(98 - dist * 11), 62, 99);
      sizeScores[size] = score;
      sizeZones[size] = [
        { zone: 'Shoulders', status: 'Optimal', score: clamp(score + 1, 70, 99), deltaCm: 0.4 },
        { zone: 'Chest', status: 'Optimal', score: clamp(score, 70, 99), deltaCm: 0.6 },
        { zone: 'Waist', status: 'Optimal', score: clamp(score - 1, 70, 99), deltaCm: 0.2 },
        {
          zone: 'Length',
          status: dist < 0.7 ? 'Optimal' : dist < 1.3 ? 'Relaxed' : 'Snug',
          score: clamp(score - 2, 66, 98),
          deltaCm: Math.round((sizeIdxMap[size] - idx) * 1.2 * 10) / 10,
        },
      ];
      continue;
    }

    const penalty =
      Math.abs(chestDelta) * 1.85 * chestWeight +
      Math.abs(waistDelta) * 1.95 * waistWeight +
      Math.abs(shoulderDelta) * 3.1 * shoulderWeight +
      Math.abs(lengthDelta) * 0.65;

    const rawScore = 99 - penalty * 0.78;
    const score = clamp(Math.round(rawScore), 58, 99);
    sizeScores[size] = score;

    sizeZones[size] = [
      {
        zone: 'Shoulders',
        status: statusFromDelta(shoulderDelta),
        score: clamp(Math.round(98 - Math.abs(shoulderDelta) * 6.5), 60, 99),
        deltaCm: shoulderDelta,
      },
      {
        zone: 'Chest',
        status: statusFromDelta(chestDelta),
        score: clamp(Math.round(98 - Math.abs(chestDelta) * 2.7), 60, 99),
        deltaCm: chestDelta,
      },
      {
        zone: 'Waist',
        status: statusFromDelta(waistDelta),
        score: clamp(Math.round(98 - Math.abs(waistDelta) * 3.0), 60, 99),
        deltaCm: waistDelta,
      },
      {
        zone: 'Length',
        status: statusFromDelta(lengthDelta),
        score: clamp(Math.round(97 - Math.abs(lengthDelta) * 1.9), 64, 99),
        deltaCm: lengthDelta,
      },
    ];
  }

  // Pick top recommended size
  const sorted = [...sizes].sort((a, b) => sizeScores[b] - sizeScores[a]);
  const recommendedSize = sorted[0];
  const alternativeSize = sorted[1] ?? recommendedSize;
  const confidence = clamp(sizeScores[recommendedSize], 78, 99);

  const label =
    confidence >= 94
      ? 'Precision Match'
      : confidence >= 88
      ? 'High Confidence'
      : 'Good Fit';

  const recIndex = sizes.indexOf(recommendedSize);
  const altIndex = sizes.indexOf(alternativeSize);
  const alternativeNote =
    altIndex > recIndex
      ? `Size ${alternativeSize} offers extra layering room & a looser drape.`
      : altIndex < recIndex
      ? `Size ${alternativeSize} gives a sharper, closer-to-body silhouette.`
      : `True to your Fit Twin profile.`;

  return {
    recommendedSize,
    confidence,
    label,
    alternativeSize,
    alternativeNote,
    zones: sizeZones[recommendedSize] ?? [],
    allSizeScores: sizeScores,
  };
}

export function computeZoneScoresForSize(
  product: Product,
  profile: FitProfile,
  size: SizeLabel
): FitZoneScore[] {
  const rec = computeFitRecommendation(product, profile);
  if (size === rec.recommendedSize) return rec.zones;

  const sizeOrder: SizeLabel[] = ['XS', 'S', 'M', 'L', 'XL'];
  const diff = sizeOrder.indexOf(size) - sizeOrder.indexOf(rec.recommendedSize);
  return rec.zones.map((z) => {
    const newDelta = Math.round((z.deltaCm + diff * 2.8) * 10) / 10;
    return {
      ...z,
      deltaCm: newDelta,
      status: statusFromDelta(newDelta),
      score: clamp(Math.round(z.score - Math.abs(diff) * 9), 54, 97),
    };
  });
}

export interface BrandSizeMapping {
  brand: string;
  size: string;
  fitNote: string;
  confidence: number;
}

export function getBrandSizeMatrix(profile: FitProfile): BrandSizeMapping[] {
  const chest = profile.chestCm;
  const prefOffset =
    profile.preference === 'sculpted' ? -2 : profile.preference === 'relaxed' ? 2.5 : 0;
  const adj = chest + prefOffset;

  const letter = (c: number) =>
    c < 90 ? 'XS' : c < 96 ? 'S' : c < 103 ? 'M' : c < 110 ? 'L' : 'XL';

  const euNum = (c: number) =>
    c < 90 ? '44' : c < 96 ? '46' : c < 103 ? '48' : c < 110 ? '50' : '52';

  return [
    {
      brand: 'StyleIQ Atelier',
      size: letter(adj),
      fitNote: 'Calibrated directly to your Fit Twin',
      confidence: 97,
    },
    {
      brand: 'Zara Studio',
      size: letter(adj + 1.5),
      fitNote: 'Runs slightly slim through chest & shoulders',
      confidence: 93,
    },
    {
      brand: 'COS',
      size: letter(adj - 1.5),
      fitNote: 'Architectural boxy cut — size down for crisp drape',
      confidence: 92,
    },
    {
      brand: 'Massimo Dutti',
      size: euNum(adj),
      fitNote: 'Classic European tailored ease',
      confidence: 94,
    },
    {
      brand: 'H&M Edition',
      size: letter(adj + 0.5),
      fitNote: 'True to standard international grading',
      confidence: 90,
    },
    {
      brand: 'Uniqlo U',
      size: letter(adj - 0.5),
      fitNote: 'Relaxed shoulder line with structured hem',
      confidence: 91,
    },
  ];
}
