export const ASSETS = {
  heroPlate:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_060932_bb1e06e4-8bd5-45a0-b4a4-24854cffb528.png&w=2048&q=85',
  heroVideo:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261123_070127_46bf2fe6-4037-462d-aa6a-55d52b357a2d.mp4',
  scenePlate:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_060933_bddedf90-ba56-477b-9c32-901bc025bdb0.png&w=2048&q=85',
  jar:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061027_50e61758-34cf-4e20-b115-380d40ae9a87.png&w=1024&q=85',
  hand:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061028_dd300bd1-4172-4809-abac-c1b9e7660381.png&w=1024&q=85',
  sheet1:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_060932_f7a02a74-f897-4398-b9ab-96ef9898e8bc.png&w=1024&q=85',
  sheet2:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_060932_90850cb3-1ec6-4622-b548-a8ca88dd30f0.png&w=1024&q=85',
} as const;

export const JAR_CROP = { x: 214, y: 158, w: 592, h: 680 } as const;
export const HAND_CROP = { x: 0, y: 240, w: 858, h: 262 } as const;

export const JAR_R = JAR_CROP.h / JAR_CROP.w;
export const HAND_R = HAND_CROP.h / HAND_CROP.w;

export type Quadrant = 'tl' | 'tr' | 'bl' | 'br';

export const QUADRANT_POS: Record<Quadrant, string> = {
  tl: '1.15% 1.15%',
  tr: '98.85% 1.15%',
  bl: '1.15% 98.85%',
  br: '98.85% 98.85%',
};

export interface IngredientItem {
  id: 'acacia' | 'lavender' | 'honeycomb' | 'pollen' | 'resin';
  name: string;
  line: string;
  sheet: string;
  quadrant: Quadrant;
  desktop: { x: number; y: number };
}

export const INGREDIENTS: IngredientItem[] = [
  {
    id: 'acacia',
    name: 'Wild Acacia',
    line: 'Floral & light',
    sheet: ASSETS.sheet1,
    quadrant: 'tl',
    desktop: { x: 230, y: 421 },
  },
  {
    id: 'lavender',
    name: 'Lavender',
    line: 'Calms and soothes',
    sheet: ASSETS.sheet1,
    quadrant: 'tr',
    desktop: { x: 454, y: 268 },
  },
  {
    id: 'honeycomb',
    name: 'Honeycomb',
    line: 'Seals in the flavor',
    sheet: ASSETS.sheet1,
    quadrant: 'bl',
    desktop: { x: 720, y: 196 },
  },
  {
    id: 'pollen',
    name: 'Bee Pollen',
    line: 'Protein & Zinc',
    sheet: ASSETS.sheet1,
    quadrant: 'br',
    desktop: { x: 988, y: 278 },
  },
  {
    id: 'resin',
    name: 'Bee Resin',
    line: 'Supports your defences',
    sheet: ASSETS.sheet2,
    quadrant: 'tl',
    desktop: { x: 1212, y: 439 },
  },
];

export interface BenefitItem {
  title: string;
  body: string;
  sheet: string;
  quadrant: Quadrant;
}

export const BENEFITS: BenefitItem[] = [
  {
    title: 'Clean Energy',
    body: 'Natural sugars give steady energy that lasts all through the day.',
    sheet: ASSETS.sheet2,
    quadrant: 'tr',
  },
  {
    title: 'Soothes Throat',
    body: 'One warm spoonful coats and calms a dry, tired throat.',
    sheet: ASSETS.sheet2,
    quadrant: 'bl',
  },
  {
    title: 'Raw & Unfiltered',
    body: 'Never heated or filtered, so each enzyme and pollen grain is kept.',
    sheet: ASSETS.sheet2,
    quadrant: 'br',
  },
];

export interface NavItem {
  label: string;
  target: number;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', target: 0 },
  { label: 'Products', target: 1 },
  { label: 'About', target: 4 },
  { label: 'Reviews', target: 5 },
  { label: 'Contact', target: 6 },
];
