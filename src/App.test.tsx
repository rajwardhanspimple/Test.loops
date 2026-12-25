import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import App from './App';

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

describe('App editorial shell', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('renders banner, main, and contentinfo landmarks', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('resolves every internal section anchor href to a target inside main and never inside footer', () => {
    const { container } = render(<App />);
    const main = screen.getByRole('main');
    const footer = screen.getByRole('contentinfo');
    const anchorLinks = Array.from(
      container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
    );

    expect(anchorLinks.length).toBeGreaterThan(0);

    for (const link of anchorLinks) {
      const href = link.getAttribute('href');
      expect(href).toBeTruthy();
      const targetId = href?.slice(1) ?? '';
      expect(targetId.length).toBeGreaterThan(0);

      const target = document.getElementById(targetId);
      expect(target).not.toBeNull();
      expect(footer.contains(target)).toBe(false);

      if (targetId !== 'main-content') {
        expect(main.contains(target)).toBe(true);
      }
    }

    const forbiddenFooterIds = ['display', 'configure', 'silicon', 'compare'];
    for (const id of forbiddenFooterIds) {
      expect(footer.querySelector(`li#${id}`)).toBeNull();
      expect(document.getElementById(id)).toBeNull();
    }
  });

  it('updates GlobalNav aria-current when clicking the hero Explore architecture CTA', async () => {
    const user = userEvent.setup();
    render(<App />);

    const primaryNav = screen.getByRole('navigation', {
      name: 'Primary Navigation',
    });
    const overviewLink = within(primaryNav).getByRole('link', {
      name: 'Overview',
    });
    const craftLink = within(primaryNav).getByRole('link', { name: 'Craft' });

    expect(overviewLink).toHaveAttribute('aria-current', 'page');
    expect(craftLink).not.toHaveAttribute('aria-current');

    await user.click(
      screen.getByRole('link', { name: 'Explore architecture' }),
    );

    expect(craftLink).toHaveAttribute('aria-current', 'page');
    expect(overviewLink).not.toHaveAttribute('aria-current');
  });

  it('applies inert to skip-link, header, main, and footer while the mobile drawer is open and removes it on close or resize', async () => {
    const user = userEvent.setup();
    setViewportWidth(390, 390);
    const { container } = render(<App />);

    const skipLink = container.querySelector<HTMLAnchorElement>('.skip-link');
    const header = screen.getByRole('banner');
    const subnav = screen.getByTestId('product-subnav');
    const main = screen.getByRole('main');
    const footer = screen.getByRole('contentinfo');

    expect(skipLink).not.toBeNull();
    expect(skipLink).not.toHaveAttribute('inert');
    expect(header).not.toHaveAttribute('inert');
    expect(subnav).not.toHaveAttribute('inert');
    expect(main).not.toHaveAttribute('inert');
    expect(footer).not.toHaveAttribute('inert');

    const menuButton = screen.getByRole('button', {
      name: 'Open navigation menu',
    });
    await user.click(menuButton);

    expect(skipLink).toHaveAttribute('inert');
    expect(header).toHaveAttribute('inert');
    expect(subnav).toHaveAttribute('inert');
    expect(main).toHaveAttribute('inert');
    expect(footer).toHaveAttribute('inert');

    await user.keyboard('{Escape}');

    expect(skipLink).not.toHaveAttribute('inert');
    expect(header).not.toHaveAttribute('inert');
    expect(subnav).not.toHaveAttribute('inert');
    expect(main).not.toHaveAttribute('inert');
    expect(footer).not.toHaveAttribute('inert');

    // Re-open and dismiss via desktop resize
    await user.click(menuButton);
    expect(subnav).toHaveAttribute('inert');
    expect(main).toHaveAttribute('inert');
    expect(footer).toHaveAttribute('inert');

    act(() => {
      setViewportWidth(1024, 1024);
      fireEvent(window, new Event('resize'));
    });

    expect(skipLink).not.toHaveAttribute('inert');
    expect(header).not.toHaveAttribute('inert');
    expect(subnav).not.toHaveAttribute('inert');
    expect(main).not.toHaveAttribute('inert');
    expect(footer).not.toHaveAttribute('inert');
  });
});
