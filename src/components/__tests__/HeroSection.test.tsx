import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HeroSection } from '../HeroSection';
import { HERO_SPEC } from '../../data/productSpecs';

function mockMatchMedia(matchesMap: Record<string, boolean>) {
  const matchMediaMock = vi.fn((query: string) => ({
    matches: matchesMap[query] ?? false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: matchMediaMock,
  });

  return matchMediaMock;
}

describe('HeroSection', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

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

  it('switches metallic finishes and updates SVG color stops and status announcement', async () => {
    const user = userEvent.setup();
    const { container } = render(<HeroSection />);

    const frame = screen.getByTestId('hero-frame');
    expect(frame).toHaveAttribute('data-finish', 'space-black');

    const naturalTitanium = HERO_SPEC.finishes[1];
    expect(naturalTitanium).toBeDefined();
    if (!naturalTitanium) {
      return;
    }

    const titaniumSwatch = screen.getByRole('radio', {
      name: naturalTitanium.name,
    });
    await user.click(titaniumSwatch);

    expect(titaniumSwatch).toHaveAttribute('aria-checked', 'true');
    expect(frame).toHaveAttribute('data-finish', naturalTitanium.id);

    const status = screen.getByRole('status');
    expect(status).toHaveTextContent(naturalTitanium.name);
    expect(status).toHaveTextContent(naturalTitanium.tagline);

    const chassisStop = container.querySelector('#chassis-body stop');
    expect(chassisStop).toHaveAttribute(
      'stop-color',
      naturalTitanium.palette.chassisBody[0],
    );
  });

  it('updates CSS specular and tilt custom properties via requestAnimationFrame and resets on pointerleave', () => {
    mockMatchMedia({
      '(prefers-reduced-motion: reduce)': false,
      '(pointer: coarse)': false,
    });

    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    render(<HeroSection />);

    const frame = screen.getByTestId('hero-frame');
    vi.spyOn(frame, 'getBoundingClientRect').mockReturnValue({
      x: 100,
      y: 100,
      left: 100,
      top: 100,
      right: 500,
      bottom: 300,
      width: 400,
      height: 200,
      toJSON: () => ({}),
    });

    const moveEvent = new MouseEvent('pointermove', {
      bubbles: true,
      clientX: 400,
      clientY: 150,
    });
    Object.defineProperty(moveEvent, 'pointerType', { value: 'mouse' });
    fireEvent(frame, moveEvent);

    expect(rafCallbacks).toHaveLength(1);
    act(() => {
      rafCallbacks[0]?.(16);
    });

    expect(frame.style.getPropertyValue('--specular-x')).toBe('75.00%');
    expect(frame.style.getPropertyValue('--specular-y')).toBe('25.00%');
    expect(frame.style.getPropertyValue('--tilt-x')).toBe('1.75deg');
    expect(frame.style.getPropertyValue('--tilt-y')).toBe('1.75deg');
    expect(frame).toHaveAttribute('data-lighting', 'active');

    fireEvent(frame, new MouseEvent('pointerleave', { bubbles: false }));

    expect(frame.style.getPropertyValue('--specular-x')).toBe('50%');
    expect(frame.style.getPropertyValue('--specular-y')).toBe('32%');
    expect(frame.style.getPropertyValue('--tilt-x')).toBe('0deg');
    expect(frame.style.getPropertyValue('--tilt-y')).toBe('0deg');
    expect(frame).toHaveAttribute('data-lighting', 'resting');
  });

  it('performs zero specular updates when prefers-reduced-motion: reduce is active', () => {
    mockMatchMedia({
      '(prefers-reduced-motion: reduce)': true,
      '(pointer: coarse)': false,
    });

    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');

    render(<HeroSection />);
    const frame = screen.getByTestId('hero-frame');

    fireEvent.pointerMove(frame, {
      clientX: 300,
      clientY: 180,
      pointerType: 'mouse',
    });

    expect(rafSpy).not.toHaveBeenCalled();
    expect(frame.style.getPropertyValue('--tilt-x')).toBe('0deg');
    expect(frame.style.getPropertyValue('--tilt-y')).toBe('0deg');
  });

  it('performs zero specular updates when (pointer: coarse) is active', () => {
    mockMatchMedia({
      '(prefers-reduced-motion: reduce)': false,
      '(pointer: coarse)': true,
    });

    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');

    render(<HeroSection />);
    const frame = screen.getByTestId('hero-frame');

    fireEvent.pointerMove(frame, {
      clientX: 300,
      clientY: 180,
      pointerType: 'mouse',
    });

    expect(rafSpy).not.toHaveBeenCalled();
    expect(frame.style.getPropertyValue('--tilt-x')).toBe('0deg');
    expect(frame.style.getPropertyValue('--tilt-y')).toBe('0deg');
  });
});
