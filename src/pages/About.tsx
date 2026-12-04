import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';
import StaggerGrid from '../components/StaggerGrid';
import SpecTag from '../components/SpecTag';
import { cardIn } from '../motion/variants';
import { useSite } from '../context/SiteContext';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function About() {
  const { content, alt } = useSite();
  const a = content.about;
  return (
    <PageTransition>
      <section className="page-hero">
        <div className="wrap">
          <span className="crumbs">
            <Link to="/">Home</Link> / About
          </span>
          <span className="eyebrow">{a.eyebrow}</span>
          <h1>{a.title}</h1>
          <p>{a.text}</p>
        </div>
      </section>

      <section>
        <div className="wrap split">
          <motion.div
            className="split-img"
            initial={{ opacity: 0, scale: 1.08 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-80px 0px -80px 0px' }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <img src={a.approachImage} alt={alt(a.approachImage, 'Warehouse of folded linen')} />
          </motion.div>
          <Reveal>
            <span className="eyebrow">{a.approachEyebrow}</span>
            <h2>{a.approachTitle}</h2>
            {a.approachParagraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="alt">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">{a.foundationsEyebrow}</span>
              <h2>{a.foundationsTitle}</h2>
            </div>
          </Reveal>

          <StaggerGrid className="creds">
            {a.cards.map((c, i) => (
              <motion.div className="cred-card" variants={cardIn} key={i}>
                <SpecTag tilt={i % 2 ? 'right' : undefined}>{c.tag}</SpecTag>
                <h4>{c.title}</h4>
                <p>{c.text}</p>
              </motion.div>
            ))}
          </StaggerGrid>
        </div>
      </section>

      <section>
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">{a.standardsEyebrow}</span>
              <h2>{a.standardsTitle}</h2>
            </div>
            <p>{a.standardsText}</p>
          </Reveal>

          <div className="creds single">
            <Reveal className="cred-card">
              <SpecTag>{a.certificate.tag}</SpecTag>
              <h4>{a.certificate.title}</h4>
              <p>{a.certificate.text}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <Reveal className="wrap">
          <div>
            <h2>{a.ctaTitle}</h2>
            <p>{a.ctaText}</p>
          </div>
          <Link to="/contact" className="btn btn-ink">
            {a.ctaButton}
          </Link>
        </Reveal>
      </section>
    </PageTransition>
  );
}
