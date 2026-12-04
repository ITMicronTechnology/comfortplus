import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

export default function Footer() {
  const year = new Date().getFullYear();
  const { content } = useSite();
  const { brand, footer, social, contact: CONTACT, categories: CATEGORIES } = content;

  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <Link to="/" className="logo">
              <img src={brand.logoRound} alt={brand.siteName} />
              {brand.poweredBy && (
                <span className="logo-tagline">
                  Powered by
                  <br />
                  {brand.poweredBy}
                </span>
              )}
            </Link>
            <p>{footer.about}</p>
          </div>

          <div>
            <h5>Site</h5>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h5>Categories</h5>
            <ul>
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link to={`/products?cat=${c.slug}`}>{c.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h5>Follow</h5>
            <ul>
              {social.facebook && (
                <li>
                  <a href={social.facebook} target="_blank" rel="noopener noreferrer">
                    Facebook
                  </a>
                </li>
              )}
              {social.instagram && (
                <li>
                  <a href={social.instagram} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                </li>
              )}
              {social.tiktok && (
                <li>
                  <a href={social.tiktok} target="_blank" rel="noopener noreferrer">
                    TikTok
                  </a>
                </li>
              )}
              <li>
                <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="foot-bottom">
          <span>© {year} {footer.copyright}</span>
          <div className="foot-bottom-right">
            <span>{footer.location}</span>
          
          </div>
        </div>
      </div>
    </footer>
  );
}