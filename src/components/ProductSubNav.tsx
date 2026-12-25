import { useEffect, useRef, useState } from 'react';
import { NAV_CTA, NAV_ITEMS, PRODUCT_TITLE } from '../data/productSpecs';
import './ProductSubNav.css';

export interface ProductSubNavProps {
  readonly inert?: boolean;
}

export function ProductSubNav({ inert = false }: ProductSubNavProps = {}) {
  const [activeId, setActiveId] = useState<string>(
    NAV_ITEMS[0]?.id ?? 'overview',
  );
  const progressBarRef = useRef<HTMLSpanElement>(null);

  // Track active chapter via IntersectionObserver, skipping unmounted anchors
  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') {
      return;
    }

    const targets = NAV_ITEMS.map((item) => ({
      id: item.id,
      element: document.getElementById(item.id),
    })).filter(
      (entry): entry is { id: string; element: HTMLElement } =>
        entry.element !== null,
    );

    if (targets.length === 0) {
      return;
    }

    const visibleIds = new Set<string>();
    const orderedIds = targets.map((entry) => entry.id);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const targetId = entry.target.id;
          if (entry.isIntersecting) {
            visibleIds.add(targetId);
          } else {
            visibleIds.delete(targetId);
          }
        }

        const topVisible = orderedIds.find((id) => visibleIds.has(id));
        if (topVisible) {
          setActiveId(topVisible);
        }
      },
      {
        rootMargin: '-112px 0px -55% 0px',
        threshold: [0, 0.25, 0.5],
      },
    );

    for (const target of targets) {
      observer.observe(target.element);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  // Drive 2px scroll-progress hairline via GPU-composited scaleX inside rAF
  useEffect(() => {
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const bar = progressBarRef.current;
      if (!bar) {
        return;
      }

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const scheduleUpdate = () => {
      if (rafId !== null) {
        return;
      }
      rafId = window.requestAnimationFrame(updateProgress);
    };

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      className="product-subnav"
      data-testid="product-subnav"
      inert={inert}
    >
      <div className="container product-subnav__inner">
        <a
          className="product-subnav__title"
          href="#overview"
          onClick={() => {
            setActiveId('overview');
          }}
        >
          {PRODUCT_TITLE}
        </a>

        <nav aria-label="Product chapters" className="product-subnav__links">
          {NAV_ITEMS.map((item) => {
            if (item.availability !== 'live') {
              return (
                <span
                  key={item.id}
                  className="product-subnav__link product-subnav__link--upcoming"
                  aria-disabled="true"
                  title={`${item.label} — Coming soon`}
                >
                  <span>{item.label}</span>
                  <span className="sr-only"> (coming soon)</span>
                </span>
              );
            }

            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                className={
                  isActive
                    ? 'product-subnav__link product-subnav__link--active'
                    : 'product-subnav__link'
                }
                onClick={() => {
                  setActiveId(item.id);
                }}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {NAV_CTA.availability === 'live' ? (
          <a
            className="btn-primary btn-primary--compact product-subnav__cta"
            href={NAV_CTA.href}
            onClick={() => {
              setActiveId('configure');
            }}
          >
            {NAV_CTA.label}
          </a>
        ) : (
          <span
            className="btn-primary btn-primary--compact btn-primary--upcoming product-subnav__cta"
            aria-disabled="true"
            title={`${NAV_CTA.label} — Coming soon`}
          >
            {NAV_CTA.label}
            <span className="sr-only"> (coming soon)</span>
          </span>
        )}
      </div>

      <div className="product-subnav__progress-track" aria-hidden="true">
        <span
          ref={progressBarRef}
          className="product-subnav__progress-bar"
          data-testid="subnav-progress-bar"
        />
      </div>
    </div>
  );
}
