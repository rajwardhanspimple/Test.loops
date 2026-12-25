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
