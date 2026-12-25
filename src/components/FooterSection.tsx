import { BRAND_META, FOOTER_COLUMNS } from '../data/productSpecs';
import './FooterSection.css';

export interface FooterSectionProps {
  readonly inert?: boolean;
}

export function FooterSection({ inert = false }: FooterSectionProps) {
  return (
    <footer className="site-footer" inert={inert}>
      <div className="container site-footer__inner">
        <div className="site-footer__grid">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.id}>
              <h2 className="site-footer__heading">{column.title}</h2>
              <ul className="site-footer__list">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.availability === 'live' ? (
                      <a className="site-footer__link" href={link.href}>
                        {link.label}
                      </a>
                    ) : (
                      <span
                        className="site-footer__link site-footer__link--upcoming"
                        aria-disabled="true"
                      >
                        <span>{link.label}</span>
                        <span className="site-footer__badge">Soon</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="site-footer__bottom">
          <p className="site-footer__legal">{BRAND_META.attributionNotice}</p>
          <p className="site-footer__legal">{BRAND_META.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
