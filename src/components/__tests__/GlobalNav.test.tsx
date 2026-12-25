import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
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
  const originalIntersectionObserver = globalThis.IntersectionObserver;

  afterEach(() => {
    globalThis.IntersectionObserver = originalIntersectionObserver;
    window.history.replaceState(null, '', '/');
  });

  it('renders brand link, live primary navigation anchors, and honest upcoming states', () => {
    render(<GlobalNav />);

    expect(
      screen.getByRole('link', { name: BRAND_META.name }),
    ).toHaveAttribute('href', '#overview');

    const primaryNav = screen.getByRole('navigation', {
      name: 'Primary Navigation',
    });
    for (const item of NAV_ITEMS) {
      if (item.availability === 'live') {
        const link = within(primaryNav).getByRole('link', { name: item.label });
        expect(link).toHaveAttribute('href', item.href);
      } else {
        expect(
          within(primaryNav).queryByRole('link', { name: item.label }),
        ).not.toBeInTheDocument();
        const upcomingLabel = within(primaryNav).getByText(item.label);
        expect(upcomingLabel.closest('[aria-disabled="true"]')).not.toBeNull();
      }
    }

    expect(
      screen.getByRole('link', { name: 'Skip to main content' }),
    ).toHaveAttribute('href', '#main-content');
  });

  it('updates aria-current and active class via IntersectionObserver scroll-spy and hashchange', () => {
    let observerCallback: IntersectionObserverCallback | null = null;

    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '';
      readonly thresholds = [0];

      constructor(callback: IntersectionObserverCallback) {
        observerCallback = callback;
      }

      observe(): void {
        // no-op
      }
      unobserve(): void {
        // no-op
      }
      disconnect(): void {
        // no-op
      }
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }

    globalThis.IntersectionObserver = MockIntersectionObserver;

    const overviewEl = document.createElement('section');
    overviewEl.id = 'overview';
    const craftEl = document.createElement('figure');
    craftEl.id = 'craft';
    document.body.append(overviewEl, craftEl);

    try {
      render(<GlobalNav />);

      const primaryNav = screen.getByRole('navigation', {
        name: 'Primary Navigation',
      });
      const overviewLink = within(primaryNav).getByRole('link', {
        name: 'Overview',
      });
      const craftLink = within(primaryNav).getByRole('link', { name: 'Craft' });

      expect(overviewLink).toHaveAttribute('aria-current', 'page');
      expect(overviewLink).toHaveClass('global-nav__link--active');

      // Simulate scrolling to #craft via IntersectionObserver
      act(() => {
        observerCallback?.(
          [
            {
              target: overviewEl,
              isIntersecting: true,
            } as unknown as IntersectionObserverEntry,
            {
              target: craftEl,
              isIntersecting: true,
            } as unknown as IntersectionObserverEntry,
          ],
          {} as IntersectionObserver,
        );
      });

      expect(craftLink).toHaveAttribute('aria-current', 'page');
      expect(craftLink).toHaveClass('global-nav__link--active');
      expect(overviewLink).not.toHaveAttribute('aria-current');

      // Simulate browser history hashchange back to #overview
      act(() => {
        window.location.hash = '#overview';
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });

      expect(overviewLink).toHaveAttribute('aria-current', 'page');
      expect(craftLink).not.toHaveAttribute('aria-current');
    } finally {
      overviewEl.remove();
      craftEl.remove();
    }
  });

  it('opens mobile drawer, traps focus with Tab and Shift+Tab, isolates landmarks with inert, and toggles transition states', async () => {
    const user = userEvent.setup();
    const onDrawerOpenChange = vi.fn();
    setViewportWidth(390, 390);
    const { container } = render(
      <GlobalNav onDrawerOpenChange={onDrawerOpenChange} />,
    );

    const skipLink = container.querySelector<HTMLAnchorElement>('.skip-link');
    const header = screen.getByRole('banner');
    const backdrop = container.querySelector<HTMLDivElement>(
      '.mobile-drawer-backdrop',
    );
    const drawerNode =
      container.querySelector<HTMLDivElement>('#mobile-nav-drawer');

    expect(backdrop).toHaveAttribute('data-state', 'closed');
    expect(backdrop).not.toHaveClass('mobile-drawer-backdrop--open');
    expect(drawerNode).toHaveAttribute('data-state', 'closed');
    expect(drawerNode).not.toHaveClass('mobile-drawer--open');
    expect(drawerNode).toHaveAttribute('aria-hidden', 'true');
    expect(drawerNode).toHaveAttribute('inert');
    expect(
      screen.queryByRole('dialog', { name: 'Mobile navigation' }),
    ).not.toBeInTheDocument();

    const menuButton = screen.getByRole('button', {
      name: 'Open navigation menu',
    });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(menuButton);

    expect(onDrawerOpenChange).toHaveBeenLastCalledWith(true);
    expect(skipLink).toHaveAttribute('inert');
    expect(header).toHaveAttribute('inert');
    expect(backdrop).toHaveAttribute('data-state', 'open');
    expect(backdrop).toHaveClass('mobile-drawer-backdrop--open');
    expect(drawerNode).toHaveAttribute('data-state', 'open');
    expect(drawerNode).toHaveClass('mobile-drawer--open');
    expect(drawerNode).not.toHaveAttribute('inert');

    const dialog = screen.getByRole('dialog', { name: 'Mobile navigation' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');

    const closeButton = within(dialog).getByRole('button', {
      name: 'Close navigation menu',
    });
    expect(closeButton).toHaveFocus();

    // Shift+Tab from first focusable element wraps to last focusable element
    await user.keyboard('{Shift>}{Tab}{/Shift}');
    const focusableLinks = within(dialog).getAllByRole('link');
    const lastFocusable = focusableLinks[focusableLinks.length - 1];
    expect(lastFocusable).toHaveFocus();

    // Tab from last focusable element wraps back to first focusable element (Close button)
    await user.keyboard('{Tab}');
    expect(closeButton).toHaveFocus();

    // Escape dismisses drawer, restores focus to menu trigger, and clears inert
    await user.keyboard('{Escape}');
    expect(onDrawerOpenChange).toHaveBeenLastCalledWith(false);
    expect(
      screen.queryByRole('dialog', { name: 'Mobile navigation' }),
    ).not.toBeInTheDocument();
    expect(drawerNode).toHaveAttribute('data-state', 'closed');
    expect(drawerNode).not.toHaveClass('mobile-drawer--open');
    expect(skipLink).not.toHaveAttribute('inert');
    expect(header).not.toHaveAttribute('inert');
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
