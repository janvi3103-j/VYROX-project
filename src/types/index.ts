export type ProductCategory =
  | 'outerwear'
  | 'tops'
  | 'bottoms'
  | 'dresses'
  | 'footwear'
  | 'accessories';

export type OutfitSlot = 'outerwear' | 'top' | 'bottom' | 'footwear' | 'accessory';

export type GenderTag = 'women' | 'men' | 'kids' | 'unisex';

export type AudienceFilter = 'all' | 'women' | 'men' | 'kids';

export type SizeLabel = 'XS' | 'S' | 'M' | 'L' | 'XL';

export type OccasionTag =
  | 'Festive'
  | 'Boardroom'
  | 'Smart Casual'
  | 'Evening Luxe'
  | 'Weekend Street'
  | 'Resort'
  | 'Gallery Opening';

export type WeatherTag = 'cool' | 'mild' | 'warm';

export type PaletteTag = 'monochrome' | 'earth' | 'coastal' | 'contrast';

export type FitPreference = 'sculpted' | 'tailored' | 'relaxed';

export type BodyBuild = 'slim' | 'athletic' | 'balanced' | 'broad';

export interface ProductColorway {
  name: string;
  hex: string;
}

export interface FitZoneScore {
  zone: 'Shoulders' | 'Chest' | 'Waist' | 'Length';
  status: 'Relaxed' | 'Optimal' | 'Snug';
  score: number; // 0..100
  deltaCm: number; // negative = tighter, positive = roomier
}

export interface GarmentMeasurements {
  chest: number;
  waist: number;
  shoulder: number;
  length: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  brand: string;
  category: ProductCategory;
  slot: OutfitSlot;
  gender: GenderTag;
  price: number;
  compareAtPrice?: number;
  image: string;
  gallery: string[];
  colorways: ProductColorway[];
  sizes: SizeLabel[];
  occasions: OccasionTag[];
  weather: WeatherTag[];
  palettes: PaletteTag[];
  dominantHex: string;
  fabric: string;
  care: string;
  fitStyle: 'Structured' | 'Relaxed' | 'Tailored' | 'Oversized';
  rating: number;
  reviewCount: number;
  trueToSizePct: number;
  badge?: string;
  isTrending?: boolean;
  isNew?: boolean;
  description: string;
  stylistNote: string;
  sizeSpecs: Record<SizeLabel, GarmentMeasurements>;
}

export interface FitProfile {
  name: string;
  heightCm: number;
  weightKg: number;
  chestCm: number;
  waistCm: number;
  hipsCm: number;
  shoulderCm: number;
  build: BodyBuild;
  preference: FitPreference;
  unit: 'cm' | 'in';
  scanCompleted: boolean;
}

export interface FitRecommendation {
  recommendedSize: SizeLabel;
  confidence: number; // 78..99
  label: string;
  alternativeSize: SizeLabel;
  alternativeNote: string;
  zones: FitZoneScore[];
  allSizeScores: Record<SizeLabel, number>;
}

export interface CartItem {
  key: string;
  productId: string;
  size: SizeLabel;
  colorway: ProductColorway;
  quantity: number;
  fitConfidence: number;
}

export interface SavedLook {
  id: string;
  name: string;
  occasion: OccasionTag;
  palette: PaletteTag;
  harmonyScore: number;
  avgFitScore: number;
  createdAt: string;
  items: Partial<Record<OutfitSlot, string>>;
}

export interface OutfitGenerationConfig {
  occasion: OccasionTag;
  weather: WeatherTag;
  palette: PaletteTag;
  maxBudget: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: 'neutral' | 'success' | 'accent';
}
