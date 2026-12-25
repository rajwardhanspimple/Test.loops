export type ChapterAvailability = 'live' | 'upcoming';

export type NavItem =
  | {
      readonly id: string;
      readonly label: string;
      readonly availability: 'live';
      readonly href: `#${string}`;
    }
  | {
      readonly id: string;
      readonly label: string;
      readonly availability: 'upcoming';
    };

export type ActionLink =
  | {
      readonly label: string;
      readonly availability: 'live';
      readonly href: `#${string}`;
    }
  | {
      readonly label: string;
      readonly availability: 'upcoming';
    };

export type HardwareFinishId =
  | 'space-black'
  | 'natural-titanium'
  | 'starlight-silver'
  | 'midnight-alloy';

export interface HardwareFinishPalette {
  readonly chassisBody: readonly [string, string, string, string, string];
  readonly leftChamfer: readonly [string, string, string, string];
  readonly rightChamfer: readonly [string, string, string, string];
  readonly topBevel: readonly [string, string, string, string, string];
  readonly rimTop: string;
  readonly rimLeft: string;
  readonly rimRight: string;
  readonly ambientGlow: readonly [string, string, string];
  readonly floorReflection: readonly [string, string];
  readonly pedestalStroke: string;
  readonly ventColor: string;
  readonly specularTint: string;
}

export interface HardwareFinish {
  readonly id: HardwareFinishId;
  readonly name: string;
  readonly tagline: string;
  readonly swatchColor: string;
  readonly swatchRing: string;
  readonly palette: HardwareFinishPalette;
}

export interface HeroSpec {
  readonly id: string;
  readonly eyebrow: string;
  readonly headline: string;
  readonly subheadline: string;
  readonly primaryCta: ActionLink;
  readonly secondaryCta: ActionLink;
  readonly frameId: string;
  readonly frameTitle: string;
  readonly frameDescription: string;
  readonly finishes: readonly [HardwareFinish, ...HardwareFinish[]];
}

export type FooterLink =
  | {
      readonly label: string;
      readonly availability: 'live';
      readonly href: `#${string}`;
    }
  | {
      readonly label: string;
      readonly availability: 'upcoming';
    };

export interface FooterColumn {
  readonly id: string;
  readonly title: string;
  readonly links: readonly FooterLink[];
}

export interface BrandMeta {
  readonly name: string;
  readonly tagline: string;
  readonly attributionNotice: string;
  readonly copyright: string;
}

export const BRAND_META: BrandMeta = {
  name: 'Apple Co.',
  tagline: 'Flagship Architecture',
  attributionNotice:
    'Independent concept showcase for Apple Co. Not affiliated with Apple Inc.',
  copyright: 'Copyright © 2026 Apple Co. All rights reserved.',
};

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'overview', label: 'Overview', availability: 'live', href: '#overview' },
  { id: 'craft', label: 'Craft', availability: 'live', href: '#craft' },
  { id: 'silicon', label: 'Silicon', availability: 'upcoming' },
  { id: 'display', label: 'Display', availability: 'upcoming' },
  { id: 'compare', label: 'Compare', availability: 'upcoming' },
  { id: 'configure', label: 'Configure', availability: 'upcoming' },
];

export const NAV_CTA: ActionLink = {
  label: 'Configure',
  availability: 'upcoming',
};

export const PRODUCT_TITLE = 'Flagship Studio';

export const HARDWARE_FINISHES: readonly [HardwareFinish, ...HardwareFinish[]] = [
  {
    id: 'space-black',
    name: 'Space Black',
    tagline: 'Deep anodized obsidian aluminum',
    swatchColor: '#1d1f24',
    swatchRing: '#6f7887',
    palette: {
      chassisBody: ['#1a1c21', '#111216', '#1e2127', '#0f1014', '#17191f'],
      leftChamfer: ['#8b96a6', '#4c5563', '#262b33', '#101216'],
      rightChamfer: ['#b8c4d4', '#6c7788', '#2c323c', '#101216'],
      topBevel: ['#586170', '#c7d1de', '#e4eaf2', '#9aa6b8', '#4f5866'],
      rimTop: '#dce3ee',
      rimLeft: '#8591a3',
      rimRight: '#a7b4c7',
      ambientGlow: ['#222731', '#0b0c0f', '#000000'],
      floorReflection: ['#6f7c91', '#1d222b'],
      pedestalStroke: '#323844',
      ventColor: '#2c323d',
      specularTint: 'rgba(220, 232, 248, 0.22)',
    },
  },
  {
    id: 'natural-titanium',
    name: 'Natural Titanium',
    tagline: 'Satin grade-5 brushed titanium',
    swatchColor: '#9e978e',
    swatchRing: '#b8b0a4',
    palette: {
      chassisBody: ['#5e5a54', '#46433e', '#69645d', '#3e3b37', '#56524c'],
      leftChamfer: ['#c6bfb4', '#8b847a', '#534f48', '#252320'],
      rightChamfer: ['#dfd8cd', '#a69f94', '#605b53', '#292723'],
      topBevel: ['#8a8378', '#dcd5ca', '#f2ece2', '#c3bbb0', '#7c756b'],
      rimTop: '#f3ede3',
      rimLeft: '#bab2a6',
      rimRight: '#d6cfc3',
      ambientGlow: ['#2d2924', '#100f0d', '#000000'],
      floorReflection: ['#a69d90', '#2b2824'],
      pedestalStroke: '#59534b',
      ventColor: '#36332e',
      specularTint: 'rgba(246, 238, 224, 0.24)',
    },
  },
  {
    id: 'starlight-silver',
    name: 'Starlight Silver',
    tagline: 'Bead-blasted architectural aluminum',
    swatchColor: '#d8dbe0',
    swatchRing: '#8e95a0',
    palette: {
      chassisBody: ['#989ea8', '#7c828c', '#a9afb9', '#6f7580', '#8d939d'],
      leftChamfer: ['#e7ebf0', '#b7bec8', '#7d8490', '#383d45'],
      rightChamfer: ['#f5f8fc', '#ccd3dd', '#8a929e', '#3e434c'],
      topBevel: ['#a8b0bc', '#eef2f7', '#ffffff', '#d6dde6', '#9ca4b0'],
      rimTop: '#ffffff',
      rimLeft: '#d6dce5',
      rimRight: '#e9eef5',
      ambientGlow: ['#2a2f38', '#0e1014', '#000000'],
      floorReflection: ['#b9c2d0', '#2a303a'],
      pedestalStroke: '#6d7480',
      ventColor: '#4e545e',
      specularTint: 'rgba(255, 255, 255, 0.26)',
    },
  },
  {
    id: 'midnight-alloy',
    name: 'Midnight Alloy',
    tagline: 'Dark sapphire anodized alloy',
    swatchColor: '#1d2738',
    swatchRing: '#5c78a3',
    palette: {
      chassisBody: ['#162030', '#0e1522', '#1b283d', '#0c121d', '#141e2e'],
      leftChamfer: ['#6c86ad', '#384c6b', '#1c283b', '#0b111a'],
      rightChamfer: ['#96b2db', '#4f6a94', '#223147', '#0c121c'],
      topBevel: ['#445c82', '#a8c3eb', '#d4e4fa', '#7d9bc7', '#3a4f70'],
      rimTop: '#cfe2fc',
      rimLeft: '#6a86b0',
      rimRight: '#8faed9',
      ambientGlow: ['#18263d', '#090e17', '#000000'],
      floorReflection: ['#5978a8', '#152033'],
      pedestalStroke: '#2b3d59',
      ventColor: '#23334a',
      specularTint: 'rgba(176, 212, 255, 0.24)',
    },
  },
];

export const HERO_SPEC: HeroSpec = {
  id: 'overview',
  eyebrow: 'Flagship Architecture',
  headline: 'Pure focus. Quiet power.',
  subheadline:
    'Precision-milled aluminum and custom silicon engineered for effortless speed.',
  primaryCta: {
    label: 'Explore architecture',
    availability: 'live',
    href: '#craft',
  },
  secondaryCta: {
    label: 'Compare models',
    availability: 'upcoming',
  },
  frameId: 'craft',
  frameTitle: 'Apple Co. Flagship Monolith Hardware Silhouette',
  frameDescription:
    'Minimalist studio composition of a monolithic matte obsidian and brushed aluminum flagship workstation silhouette centered against a deep obsidian black backdrop with cool directional rim lighting.',
  finishes: HARDWARE_FINISHES,
};

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    id: 'products',
    title: 'Products',
    links: [
      { label: 'Flagship Studio', availability: 'live', href: '#overview' },
      { label: 'Pro Display', availability: 'upcoming' },
      { label: 'Workstation', availability: 'live', href: '#craft' },
      { label: 'Accessories', availability: 'upcoming' },
    ],
  },
  {
    id: 'architecture',
    title: 'Architecture',
    links: [
      { label: 'Custom Silicon', availability: 'upcoming' },
      { label: 'Thermal Design', availability: 'live', href: '#craft' },
      { label: 'Unified Memory', availability: 'upcoming' },
      { label: 'Acoustic Craft', availability: 'live', href: '#craft' },
    ],
  },
  {
    id: 'values',
    title: 'Values',
    links: [
      { label: 'Accessibility', availability: 'live', href: '#overview' },
      { label: 'Environment', availability: 'live', href: '#craft' },
      { label: 'Privacy', availability: 'live', href: '#overview' },
      { label: 'Supply Chain', availability: 'upcoming' },
    ],
  },
  {
    id: 'about',
    title: 'About',
    links: [
      { label: 'Newsroom', availability: 'live', href: '#overview' },
      { label: 'Leadership', availability: 'live', href: '#overview' },
      { label: 'Careers', availability: 'live', href: '#overview' },
      { label: 'Contact', availability: 'upcoming' },
    ],
  },
];
