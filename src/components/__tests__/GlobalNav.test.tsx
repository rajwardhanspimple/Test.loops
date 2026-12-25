import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { GlobalNav } from '../GlobalNav';
import { BRAND_META, NAV_ITEMS } from '../../data/productSpecs';

function setViewportWidth(width: number, clientWidth = width) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    writable: true,
    value: width,
  });
  Object.defineProperty(document.documentElement, 'clientWidth', {
    configurable: true,
    writable: true,
    value: clientWidth,
  });
}

describe('GlobalNav', () => {
  it('renders brand link, primary navigation anchors, and Configure CTA', () => {
    render(<GlobalNav />);

    expect(
      screen.getByRole('link', { name: BRAND_META.name }),
    ).toHaveAttribute('href', '#overview');

    const primaryNav = screen.getByRole('navigation', {
      name: 'Primary Navigation',
    });
    for (const item of NAV_ITEMS) {
      const link = within(primaryNav).getByRole('link', { name: item.label });
      expect(link).toHaveAttribute('href', item.href);
    }

    expect(
      screen.getByRole('link', { name: 'Skip to main content' }),
    ).toHaveAttribute('href', '#main-content');
  });

  it('opens mobile drawer, traps focus with Tab and Shift+Tab, and closes on Escape restoring focus', async () => {
    const user = userEvent.setup();
    setViewportWidth(390, 390);
    render(<GlobalNav />);

    const menuButton = screen.getByRole('button', {
      name: 'Open navigation menu',
    });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(menuButton);

    const dialog = screen.getByRole('dialog', { name: 'Mobile navigation' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');

    const closeButton = within(dialog).getByRole('button', {
      name: 'Close navigation menu',
    });
    expect(closeButton).toHaveFocus();

    // Shift+Tab from first focusable element wraps to last focusable element (Configure CTA)
    await user.keyboard('{Shift>}{Tab}{/Shift}');
    const focusableLinks = within(dialog).getAllByRole('link');
    const lastFocusable = focusableLinks[focusableLinks.length - 1];
    expect(lastFocusable).toHaveFocus();

    // Tab from last focusable element wraps back to first focusable element (Close button)
    await user.keyboard('{Tab}');
    expect(closeButton).toHaveFocus();

    // Escape dismisses drawer and restores focus to menu trigger
    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('dialog', { name: 'Mobile navigation' }),
    ).not.toBeInTheDocument();
    expect(menuButton).toHaveFocus();
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('locks body scroll with scrollbar compensation and restores cleanly on close', async () => {
    const user = userEvent.setup();
    setViewportWidth(390, 375); // 15px simulated scrollbar width
    render(<GlobalNav />);

    const menuButton = screen.getByRole('button', {
      name: 'Open navigation menu',
    });

    await user.click(menuButton);
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingRight).toBe('15px');

    await user.keyboard('{Escape}');
    expect(document.body.style.overflow).toBe('');
    expect(document.body.style.paddingRight).toBe('');
  });

  it('closes drawer and unlocks scroll when viewport resizes to desktop width', async () => {
    const user = userEvent.setup();
    setViewportWidth(390, 390);
    render(<GlobalNav />);

    await user.click(
      screen.getByRole('button', { name: 'Open navigation menu' }),
    );
    expect(
      screen.getByRole('dialog', { name: 'Mobile navigation' }),
    ).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    act(() => {
      setViewportWidth(1024, 1024);
      fireEvent(window, new Event('resize'));
    });

    expect(
      screen.queryByRole('dialog', { name: 'Mobile navigation' }),
    ).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
  });
});
