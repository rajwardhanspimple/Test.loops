export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: `#${string}`;
}

export interface ActionLink {
  readonly label: string;
  readonly href: `#${string}`;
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
}

export interface FooterLink {
  readonly label: string;
  readonly href: `#${string}`;
  readonly anchorId?: string;
}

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
  { id: 'overview', label: 'Overview', href: '#overview' },
  { id: 'craft', label: 'Craft', href: '#craft' },
  { id: 'silicon', label: 'Silicon', href: '#silicon' },
  { id: 'display', label: 'Display', href: '#display' },
  { id: 'compare', label: 'Compare', href: '#compare' },
  { id: 'configure', label: 'Configure', href: '#configure' },
];

export const NAV_CTA: ActionLink = {
  label: 'Configure',
  href: '#configure',
};

export const HERO_SPEC: HeroSpec = {
  id: 'overview',
  eyebrow: 'Flagship Architecture',
  headline: 'Pure focus. Quiet power.',
  subheadline:
    'Precision-milled aluminum and custom silicon engineered for effortless speed.',
  primaryCta: {
    label: 'Explore architecture',
    href: '#craft',
  },
  secondaryCta: {
    label: 'Compare models',
    href: '#compare',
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
      { label: 'Flagship Studio', href: '#overview' },
      { label: 'Pro Display', href: '#display', anchorId: 'display' },
      { label: 'Workstation', href: '#craft' },
      { label: 'Accessories', href: '#configure', anchorId: 'configure' },
    ],
  },
  {
    id: 'architecture',
    title: 'Architecture',
    links: [
      { label: 'Custom Silicon', href: '#silicon', anchorId: 'silicon' },
      { label: 'Thermal Design', href: '#craft' },
      { label: 'Unified Memory', href: '#silicon' },
      { label: 'Acoustic Craft', href: '#craft' },
    ],
  },
  {
    id: 'values',
    title: 'Values',
    links: [
      { label: 'Accessibility', href: '#overview' },
      { label: 'Environment', href: '#craft' },
      { label: 'Privacy', href: '#overview' },
      { label: 'Supply Chain', href: '#compare', anchorId: 'compare' },
    ],
  },
  {
    id: 'about',
    title: 'About',
    links: [
      { label: 'Newsroom', href: '#overview' },
      { label: 'Leadership', href: '#overview' },
      { label: 'Careers', href: '#overview' },
      { label: 'Contact', href: '#configure' },
    ],
  },
];
