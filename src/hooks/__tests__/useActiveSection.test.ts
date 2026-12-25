import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useActiveSection } from '../useActiveSection';

interface MockObserverRecord {
  callback: IntersectionObserverCallback;
  options: IntersectionObserverInit | undefined;
  observed: Element[];
  disconnect: ReturnType<typeof vi.fn>;
}

describe('useActiveSection', () => {
  const originalIntersectionObserver = globalThis.IntersectionObserver;
  let observerRecords: MockObserverRecord[] = [];

  beforeEach(() => {
    observerRecords = [];
    window.history.replaceState(null, '', '/');

    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin: string;
      readonly thresholds: readonly number[];
      private readonly record: MockObserverRecord;

      constructor(
        callback: IntersectionObserverCallback,
        options?: IntersectionObserverInit,
      ) {
        this.rootMargin = options?.rootMargin ?? '';
        this.thresholds = Array.isArray(options?.threshold)
          ? options.threshold
          : [options?.threshold ?? 0];
        this.record = {
          callback,
          options,
          observed: [],
          disconnect: vi.fn(),
        };
        observerRecords.push(this.record);
      }

      observe(target: Element): void {
        this.record.observed.push(target);
      }

      unobserve(target: Element): void {
        this.record.observed = this.record.observed.filter(
          (el) => el !== target,
        );
      }

      disconnect(): void {
        this.record.disconnect();
      }

      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }

    globalThis.IntersectionObserver = MockIntersectionObserver;
  });

  afterEach(() => {
    globalThis.IntersectionObserver = originalIntersectionObserver;
    document.body.innerHTML = '';
    document.documentElement.style.removeProperty('--nav-height');
    window.history.replaceState(null, '', '/');
  });

  it('tracks visible sections with IntersectionObserver and respects --nav-height in rootMargin', () => {
    document.documentElement.style.setProperty('--nav-height', '3.5rem');

    const overview = document.createElement('section');
    overview.id = 'overview';
    const craft = document.createElement('figure');
    craft.id = 'craft';
    overview.appendChild(craft);
    document.body.appendChild(overview);

    const { result, unmount } = renderHook(() =>
      useActiveSection({
        sectionIds: ['overview', 'craft'],
        defaultId: 'overview',
      }),
    );

    expect(result.current.activeId).toBe('overview');
    expect(observerRecords).toHaveLength(1);
    const record = observerRecords[0];
    expect(record?.options?.rootMargin).toBe('-56px 0px -70% 0px');
    expect(record?.observed).toEqual([overview, craft]);

    act(() => {
      record?.callback(
        [
          {
            target: overview,
            isIntersecting: true,
          } as unknown as IntersectionObserverEntry,
          {
            target: craft,
            isIntersecting: true,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });
    expect(result.current.activeId).toBe('craft');

    act(() => {
      record?.callback(
        [
          {
            target: craft,
            isIntersecting: false,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });
    expect(result.current.activeId).toBe('overview');

    unmount();
    expect(record?.disconnect).toHaveBeenCalledTimes(1);
  });

  it('synchronizes with initial hash and window hashchange events', () => {
    window.history.replaceState(null, '', '#craft');

    const { result } = renderHook(() =>
      useActiveSection({
        sectionIds: ['overview', 'craft'],
        defaultId: 'overview',
      }),
    );

    expect(result.current.activeId).toBe('craft');

    act(() => {
      window.location.hash = '#overview';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current.activeId).toBe('overview');

    // Unknown hashes (such as #main-content) do not overwrite activeId
    act(() => {
      window.location.hash = '#main-content';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current.activeId).toBe('overview');

    // Clearing the hash restores the default section
    act(() => {
      window.location.hash = '#craft';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current.activeId).toBe('craft');

    act(() => {
      window.history.replaceState(null, '', '/');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current.activeId).toBe('overview');
  });

  it('falls back safely when IntersectionObserver is unavailable', () => {
    // @ts-expect-error Simulating browser environment without IntersectionObserver
    globalThis.IntersectionObserver = undefined;

    const { result } = renderHook(() =>
      useActiveSection({
        sectionIds: ['overview', 'craft'],
        defaultId: 'overview',
      }),
    );

    expect(result.current.activeId).toBe('overview');

    act(() => {
      window.location.hash = '#craft';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current.activeId).toBe('craft');
  });
});
