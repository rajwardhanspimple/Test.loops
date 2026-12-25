import { BRAND_META, FOOTER_COLUMNS } from '../data/productSpecs';
import './FooterSection.css';

export function FooterSection() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__grid">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.id}>
              <h2 className="site-footer__heading">{column.title}</h2>
              <ul className="site-footer__list">
                {column.links.map((link) => (
                  <li key={link.label} id={link.anchorId}>
                    <a className="site-footer__link" href={link.href}>
                      {link.label}
                    </a>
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
