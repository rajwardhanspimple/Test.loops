import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { HERO_SPEC } from '../data/productSpecs';
import type { HardwareFinishId } from '../data/productSpecs';
import { FinishSelector } from './FinishSelector';
import './HeroSection.css';

const MAX_TILT_DEG = 3.5;
const RESTING_SPECULAR_X = '50%';
const RESTING_SPECULAR_Y = '32%';
const RESTING_TILT = '0deg';

const VENT_SLOTS = [0, 1, 2, 3, 4, 5, 6] as const;

function getMediaQueryList(query: string): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return null;
  }
  return window.matchMedia(query);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function HeroSection() {
  const [selectedFinishId, setSelectedFinishId] = useState<HardwareFinishId>(
    HERO_SPEC.finishes[0].id,
  );
  const frameRef = useRef<HTMLDivElement>(null);

  const activeFinish =
    HERO_SPEC.finishes.find((finish) => finish.id === selectedFinishId) ??
    HERO_SPEC.finishes[0];
  const { palette } = activeFinish;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) {
      return;
    }

    const reducedMotionQuery = getMediaQueryList(
      '(prefers-reduced-motion: reduce)',
    );
    const coarsePointerQuery = getMediaQueryList('(pointer: coarse)');

    let rafId: number | null = null;
    let pointerX = 0;
    let pointerY = 0;
    let listenersAttached = false;

    const resetLighting = () => {
      frame.style.setProperty('--specular-x', RESTING_SPECULAR_X);
      frame.style.setProperty('--specular-y', RESTING_SPECULAR_Y);
      frame.style.setProperty('--tilt-x', RESTING_TILT);
      frame.style.setProperty('--tilt-y', RESTING_TILT);
      frame.dataset.lighting = 'resting';
    };

    const applyLighting = () => {
      rafId = null;
      const rect = frame.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }

      const nx = clamp(((pointerX - rect.left) / rect.width) * 2 - 1, -1, 1);
      const ny = clamp(((pointerY - rect.top) / rect.height) * 2 - 1, -1, 1);

      const specularX = `${((nx + 1) * 50).toFixed(2)}%`;
      const specularY = `${((ny + 1) * 50).toFixed(2)}%`;
      const tiltX = `${(-ny * MAX_TILT_DEG).toFixed(2)}deg`;
      const tiltY = `${(nx * MAX_TILT_DEG).toFixed(2)}deg`;

      frame.style.setProperty('--specular-x', specularX);
      frame.style.setProperty('--specular-y', specularY);
      frame.style.setProperty('--tilt-x', tiltX);
      frame.style.setProperty('--tilt-y', tiltY);
      frame.dataset.lighting = 'active';
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (
        event.pointerType === 'touch' ||
        !Number.isFinite(event.clientX) ||
        !Number.isFinite(event.clientY)
      ) {
        return;
      }
      pointerX = event.clientX;
      pointerY = event.clientY;

      rafId ??= window.requestAnimationFrame(applyLighting);
    };

    const handlePointerLeave = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      resetLighting();
    };

    const detachPointerListeners = () => {
      if (!listenersAttached) {
        return;
      }
      frame.removeEventListener('pointermove', handlePointerMove);
      frame.removeEventListener('pointerleave', handlePointerLeave);
      listenersAttached = false;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const syncCapabilities = () => {
      const isDisabled =
        (reducedMotionQuery?.matches ?? false) ||
        (coarsePointerQuery?.matches ?? false);

      if (isDisabled) {
        detachPointerListeners();
        resetLighting();
      } else if (!listenersAttached) {
        frame.addEventListener('pointermove', handlePointerMove, {
          passive: true,
        });
        frame.addEventListener('pointerleave', handlePointerLeave, {
          passive: true,
        });
        listenersAttached = true;
      }
    };

    syncCapabilities();

    reducedMotionQuery?.addEventListener('change', syncCapabilities);
    coarsePointerQuery?.addEventListener('change', syncCapabilities);

    return () => {
      detachPointerListeners();
      reducedMotionQuery?.removeEventListener('change', syncCapabilities);
      coarsePointerQuery?.removeEventListener('change', syncCapabilities);
    };
  }, []);

  const frameStyle = {
    '--specular-tint': palette.specularTint,
  } as CSSProperties;

  return (
    <section
      id={HERO_SPEC.id}
      className="hero"
      aria-labelledby="hero-heading"
    >
      <div className="container">
        <div className="hero__copy">
          <p className="hero__eyebrow">{HERO_SPEC.eyebrow}</p>
          <h1 id="hero-heading" className="hero__headline">
            {HERO_SPEC.headline}
          </h1>
          <p className="hero__subheadline">{HERO_SPEC.subheadline}</p>

          <div className="hero__actions">
            {HERO_SPEC.primaryCta.availability === 'live' ? (
              <a
                className="btn-primary btn-primary--lg"
                href={HERO_SPEC.primaryCta.href}
              >
                {HERO_SPEC.primaryCta.label}
              </a>
            ) : (
              <span
                className="btn-primary btn-primary--lg btn-primary--upcoming"
                aria-disabled="true"
              >
                {HERO_SPEC.primaryCta.label}
              </span>
            )}
            {HERO_SPEC.secondaryCta.availability === 'live' ? (
              <a className="link-accent" href={HERO_SPEC.secondaryCta.href}>
                <span>{HERO_SPEC.secondaryCta.label}</span>
                <span aria-hidden="true">&rsaquo;</span>
              </a>
            ) : (
              <span
                className="link-accent link-accent--upcoming"
                aria-disabled="true"
              >
                <span>{HERO_SPEC.secondaryCta.label}</span>
                <span className="hero__soon-badge">Soon</span>
              </span>
            )}
          </div>
        </div>

        <figure id={HERO_SPEC.frameId} className="hero__stage">
          <div
            ref={frameRef}
            className="hero__frame"
            data-surface="obsidian"
            data-finish={activeFinish.id}
            data-lighting="resting"
            data-testid="hero-frame"
            style={frameStyle}
          >
            <div className="hero__stage-layer">
              <svg
                className="hero__monolith-svg"
                viewBox="0 0 1280 720"
                role="img"
                aria-labelledby="monolith-title"
                aria-describedby="monolith-desc"
                preserveAspectRatio="xMidYMid slice"
                data-finish={activeFinish.id}
              >
                <title id="monolith-title">{HERO_SPEC.frameTitle}</title>
                <desc id="monolith-desc">{HERO_SPEC.frameDescription}</desc>

                <defs>
                  <radialGradient id="studio-glow" cx="50%" cy="44%" r="58%">
                    <stop
                      offset="0%"
                      stopColor={palette.ambientGlow[0]}
                      stopOpacity="0.92"
                    />
                    <stop
                      offset="48%"
                      stopColor={palette.ambientGlow[1]}
                      stopOpacity="0.96"
                    />
                    <stop
                      offset="100%"
                      stopColor={palette.ambientGlow[2]}
                      stopOpacity="1"
                    />
                  </radialGradient>

                  <radialGradient
                    id="studio-key-light"
                    cx="50%"
                    cy="14%"
                    r="52%"
                  >
                    <stop
                      offset="0%"
                      stopColor={palette.rimTop}
                      stopOpacity="0.16"
                    />
                    <stop
                      offset="48%"
                      stopColor={palette.rimTop}
                      stopOpacity="0.045"
                    />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                  </radialGradient>

                  <linearGradient
                    id="chassis-body"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor={palette.chassisBody[0]} />
                    <stop offset="12%" stopColor={palette.chassisBody[1]} />
                    <stop offset="50%" stopColor={palette.chassisBody[2]} />
                    <stop offset="88%" stopColor={palette.chassisBody[3]} />
                    <stop offset="100%" stopColor={palette.chassisBody[4]} />
                  </linearGradient>

                  <linearGradient
                    id="recessed-panel"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop
                      offset="0%"
                      stopColor="#000000"
                      stopOpacity="0.22"
                    />
                    <stop
                      offset="12%"
                      stopColor="#ffffff"
                      stopOpacity="0.03"
                    />
                    <stop
                      offset="85%"
                      stopColor="#000000"
                      stopOpacity="0.08"
                    />
                    <stop
                      offset="100%"
                      stopColor="#000000"
                      stopOpacity="0.32"
                    />
                  </linearGradient>

                  <linearGradient
                    id="left-chamfer"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop
                      offset="0%"
                      stopColor={palette.leftChamfer[0]}
                      stopOpacity="0.92"
                    />
                    <stop
                      offset="24%"
                      stopColor={palette.leftChamfer[1]}
                      stopOpacity="0.76"
                    />
                    <stop
                      offset="68%"
                      stopColor={palette.leftChamfer[2]}
                      stopOpacity="0.58"
                    />
                    <stop
                      offset="100%"
                      stopColor={palette.leftChamfer[3]}
                      stopOpacity="0.44"
                    />
                  </linearGradient>

                  <linearGradient
                    id="right-chamfer"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop
                      offset="0%"
                      stopColor={palette.rightChamfer[0]}
                      stopOpacity="0.94"
                    />
                    <stop
                      offset="20%"
                      stopColor={palette.rightChamfer[1]}
                      stopOpacity="0.8"
                    />
                    <stop
                      offset="64%"
                      stopColor={palette.rightChamfer[2]}
                      stopOpacity="0.6"
                    />
                    <stop
                      offset="100%"
                      stopColor={palette.rightChamfer[3]}
                      stopOpacity="0.46"
                    />
                  </linearGradient>

                  <linearGradient
                    id="top-bevel"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor={palette.topBevel[0]} />
                    <stop offset="28%" stopColor={palette.topBevel[1]} />
                    <stop offset="54%" stopColor={palette.topBevel[2]} />
                    <stop offset="84%" stopColor={palette.topBevel[3]} />
                    <stop offset="100%" stopColor={palette.topBevel[4]} />
                  </linearGradient>

                  <linearGradient
                    id="front-sheen"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.08" />
                    <stop
                      offset="34%"
                      stopColor="#ffffff"
                      stopOpacity="0.015"
                    />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
                  </linearGradient>

                  <radialGradient id="floor-ao" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#000000" stopOpacity="0.92" />
                    <stop offset="65%" stopColor="#000000" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                  </radialGradient>

                  <radialGradient
                    id="floor-reflection"
                    cx="50%"
                    cy="50%"
                    r="50%"
                  >
                    <stop
                      offset="0%"
                      stopColor={palette.floorReflection[0]}
                      stopOpacity="0.26"
                    />
                    <stop
                      offset="55%"
                      stopColor={palette.floorReflection[1]}
                      stopOpacity="0.12"
                    />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Deep volumetric studio backdrop */}
                <rect width="1280" height="720" fill="url(#studio-glow)" />
                <rect width="1280" height="720" fill="url(#studio-key-light)" />

                {/* Floor ambient occlusion & metallic reflection */}
                <ellipse
                  cx="640"
                  cy="658"
                  rx="268"
                  ry="30"
                  fill="url(#floor-reflection)"
                />
                <ellipse
                  cx="640"
                  cy="652"
                  rx="196"
                  ry="16"
                  fill="url(#floor-ao)"
                />

                {/* Machined pedestal base with dual-step recess */}
                <rect
                  x="508"
                  y="628"
                  width="264"
                  height="22"
                  rx="4"
                  fill="#07080a"
                  stroke={palette.pedestalStroke}
                  strokeWidth="1"
                />
                <rect
                  x="524"
                  y="646"
                  width="232"
                  height="5"
                  rx="2.5"
                  fill={palette.floorReflection[1]}
                  opacity="0.78"
                />

                {/* Multi-step left anodized chamfer */}
                <polygon
                  points="488,104 504,90 504,630 488,624"
                  fill="url(#left-chamfer)"
                />
                <polygon
                  points="504,90 512,98 512,632 504,630"
                  fill="url(#left-chamfer)"
                  opacity="0.62"
                />

                {/* Multi-step right anodized chamfer */}
                <polygon
                  points="776,90 792,104 792,624 776,630"
                  fill="url(#right-chamfer)"
                />
                <polygon
                  points="768,98 776,90 776,630 768,632"
                  fill="url(#right-chamfer)"
                  opacity="0.68"
                />

                {/* Milled top bevel + inner crown facet */}
                <polygon
                  points="504,90 776,90 792,104 488,104"
                  fill="url(#top-bevel)"
                />
                <polygon
                  points="512,98 768,98 776,104 504,104"
                  fill="url(#top-bevel)"
                  opacity="0.72"
                />

                {/* Primary front chassis monolith */}
                <rect
                  x="512"
                  y="104"
                  width="256"
                  height="528"
                  fill="url(#chassis-body)"
                />

                {/* Recessed architectural inner face */}
                <rect
                  x="524"
                  y="116"
                  width="232"
                  height="504"
                  rx="3"
                  fill="url(#recessed-panel)"
                  stroke={palette.rimLeft}
                  strokeOpacity="0.2"
                  strokeWidth="0.9"
                />

                {/* Subtle vertical metallic surface sheen */}
                <rect
                  x="512"
                  y="104"
                  width="256"
                  height="528"
                  fill="url(#front-sheen)"
                />

                {/* Precision acoustic micro-venting array */}
                <g aria-hidden="true" opacity="0.72">
                  {VENT_SLOTS.map((slot) => {
                    const y = 574 + slot * 5.5;
                    return (
                      <line
                        key={slot}
                        x1="566"
                        y1={y}
                        x2="714"
                        y2={y}
                        stroke={palette.ventColor}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    );
                  })}
                </g>

                {/* Precision optical status micro-pill */}
                <rect
                  x="631"
                  y="140"
                  width="18"
                  height="2.5"
                  rx="1.25"
                  fill={palette.rimTop}
                  opacity="0.52"
                />

                {/* Crisp multi-edge specular rim hairlines */}
                <line
                  x1="504"
                  y1="90"
                  x2="776"
                  y2="90"
                  stroke={palette.rimTop}
                  strokeOpacity="0.48"
                  strokeWidth="1"
                />
                <line
                  x1="512"
                  y1="104"
                  x2="768"
                  y2="104"
                  stroke={palette.rimTop}
                  strokeOpacity="0.76"
                  strokeWidth="1.35"
                />
                <line
                  x1="512"
                  y1="104"
                  x2="512"
                  y2="632"
                  stroke={palette.rimLeft}
                  strokeOpacity="0.38"
                  strokeWidth="1"
                />
                <line
                  x1="768"
                  y1="104"
                  x2="768"
                  y2="632"
                  stroke={palette.rimRight}
                  strokeOpacity="0.52"
                  strokeWidth="1"
                />
              </svg>
            </div>
          </div>

          <FinishSelector
            finishes={HERO_SPEC.finishes}
            selectedId={activeFinish.id}
            onSelect={setSelectedFinishId}
          />

          <figcaption className="sr-only">
            {HERO_SPEC.frameDescription}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
