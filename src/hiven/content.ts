import { ASSETS, type Quadrant } from './constants';

export interface IngredientDetail {
  id: 'acacia' | 'lavender' | 'honeycomb' | 'pollen' | 'resin';
  name: string;
  origin: string;
  harvest: string;
  note: string;
  compound: string;
}

export const INGREDIENT_DETAILS: Record<IngredientDetail['id'], IngredientDetail> = {
  acacia: {
    id: 'acacia',
    name: 'Wild Acacia',
    origin: 'Carpathian Foothills · 900 m',
    harvest: 'Late May Blossom',
    note: 'Pale gold clarity with delicate white-blossom sweetness that never crystallises.',
    compound: 'High fructose ratio · Slow-release clarity',
  },
  lavender: {
    id: 'lavender',
    name: 'Lavender',
    origin: 'Haute-Provence Plateau',
    harvest: 'July High Summer',
    note: 'Velvety herbal warmth with soft aromatic floral finish ideal for evening tea.',
    compound: 'Natural linalool esters · Soothing aromatics',
  },
  honeycomb: {
    id: 'honeycomb',
    name: 'Honeycomb',
    origin: 'Uncapped Virgin Beeswax',
    harvest: 'Cold-Cut at 34°C',
    note: 'Chewable golden wax cells sealing volatile orchard nectar straight from the frame.',
    compound: 'Pure beeswax esters · Sealed aroma',
  },
  pollen: {
    id: 'pollen',
    name: 'Bee Pollen',
    origin: 'Alpine Meadow Foragers',
    harvest: 'Spring & Early Summer',
    note: 'Multi-floral golden granules left intact through coarse single-sieve straining.',
    compound: '22 amino acids · Natural zinc & B-vitamins',
  },
  resin: {
    id: 'resin',
    name: 'Bee Resin',
    origin: 'Poplar & Birch Buds',
    harvest: 'Autumn Hive Seal',
    note: 'Deep amber botanical propolis lending a subtle, grounding balsamic depth.',
    compound: 'Rich polyphenols · Bioflavonoid defence',
  },
};

export interface EditionProduct {
  id: string;
  name: string;
  weight: string;
  price: number;
  summary: string;
  batch: string;
  sheet: string;
  quadrant: Quadrant;
}

export const EDITIONS: EditionProduct[] = [
  {
    id: 'acacia-250',
    name: 'Wild Acacia Raw Honey',
    weight: '250 g · Glass Apothecary Jar',
    price: 130,
    summary: 'Our signature single-origin harvest. Silky, pale amber, cold-extracted below 36°C.',
    batch: 'Harvest #042 · May',
    sheet: ASSETS.sheet2,
    quadrant: 'tr',
  },
  {
    id: 'comb-500',
    name: 'Reserve Comb & Jar',
    weight: '500 g · Hand-Cut Frame',
    price: 230,
    summary: 'Submerged virgin honeycomb inside unfiltered wildflower nectar, paired with turned olivewood.',
    batch: 'Harvest #041 · July',
    sheet: ASSETS.sheet2,
    quadrant: 'bl',
  },
  {
    id: 'ritual-duo',
    name: 'The Apiary Ritual Duo',
    weight: '2 × 250 g · Acacia & Lavender',
    price: 240,
    summary: 'Daylight clarity for morning tea and twilight lavender reserve for evening rest.',
    batch: 'Limited Pairing',
    sheet: ASSETS.sheet2,
    quadrant: 'br',
  },
];

export interface CraftChapter {
  id: string;
  index: string;
  title: string;
  lead: string;
  detail: string;
  metricLabel: string;
  metricValue: string;
  sheet: string;
  quadrant: Quadrant;
}

export const CRAFT_CHAPTERS: CraftChapter[] = [
  {
    id: 'meadows',
    index: '01',
    title: 'High-Altitude Meadows',
    lead: 'Foraged far from monoculture, across wild acacia groves and untamed limestone ridges.',
    detail:
      'Our colonies stay stationary in protected mountain clearings above 900 metres. Bees gather from wild blossoms only during brief, sun-warmed bloom windows, leaving half their winter stores untouched.',
    metricLabel: 'Forage Radius',
    metricValue: '4.5 km Protected',
    sheet: ASSETS.sheet1,
    quadrant: 'tl',
  },
  {
    id: 'extraction',
    index: '02',
    title: 'Cold Single-Sieve Craft',
    lead: 'Spun gently at ambient hive warmth, never pasteurised or forced through micro-filters.',
    detail:
      'Within six hours of lifting the frames, honey flows through a single coarse linen sieve at 34–36°C. Every microscopic pollen grain, trace resin, and delicate floral ester stays suspended inside the jar.',
    metricLabel: 'Extraction Temp',
    metricValue: 'Max 36°C',
    sheet: ASSETS.sheet2,
    quadrant: 'br',
  },
  {
    id: 'purity',
    index: '03',
    title: 'Living Enzymes & Batch Proof',
    lead: 'Each apothecary jar is hand-numbered and lab-verified for diastase activity and moisture.',
    detail:
      'Industrial heating strips honey of its living biology. Every HIVEN batch is independently tested for enzyme vitality before sealing under a turned beechwood lid.',
    metricLabel: 'Diastase Index',
    metricValue: '24.8 Schade',
    sheet: ASSETS.sheet1,
    quadrant: 'br',
  },
];

export type ReviewCategory = 'All' | 'Morning' | 'Throat' | 'Culinary';

export interface ReviewEntry {
  id: string;
  author: string;
  city: string;
  category: Exclude<ReviewCategory, 'All'>;
  batch: string;
  quote: string;
}

export const INITIAL_REVIEWS: ReviewEntry[] = [
  {
    id: 'r1',
    author: 'Clara Lindqvist',
    city: 'Stockholm',
    category: 'Morning',
    batch: 'Batch #039',
    quote:
      'A single spoonful dissolves into warm oolong without overpowering the leaf. It tastes like stillness—clean blossom, never syrupy.',
  },
  {
    id: 'r2',
    author: 'Kenji Takahashi',
    city: 'Kyoto',
    category: 'Throat',
    batch: 'Batch #041',
    quote:
      'As a ceramicist working in dry winter studios, nothing settles a tired throat faster. The thickness coats warmly and lingers for hours.',
  },
  {
    id: 'r3',
    author: 'Camille Laurent',
    city: 'Lyon',
    category: 'Culinary',
    batch: 'Batch #040',
    quote:
      'Drizzled over aged Comté and toasted walnut sourdough, the faint propolis depth balances the salt effortlessly.',
  },
  {
    id: 'r4',
    author: 'Henrik Lindholm',
    city: 'Copenhagen',
    category: 'Morning',
    batch: 'Batch #042',
    quote:
      'You can actually see the fine golden pollen cloud in morning light. Even the wooden lid smells faintly of warm beeswax.',
  },
  {
    id: 'r5',
    author: 'Nadia Al-Mansoor',
    city: 'London',
    category: 'Throat',
    batch: 'Batch #038',
    quote:
      'Kept beside my bed all autumn. One spoonful straight from the jar before sleep feels deeply restorative.',
  },
  {
    id: 'r6',
    author: 'Matteo Bellini',
    city: 'Milan',
    category: 'Culinary',
    batch: 'Batch #042',
    quote:
      'Texture like slow-flowing amber silk. Paired with bitter espresso or warm ricotta, it makes simple ingredients feel complete.',
  },
];

export const STOCKISTS = [
  { city: 'Zurich', place: 'Klostergasse Apothecary', hours: 'Tue–Sat · 10:00–18:00' },
  { city: 'Copenhagen', place: 'Atelier Bredgade 42', hours: 'Wed–Sun · 11:00–17:30' },
  { city: 'London', place: 'Marylebone Pantry', hours: 'Mon–Sat · 09:30–19:00' },
  { city: 'Kyoto', place: 'Nakagyo Tea House', hours: 'Thu–Mon · 11:00–18:00' },
];
