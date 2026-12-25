import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProductSubNav } from '../ProductSubNav';
import { NAV_ITEMS, PRODUCT_TITLE } from '../../data/productSpecs';

describe('ProductSubNav', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('renders product title, chapter anchors from NAV_ITEMS, and Configure action', () => {
    render(<ProductSubNav />);

    expect(
      screen.getByRole('link', { name: PRODUCT_TITLE }),
    ).toHaveAttribute('href', '#overview');

    const nav = screen.getByRole('navigation', { name: 'Product chapters' });
    for (const item of NAV_ITEMS) {
      if (item.availability === 'live') {
        const link = within(nav).getByRole('link', { name: item.label });
        expect(link).toHaveAttribute('href', item.href);
      } else {
        expect(
          within(nav).queryByRole('link', { name: item.label }),
        ).not.toBeInTheDocument();
        const upcoming = within(nav).getByText(item.label);
        expect(upcoming.closest('[aria-disabled="true"]')).not.toBeNull();
      }
    }

    const overviewLink = within(nav).getByRole('link', { name: 'Overview' });
    expect(overviewLink).toHaveAttribute('aria-current', 'location');
  });

  it('updates aria-current="location" via IntersectionObserver and gracefully ignores missing anchors', () => {
    let observerCallback: IntersectionObserverCallback | null = null;
    const observedElements: Element[] = [];
    const disconnectSpy = vi.fn();

    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '';
      readonly thresholds = [];
      constructor(callback: IntersectionObserverCallback) {
        observerCallback = callback;
      }
      observe = (element: Element) => {
        observedElements.push(element);
      };
      unobserve = vi.fn();
      disconnect = disconnectSpy;
      takeRecords = () => [];
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

    // Mount only two anchors to verify missing anchors are handled gracefully
    const overviewEl = document.createElement('section');
    overviewEl.id = 'overview';
    const craftEl = document.createElement('section');
    craftEl.id = 'craft';
    document.body.append(overviewEl, craftEl);

    const { unmount } = render(<ProductSubNav />);

    expect(observedElements).toEqual([overviewEl, craftEl]);
    expect(observerCallback).not.toBeNull();

    act(() => {
      observerCallback?.(
        [
          {
            target: overviewEl,
            isIntersecting: false,
          } as unknown as IntersectionObserverEntry,
          {
            target: craftEl,
            isIntersecting: true,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });

    const nav = screen.getByRole('navigation', { name: 'Product chapters' });
    expect(
      within(nav).getByRole('link', { name: 'Craft' }),
    ).toHaveAttribute('aria-current', 'location');
    expect(
      within(nav).getByRole('link', { name: 'Overview' }),
    ).not.toHaveAttribute('aria-current');

    unmount();
    expect(disconnectSpy).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it('drives the bottom scroll-progress hairline via transform: scaleX(...) inside requestAnimationFrame', () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 2000,
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 1000,
    });
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 0,
    });

    render(<ProductSubNav />);

    const progressBar = screen.getByTestId('subnav-progress-bar');

    // Run initial scheduled rAF
    act(() => {
      rafCallbacks.shift()?.(16);
    });
    expect(progressBar.style.transform).toBe('scaleX(0.0000)');

    // Scroll halfway down the page
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      writable: true,
      value: 500,
    });
    fireEvent.scroll(window);

    expect(rafCallbacks).toHaveLength(1);
    act(() => {
      rafCallbacks.shift()?.(32);
    });
    expect(progressBar.style.transform).toBe('scaleX(0.5000)');
  });
});
