import type { PaletteTag, Product, SizeLabel, WeatherTag } from '../types';

const chest: Record<SizeLabel, number> = { XS: 82, S: 86, M: 90, L: 95, XL: 100 };
const specs = Object.fromEntries(
  Object.entries(chest).map(([k, c]) => [k, { chest: c, waist: c - 16, shoulder: 37, length: 140 }])
) as Product['sizeSpecs'];

// Demo data: change names and prices here.
function s(id: string, name: string, colour: string, hex: string, price: number,
  palette: PaletteTag, weather: WeatherTag[], fabric: string): Product {
  const image = `/images/festive-${id}.jpg`;
  return {
    id: `w-${id}`, slug: id, name, subtitle: `${colour} festive co-ord set`, brand: 'StyleIQ Festive',
    category: 'dresses', slot: 'top', gender: 'women', price, image, gallery: [image],
    colorways: [{ name: colour, hex }], sizes: ['XS', 'S', 'M', 'L', 'XL'],
    occasions: ['Festive', 'Evening Luxe'], weather, palettes: [palette], dominantHex: hex,
    fabric, care: 'Dry clean only.', fitStyle: 'Tailored', rating: 4.7, reviewCount: 48,
    trueToSizePct: 92, badge: 'Festive', isNew: true,
    description: `A complete ${colour.toLowerCase()} festive set for weddings and celebrations.`,
    stylistNote: 'Pair with statement earrings.', sizeSpecs: specs,
  };
}

export const ETHNIC_PRODUCTS: Product[] = [
  s('wine-sharara', 'Wine Embroidered Palazzo Set', 'Wine', '#6E0F2B', 4999, 'contrast', ['cool', 'mild'], 'Georgette with floral embroidery'),
  s('sage-flare', 'Sage & Gold Flared Set', 'Sage', '#9AA88C', 7499, 'earth', ['cool', 'mild'], 'Embellished top with metallic flared pants'),
  s('mauve-cape', 'Mauve Cape Dhoti Set', 'Mauve', '#A4527F', 5999, 'contrast', ['mild', 'warm'], 'Printed cape with draped skirt'),
  s('lilac-sharara', 'Lilac Tissue Sharara', 'Lilac', '#B384AE', 5499, 'coastal', ['mild', 'warm'], 'Tissue silk with gota trim'),
  s('olive-corset', 'Olive Floral Corset Set', 'Olive', '#6F7F62', 6499, 'earth', ['mild', 'warm'], 'Cotton silk with printed flares'),
  s('ivory-mirror', 'Ivory Mirror-Work Sharara', 'Ivory', '#EFE3CC', 8999, 'monochrome', ['cool', 'mild'], 'Organza with mirror work'),
  s('lemon-palazzo', 'Lemon Daisy Palazzo Set', 'Lemon', '#EEE38A', 3999, 'coastal', ['mild', 'warm'], 'Georgette with daisy embroidery'),
  s('rani-cape', 'Rani Pink Cape Drape Set', 'Rani Pink', '#B51E55', 7999, 'contrast', ['cool', 'mild'], 'Embroidered corset, cape and draped skirt'),
];
