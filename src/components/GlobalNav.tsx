import { useCallback, useEffect, useRef, useState } from 'react';
import { BRAND_META, NAV_CTA, NAV_ITEMS } from '../data/productSpecs';
import './GlobalNav.css';

const DESKTOP_BREAKPOINT_PX = 768;

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function GlobalNav() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('overview');
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const shouldRestoreFocusRef = useRef(false);

  const closeDrawer = useCallback((restoreFocus: boolean) => {
    shouldRestoreFocusRef.current = restoreFocus;
    setIsDrawerOpen(false);
  }, []);

  // Restore focus to menu button when drawer closes via Escape, close button, or backdrop
  useEffect(() => {
    if (!isDrawerOpen && shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      menuButtonRef.current?.focus();
    }
  }, [isDrawerOpen]);

  // Lock body scroll without layout shift while drawer is open
  useEffect(() => {
    if (!isDrawerOpen) {
      return;
    }

    const { body, documentElement } = document;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth = Math.max(
      0,
      window.innerWidth - documentElement.clientWidth,
    );

    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${String(scrollbarWidth)}px`;
    }

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    };
  }, [isDrawerOpen]);

  // Focus initial drawer control, trap Tab focus, and handle Escape dismissal
  useEffect(() => {
    if (!isDrawerOpen) {
      return;
    }

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer(true);
        return;
      }

      if (event.key !== 'Tab' || !drawerRef.current) {
        return;
      }

      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        return;
      }

      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !drawerRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !drawerRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  // Automatically close drawer and release scroll lock on resize to desktop width
  useEffect(() => {
    if (!isDrawerOpen) {
      return;
    }

    const handleResize = () => {
      if (window.innerWidth >= DESKTOP_BREAKPOINT_PX) {
        closeDrawer(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [isDrawerOpen, closeDrawer]);

  const handleNavClick = (id: string, fromDrawer: boolean) => {
    setActiveId(id);
    if (fromDrawer) {
      closeDrawer(false);
    }
  };

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className="global-nav">
        <div className="container global-nav__inner">
          <a
            className="global-nav__brand"
            href="#overview"
            onClick={() => {
              setActiveId('overview');
            }}
          >
            {BRAND_META.name}
          </a>

          <nav aria-label="Primary Navigation" className="global-nav__links">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={
                    isActive
                      ? 'global-nav__link global-nav__link--active'
                      : 'global-nav__link'
                  }
                  onClick={() => {
                    handleNavClick(item.id, false);
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="global-nav__actions">
            <a
              className="btn-primary btn-primary--compact"
              href={NAV_CTA.href}
              onClick={() => {
                setActiveId('configure');
              }}
            >
              {NAV_CTA.label}
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              className="global-nav__menu-btn"
              aria-expanded={isDrawerOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={
                isDrawerOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              onClick={() => {
                if (isDrawerOpen) {
                  closeDrawer(true);
                } else {
                  setIsDrawerOpen(true);
                }
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 5.5H17M3 10H17M3 14.5H17"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {isDrawerOpen && (
        <>
          <div
            className="mobile-drawer-backdrop"
            aria-hidden="true"
            onClick={() => {
              closeDrawer(true);
            }}
          />
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="mobile-drawer"
          >
            <div className="mobile-drawer__header">
              <span className="mobile-drawer__brand">{BRAND_META.name}</span>
              <button
                ref={closeButtonRef}
                type="button"
                className="mobile-drawer__close"
                aria-label="Close navigation menu"
                onClick={() => {
                  closeDrawer(true);
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M5 5L15 15M15 5L5 15"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <nav aria-label="Mobile Navigation" className="mobile-drawer__nav">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={
                      isActive
                        ? 'mobile-drawer__link mobile-drawer__link--active'
                        : 'mobile-drawer__link'
                    }
                    onClick={() => {
                      handleNavClick(item.id, true);
                    }}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="mobile-drawer__footer">
              <a
                className="btn-primary btn-primary--lg mobile-drawer__cta"
                href={NAV_CTA.href}
                onClick={() => {
                  handleNavClick('configure', true);
                }}
              >
                {NAV_CTA.label}
              </a>
            </div>
          </div>
        </>
      )}
    </>
  );
}
