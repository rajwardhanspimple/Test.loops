import { HERO_SPEC } from '../data/productSpecs';
import './HeroSection.css';

export function HeroSection() {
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
          <div className="hero__frame" data-surface="obsidian">
            <svg
              className="hero__monolith-svg"
              viewBox="0 0 1280 720"
              role="img"
              aria-labelledby="monolith-title"
              aria-describedby="monolith-desc"
              preserveAspectRatio="xMidYMid slice"
            >
              <title id="monolith-title">{HERO_SPEC.frameTitle}</title>
              <desc id="monolith-desc">{HERO_SPEC.frameDescription}</desc>

              <defs>
                <radialGradient id="studio-glow" cx="50%" cy="46%" r="54%">
                  <stop offset="0%" stopColor="#1e222a" stopOpacity="0.85" />
                  <stop offset="45%" stopColor="#0a0b0d" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="1" />
                </radialGradient>

                <linearGradient id="chassis-body" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#17191d" />
                  <stop offset="12%" stopColor="#111215" />
                  <stop offset="50%" stopColor="#1a1c20" />
                  <stop offset="88%" stopColor="#0e0f12" />
                  <stop offset="100%" stopColor="#15171c" />
                </linearGradient>

                <linearGradient id="left-chamfer" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#8b96a6" stopOpacity="0.9" />
                  <stop offset="22%" stopColor="#4c5563" stopOpacity="0.72" />
                  <stop offset="68%" stopColor="#262b33" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#101216" stopOpacity="0.4" />
                </linearGradient>

                <linearGradient id="right-chamfer" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#b8c4d4" stopOpacity="0.92" />
                  <stop offset="18%" stopColor="#6c7788" stopOpacity="0.78" />
                  <stop offset="62%" stopColor="#2c323c" stopOpacity="0.58" />
                  <stop offset="100%" stopColor="#101216" stopOpacity="0.45" />
                </linearGradient>

                <linearGradient id="top-bevel" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#586170" />
                  <stop offset="30%" stopColor="#c7d1de" />
                  <stop offset="55%" stopColor="#e4eaf2" />
                  <stop offset="85%" stopColor="#9aa6b8" />
                  <stop offset="100%" stopColor="#4f5866" />
                </linearGradient>

                <linearGradient id="front-sheen" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.06" />
                  <stop offset="35%" stopColor="#ffffff" stopOpacity="0.015" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
                </linearGradient>

                <radialGradient id="floor-reflection" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#6f7c91" stopOpacity="0.22" />
                  <stop offset="55%" stopColor="#1d222b" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Deep studio obsidian backdrop */}
              <rect width="1280" height="720" fill="url(#studio-glow)" />

              {/* Subtle floor reflection */}
              <ellipse cx="640" cy="656" rx="235" ry="26" fill="url(#floor-reflection)" />

              {/* Pedestal base */}
              <rect
                x="512"
                y="628"
                width="256"
                height="22"
                rx="4"
                fill="#07080a"
                stroke="#2c323b"
                strokeWidth="1"
              />
              <rect
                x="526"
                y="646"
                width="228"
                height="5"
                rx="2.5"
                fill="#1d222b"
                opacity="0.7"
              />

              {/* Left anodized aluminum chamfer */}
              <polygon
                points="492,102 510,88 510,632 492,626"
                fill="url(#left-chamfer)"
              />

              {/* Right anodized aluminum chamfer */}
              <polygon
                points="770,88 788,102 788,626 770,632"
                fill="url(#right-chamfer)"
              />

              {/* Top milled bevel catching cool directional rim light */}
              <polygon
                points="510,88 770,88 788,102 492,102"
                fill="url(#top-bevel)"
              />

              {/* Primary matte obsidian front monolith */}
              <rect
                x="510"
                y="102"
                width="260"
                height="530"
                fill="url(#chassis-body)"
              />

              {/* Subtle vertical surface sheen */}
              <rect
                x="510"
                y="102"
                width="260"
                height="530"
                fill="url(#front-sheen)"
              />

              {/* Crisp precision rim hairlines */}
              <line
                x1="510"
                y1="102"
                x2="770"
                y2="102"
                stroke="#dce3ee"
                strokeOpacity="0.65"
                strokeWidth="1.25"
              />
              <line
                x1="510"
                y1="102"
                x2="510"
                y2="632"
                stroke="#8591a3"
                strokeOpacity="0.32"
                strokeWidth="1"
              />
              <line
                x1="770"
                y1="102"
                x2="770"
                y2="632"
                stroke="#a7b4c7"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
            </svg>
          </div>
          <figcaption className="sr-only">
            {HERO_SPEC.frameDescription}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
