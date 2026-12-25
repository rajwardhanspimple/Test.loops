import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HeroSection } from '../HeroSection';
import { HERO_SPEC } from '../../data/productSpecs';

describe('HeroSection', () => {
  it('renders immediately with architectural headline, copy, and real anchor links', () => {
    render(<HeroSection />);

    const heading = screen.getByRole('heading', {
      level: 1,
      name: HERO_SPEC.headline,
    });
    expect(heading).toBeVisible();

    expect(screen.getByText(HERO_SPEC.eyebrow)).toBeVisible();
    expect(screen.getByText(HERO_SPEC.subheadline)).toBeVisible();

    if (HERO_SPEC.primaryCta.availability === 'live') {
      const primaryCta = screen.getByRole('link', {
        name: HERO_SPEC.primaryCta.label,
      });
      expect(primaryCta).toHaveAttribute('href', HERO_SPEC.primaryCta.href);
    }

    if (HERO_SPEC.secondaryCta.availability === 'live') {
      const secondaryCta = screen.getByRole('link', {
        name: new RegExp(HERO_SPEC.secondaryCta.label, 'i'),
      });
      expect(secondaryCta).toHaveAttribute('href', HERO_SPEC.secondaryCta.href);
    } else {
      expect(
        screen.queryByRole('link', {
          name: new RegExp(HERO_SPEC.secondaryCta.label, 'i'),
        }),
      ).not.toBeInTheDocument();
      const upcomingCta = screen.getByText(HERO_SPEC.secondaryCta.label);
      expect(upcomingCta).toBeVisible();
      expect(upcomingCta.closest('[aria-disabled="true"]')).not.toBeNull();
    }
  });

  it('renders the obsidian monolithic hardware frame with accessible title and description', () => {
    render(<HeroSection />);

    const hardwareImg = screen.getByRole('img', {
      name: HERO_SPEC.frameTitle,
    });
    expect(hardwareImg).toBeVisible();
    expect(hardwareImg).toHaveAccessibleDescription(HERO_SPEC.frameDescription);
  });
});
