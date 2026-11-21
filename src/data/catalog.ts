export interface SwatchColor {
  id: string;
  name: string;
  hex: string;
  dyeHex: string;
  textDark?: boolean;
}

export interface SizeSpec {
  code: string;
  label: string;
  minCm: number;
  maxCm: number;
  chestCm: number;
  lengthCm: number;
  sleeveOrInseamCm: number;
  cuffAllowanceCm: number;
}

export interface GarmentProduct {
  id: string;
  name: string;
  category: 'Knitwear' | 'Outerwear' | 'Bottoms';
  price: number;
  gsm: string;
  fabricNote: string;
  image: string;
  description: string;
  care: string[];
  availableSizes: string[];
  defaultColorId: string;
}

export interface FabricWeaveProfile {
  id: string;
  name: string;
  gsm: string;
  composition: string;
  certification: string;
  summary: string;
  washTemp: string;
  tintOverlay: string;
  hotspots: {
    id: string;
    label: string;
    xPct: number;
    yPct: number;
    detail: string;
  }[];
}

export const SWATCHES: SwatchColor[] = [
  { id: 'chalk', name: 'Natural Chalk', hex: '#EBE6DC', dyeHex: '#FFFFFF', textDark: true },
  { id: 'harbor', name: 'Harbor Blue', hex: '#37628D', dyeHex: '#6F98C4' },
  { id: 'sage', name: 'Meadow Sage', hex: '#61826B', dyeHex: '#8FB39A' },
  { id: 'ochre', name: 'Honey Ochre', hex: '#C68C3B', dyeHex: '#E3B46F' },
  { id: 'rose', name: 'Dusty Berry', hex: '#A96367', dyeHex: '#CE8C90' },
];

export const SIZE_SPECS: SizeSpec[] = [
  {
    code: '9-12M',
    label: '9–12 Months',
    minCm: 74,
    maxCm: 81,
    chestCm: 49,
    lengthCm: 33,
    sleeveOrInseamCm: 25,
    cuffAllowanceCm: 3.5,
  },
  {
    code: '18-24M',
    label: '18–24 Months',
    minCm: 82,
    maxCm: 92,
    chestCm: 52,
    lengthCm: 37,
    sleeveOrInseamCm: 29,
    cuffAllowanceCm: 4,
  },
  {
    code: '2-3Y',
    label: '2–3 Years',
    minCm: 93,
    maxCm: 101,
    chestCm: 55,
    lengthCm: 40,
    sleeveOrInseamCm: 33,
    cuffAllowanceCm: 4,
  },
  {
    code: '4-5Y',
    label: '4–5 Years',
    minCm: 102,
    maxCm: 113,
    chestCm: 58,
    lengthCm: 44,
    sleeveOrInseamCm: 38,
    cuffAllowanceCm: 4.5,
  },
  {
    code: '6-7Y',
    label: '6–7 Years',
    minCm: 114,
    maxCm: 124,
    chestCm: 62,
    lengthCm: 49,
    sleeveOrInseamCm: 43,
    cuffAllowanceCm: 4.5,
  },
  {
    code: '8-9Y',
    label: '8–9 Years',
    minCm: 125,
    maxCm: 134,
    chestCm: 66,
    lengthCm: 54,
    sleeveOrInseamCm: 48,
    cuffAllowanceCm: 5,
  },
];

export function getSizeForHeight(heightCm: number): SizeSpec {
  for (const spec of SIZE_SPECS) {
    if (heightCm <= spec.maxCm) {
      return spec;
    }
  }
  return SIZE_SPECS[SIZE_SPECS.length - 1];
}

export const PRODUCTS: GarmentProduct[] = [
  {
    id: 'waffle-cardigan',
    name: 'Cloud Waffle Cardigan',
    category: 'Knitwear',
    price: 68,
    gsm: '400 GSM',
    fabricNote: '100% GOTS Organic Cotton',
    image: '/src/assets/images/garment_merino_cardigan_1795254673973.jpg',
    description:
      'Airy honeycomb waffle knit spun from long-staple organic cotton with smooth corozo nut buttons and fold-back cuffs designed to grow through two seasons.',
    care: [
      'Machine wash cold (30°C) on gentle cycle',
      'Dry flat to preserve waffle loft',
      'Extra corozo button sewn inside care label',
    ],
    availableSizes: ['9-12M', '18-24M', '2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    defaultColorId: 'chalk',
  },
  {
    id: 'linen-overalls',
    name: 'Meadow Play Overalls',
    category: 'Bottoms',
    price: 74,
    gsm: '310 GSM',
    fabricNote: 'Organic Cotton & Belgian Linen',
    image: '/src/assets/images/garment_linen_overalls_1795254674002.jpg',
    description:
      'Relaxed-fit dungarees with two-stage adjustable strap buttons, deep pebble-collecting pockets, and double-layered knees for fearless outdoor play.',
    care: [
      'Machine wash at 30°C with similar colors',
      'Pre-washed for zero shrinkage',
      'Softens naturally with every wash',
    ],
    availableSizes: ['9-12M', '18-24M', '2-3Y', '4-5Y', '6-7Y'],
    defaultColorId: 'harbor',
  },
  {
    id: 'chore-jacket',
    name: 'Atelier Twill Chore Coat',
    category: 'Outerwear',
    price: 82,
    gsm: '340 GSM',
    fabricNote: 'Brushed Organic Bull Twill',
    image: '/src/assets/images/garment_chore_jacket_1795254673476.jpg',
    description:
      'Structured yet supple cotton twill coat featuring a gentle rounded collar, reinforced patch pockets, and generous raglan room for layering over knits.',
    care: [
      'Machine wash warm or cold (30°C)',
      'Line dry in shade',
      'Warm iron if crisp finish is desired',
    ],
    availableSizes: ['18-24M', '2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    defaultColorId: 'sage',
  },
  {
    id: 'fleece-pullover',
    name: 'Plush Raglan Sweatshirt',
    category: 'Knitwear',
    price: 54,
    gsm: '360 GSM',
    fabricNote: 'Combed Loopback Organic Fleece',
    image: '/src/assets/images/garment_fleece_pullover_1795254673414.jpg',
    description:
      'Velvety brushed interior with breathable loopback structure, wide rib collar that slips effortlessly over little heads, and sturdy extendable cuffs.',
    care: [
      'Wash inside out at 30°C',
      'Tumble dry low or air dry',
      'Zero synthetic polyester blends',
    ],
    availableSizes: ['9-12M', '18-24M', '2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    defaultColorId: 'ochre',
  },
  {
    id: 'corduroy-trousers',
    name: 'Pebble Corduroy Trousers',
    category: 'Bottoms',
    price: 58,
    gsm: '320 GSM',
    fabricNote: '14-Wale Organic Cotton Cord',
    image: '/src/assets/images/garment_corduroy_trousers_1795254673540.jpg',
    description:
      'Fine-wale organic corduroy trousers with an ultra-soft encased elastic waist, cotton twill drawstring, and turn-up ankle cuffs that unroll as legs lengthen.',
    care: [
      'Machine wash cold (30°C)',
      'Shake out while damp and line dry',
      'No fabric softeners needed',
    ],
    availableSizes: ['9-12M', '18-24M', '2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    defaultColorId: 'rose',
  },
];

export const FABRIC_WEAVES: FabricWeaveProfile[] = [
  {
    id: 'waffle',
    name: 'Organic Waffle Knit',
    gsm: '400 GSM',
    composition: '100% GOTS Peruvian Pima Cotton',
    certification: 'OEKO-TEX Standard 100 · Class I (Infant Safe)',
    summary:
      'Three-dimensional honeycomb cells trap gentle warmth without overheating, letting active children move comfortably indoors and out.',
    washTemp: '30°C Gentle · Pre-shrunk',
    tintOverlay: 'transparent',
    hotspots: [
      {
        id: 'twist',
        label: 'Two-Ply Combed Twist',
        xPct: 48,
        yPct: 42,
        detail: 'Long-staple fibers twisted tightly to resist pilling after 50+ washes.',
      },
      {
        id: 'cell',
        label: 'Breathable Waffle Cell',
        xPct: 62,
        yPct: 58,
        detail: 'Open pocket geometry regulates skin temperature during active play.',
      },
      {
        id: 'finish',
        label: 'Unbleached Natural Finish',
        xPct: 34,
        yPct: 64,
        detail: 'Zero chlorine bleaches or optical brighteners — gentle on sensitive skin.',
      },
    ],
  },
  {
    id: 'fleece',
    name: 'Loopback Cotton Fleece',
    gsm: '360 GSM',
    composition: '100% Organic Ring-Spun Cotton',
    certification: 'GOTS Certified · Zero Microplastics',
    summary:
      'Brushed with natural teasels on the skin side for cloud-like softness, paired with a dense knitted face that shrugs off playground scrapes.',
    washTemp: '30°C Wash · Tumble Low',
    tintOverlay: 'rgba(198, 140, 59, 0.08)',
    hotspots: [
      {
        id: 'loop',
        label: 'Dense Loopback Anchor',
        xPct: 52,
        yPct: 48,
        detail: 'Reinforced yarn bridges hold sleeve shape without synthetic elastane.',
      },
      {
        id: 'halo',
        label: 'Teasel-Brushed Halo',
        xPct: 38,
        yPct: 44,
        detail: 'Micro-lofted cotton fibers create an immediate soft feel against bare arms.',
      },
      {
        id: 'seam',
        label: 'Flatlock Skin Seams',
        xPct: 66,
        yPct: 54,
        detail: 'Interior seams lie completely flat so nothing rubs or irritates.',
      },
    ],
  },
  {
    id: 'twill',
    name: 'Brushed Belgian Twill',
    gsm: '340 GSM',
    composition: '75% Organic Cotton · 25% Flax Linen',
    certification: 'OEKO-TEX Class I · Plant-Dyed',
    summary:
      'Tight diagonal weave blends sturdy linen longevity with peached cotton softness — tough enough for tree climbing, soft from day one.',
    washTemp: '30°C Machine Wash',
    tintOverlay: 'rgba(55, 98, 141, 0.08)',
    hotspots: [
      {
        id: 'diagonal',
        label: '2×1 Diagonal Rib',
        xPct: 46,
        yPct: 52,
        detail: 'Tightly packed warp threads resist snags on branches and gravel.',
      },
      {
        id: 'flax',
        label: 'Flax Slub Character',
        xPct: 58,
        yPct: 38,
        detail: 'Natural European flax fibers add airy durability that softens each season.',
      },
      {
        id: 'dye',
        label: 'Low-Impact Vat Dye',
        xPct: 35,
        yPct: 58,
        detail: 'Closed-loop mineral pigments locked deep in the core without heavy metals.',
      },
    ],
  },
];

export const FABRIC_MACRO_IMAGE = '/src/assets/images/fabric_macro_knit_1795254673780.jpg';
export const REFERRAL_SITE_URL = 'https://studio.smartduke.com/demo/tuft';
