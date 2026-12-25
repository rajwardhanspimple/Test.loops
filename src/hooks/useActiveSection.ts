import { useEffect, useRef, useState } from 'react';

const DEFAULT_NAV_HEIGHT_PX = 56;

export interface UseActiveSectionOptions {
  readonly sectionIds: readonly string[];
  readonly defaultId?: string;
  readonly rootMargin?: string;
}

export interface UseActiveSectionResult {
  readonly activeId: string;
  readonly setActiveId: (id: string) => void;
}

function getNavHeightPx(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return DEFAULT_NAV_HEIGHT_PX;
  }

  const rootStyle = window.getComputedStyle(document.documentElement);
  const raw = rootStyle.getPropertyValue('--nav-height').trim();
  if (!raw) {
    return DEFAULT_NAV_HEIGHT_PX;
  }

  if (raw.endsWith('rem')) {
    const remValue = Number.parseFloat(raw);
    const rootFontSize = Number.parseFloat(rootStyle.fontSize) || 16;
    return Number.isFinite(remValue)
      ? Math.round(remValue * rootFontSize)
      : DEFAULT_NAV_HEIGHT_PX;
  }

  const pxValue = Number.parseFloat(raw);
  return Number.isFinite(pxValue)
    ? Math.round(pxValue)
    : DEFAULT_NAV_HEIGHT_PX;
}

function getHashSectionId(sectionIds: readonly string[]): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const hashId = window.location.hash.replace(/^#/, '');
  return hashId && sectionIds.includes(hashId) ? hashId : null;
}

export function useActiveSection({
  sectionIds,
  defaultId,
  rootMargin,
}: UseActiveSectionOptions): UseActiveSectionResult {
  const fallbackId = defaultId ?? sectionIds[0] ?? '';
  const idsKey = sectionIds.join('\0');
  const sectionIdsRef = useRef<readonly string[]>(sectionIds);
  sectionIdsRef.current = sectionIds;

  const [activeId, setActiveId] = useState<string>(
    () => getHashSectionId(sectionIds) ?? fallbackId,
  );

  useEffect(() => {
    const ids = sectionIdsRef.current;
    if (ids.length === 0) {
      return;
    }

    const handleHashChange = () => {
      const rawHash = window.location.hash.replace(/^#/, '');
      if (rawHash === '') {
        setActiveId(fallbackId);
        return;
      }
      if (ids.includes(rawHash)) {
        setActiveId(rawHash);
      }
    };

    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const anchor = target.closest<HTMLAnchorElement>('a[href^="#"]');
      const href = anchor?.getAttribute('href');
      if (!href) {
        return;
      }
      const targetId = href.slice(1);
      if (ids.includes(targetId)) {
        setActiveId(targetId);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    document.addEventListener('click', handleDocumentClick);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      const visibleIds = new Set<string>();
      const computedRootMargin =
        rootMargin ?? `-${String(getNavHeightPx())}px 0px -70% 0px`;

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const id = entry.target.id;
            if (!id || !ids.includes(id)) {
              continue;
            }
            if (entry.isIntersecting) {
              visibleIds.add(id);
            } else {
              visibleIds.delete(id);
            }
          }

          // Select the deepest currently intersecting section in document order
          // so nested sections (such as #craft inside #overview) take precedence
          // when scrolled into view.
          let nextActive: string | null = null;
          for (const id of ids) {
            if (visibleIds.has(id)) {
              nextActive = id;
            }
          }

          if (nextActive) {
            setActiveId(nextActive);
          }
        },
        {
          rootMargin: computedRootMargin,
          threshold: [0, 0.1],
        },
      );

      for (const id of ids) {
        const element = document.getElementById(id);
        if (element) {
          observer.observe(element);
        }
      }
    }

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      document.removeEventListener('click', handleDocumentClick);
      observer?.disconnect();
    };
  }, [idsKey, fallbackId, rootMargin]);

  return { activeId, setActiveId };
}
