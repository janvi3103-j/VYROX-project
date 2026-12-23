import type { OccasionTag, OutfitSlot, PaletteTag } from '../types';

export interface LookbookHotspot {
  productId: string;
  xPct: number;
  yPct: number;
  label: string;
}

export interface LookbookStory {
  id: string;
  edition: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  occasion: OccasionTag;
  palette: PaletteTag;
  harmonyScore: number;
  hotspots: LookbookHotspot[];
  outfitMap: Partial<Record<OutfitSlot, string>>;
}

export const LOOKBOOK_STORIES: LookbookStory[] = [
  {
    id: 'nocturne-architecture',
    edition: 'CHAPTER 01',
    title: 'Nocturne Architecture',
    subtitle: 'Monochrome volume sculpted for crisp city light.',
    description:
      'Heavy brushed virgin wool collides with fine ribbed merino. Engineered shoulder geometry keeps every silhouette balanced whether you prefer sculpted precision or relaxed ease.',
    image: '/images/hero-editorial.jpg',
    occasion: 'Gallery Opening',
    palette: 'monochrome',
    harmonyScore: 97,
    hotspots: [
      { productId: 'm-charcoal-overcoat', xPct: 50, yPct: 42, label: 'Charcoal Overcoat' },
      { productId: 'm-ivory-turtleneck', xPct: 52, yPct: 24, label: 'Ivory Turtleneck' },
      { productId: 'm-obsidian-trousers', xPct: 48, yPct: 72, label: 'Tailored Trousers' },
    ],
    outfitMap: {
      outerwear: 'm-charcoal-overcoat',
      top: 'm-ivory-turtleneck',
      bottom: 'm-obsidian-trousers',
      footwear: 'p-obsidian-loafer',
    },
  },
  {
    id: 'tonal-dialogue',
    edition: 'CHAPTER 02',
    title: 'Tonal Dialogue',
    subtitle: 'Camel cashmere warmth against disciplined obsidian tailoring.',
    description:
      'A study in paired proportions. Double-faced split-seam construction delivers effortless weightlessness alongside razor-clean menswear tailoring.',
    image: '/images/lookbook-tailoring.jpg',
    occasion: 'Boardroom',
    palette: 'earth',
    harmonyScore: 96,
    hotspots: [
      { productId: 'p-camel-overcoat', xPct: 36, yPct: 42, label: 'Women · Camel Coat' },
      { productId: 'm-obsidian-blazer', xPct: 68, yPct: 38, label: 'Men · Obsidian Blazer' },
      { productId: 'm-obsidian-trousers', xPct: 65, yPct: 70, label: 'Men · Wool Trousers' },
    ],
    outfitMap: {
      outerwear: 'm-obsidian-blazer',
      top: 'm-mockneck-knit',
      bottom: 'm-obsidian-trousers',
      footwear: 'p-obsidian-loafer',
    },
  },
];
