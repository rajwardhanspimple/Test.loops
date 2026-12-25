import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FooterSection } from '../FooterSection';
import { BRAND_META, FOOTER_COLUMNS } from '../../data/productSpecs';

describe('FooterSection', () => {
  it('renders contentinfo landmark with four editorial columns and structured links', () => {
    render(<FooterSection />);

    const footer = screen.getByRole('contentinfo');
    expect(footer).toBeVisible();

    expect(FOOTER_COLUMNS).toHaveLength(4);
    for (const column of FOOTER_COLUMNS) {
      expect(
        screen.getByRole('heading', { level: 2, name: column.title }),
      ).toBeVisible();

      for (const link of column.links) {
        if (link.availability === 'live') {
          const anchor = screen.getByRole('link', { name: link.label });
          expect(anchor).toHaveAttribute('href', link.href);
        } else {
          expect(
            screen.queryByRole('link', { name: link.label }),
          ).not.toBeInTheDocument();
          const upcomingItem = screen.getByText(link.label);
          expect(upcomingItem).toBeVisible();
          expect(
            upcomingItem.closest('[aria-disabled="true"]'),
          ).not.toBeNull();
        }
      }
    }

    const listItemsWithIds = footer.querySelectorAll('li[id]');
    expect(listItemsWithIds).toHaveLength(0);
  });

  it('displays explicit independent concept-showcase attribution and copyright', () => {
    render(<FooterSection />);

    expect(screen.getByText(BRAND_META.attributionNotice)).toBeVisible();
    expect(screen.getByText(BRAND_META.copyright)).toBeVisible();
  });
});
