import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Moon,
  Send,
  Sun,
} from 'lucide-react';
import {
  ABOUT_PROFILE,
  CASE_STUDIES,
  CREATOR_PROFILE,
  SERVICE_PILLARS,
  TESTIMONIALS,
  type CaseStudy,
} from './data/portfolio';
import { SceneCanvas, type ThemeMode } from './components/SceneCanvas';
import { ProjectModal } from './components/ProjectModal';

type SectionId = 'top' | 'work' | 'about' | 'services' | 'clients' | 'contact';

const SECTION_IDS: SectionId[] = ['top', 'work', 'about', 'services', 'clients', 'contact'];

export function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  const [hoverAccentColor, setHoverAccentColor] = useState<number | null>(null);
  const [activeProject, setActiveProject] = useState<CaseStudy | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [navScrolled, setNavScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('top');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const appRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeMode);
  }, [themeMode]);

  useEffect(() => {
    const updateScrollState = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      setScrollProgress(Math.min(1, Math.max(0, y / maxScroll)));
      setNavScrolled(y > 24);

      // Determine live active section based on viewport probe line
      const probeY = y + window.innerHeight * 0.34;
      let current: SectionId = 'top';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probeY) {
          current = id;
        }
      }
      if (y + window.innerHeight >= document.documentElement.scrollHeight - 24) {
        current = 'contact';
      }
      setActiveSection(current);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  useEffect(() => {
    const root = appRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll('.reveal'));
    if (targets.length === 0) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleCloseModal = useCallback(() => {
    setActiveProject(null);
  }, []);

  const handleRequestSimilar = (project: CaseStudy) => {
    setActiveProject(null);
    setMessage(
      `Hi Alex — I'd love to discuss an interactive 3D project similar to "${project.title}".`
    );
    setSubmitted(false);
    setTimeout(() => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CREATOR_PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !email.includes('@') || !message.trim()) {
      setFormError('Please enter your name, a valid email, and a brief message.');
      return;
    }
    setFormError(null);
    setSubmitted(true);
  };

  const navItems: Array<{ id: SectionId; label: string; href: string }> = [
    { id: 'work', label: 'Work', href: '#work' },
    { id: 'about', label: 'About', href: '#about' },
    { id: 'services', label: 'Services', href: '#services' },
    { id: 'clients', label: 'Clients', href: '#clients' },
  ];

  return (
    <>
      <SceneCanvas themeMode={themeMode} hoverAccentColor={hoverAccentColor} />
      <div className="backdrop-wash" />
      <div
        className="scroll-progress-bar"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />

      <div ref={appRef} className="app-shell">
        {/* Responsive Header with Live Section Highlight */}
        <header className="navbar-wrap">
          <div className="container">
            <nav
              className={`navbar ${navScrolled ? 'scrolled' : ''}`}
              aria-label="Primary navigation"
            >
              <a href="#top" className="nav-brand">
                <span
                  className="font-tech"
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    background: 'var(--accent)',
                    color: '#ffffff',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 700,
                    fontSize: '0.7rem',
                    flexShrink: 0,
                  }}
                >
                  {CREATOR_PROFILE.shortMark}
                </span>
                <span className="font-display" style={{ fontWeight: 700, letterSpacing: '0.01em' }}>
                  {CREATOR_PROFILE.name}
                </span>
              </a>

              <div className="nav-links">
                {navItems.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      className={`nav-link ${isActive ? 'active' : ''}`}
                      aria-current={isActive ? 'location' : undefined}
                    >
                      {item.label}
                    </a>
                  );
                })}
              </div>

              <div className="nav-actions">
                <div className="palette-toggle" role="group" aria-label="Theme mode">
                  <button
                    type="button"
                    aria-label="Dark mode"
                    aria-pressed={themeMode === 'dark'}
                    title="Dark mode"
                    onClick={() => setThemeMode('dark')}
                    className={`palette-btn ${themeMode === 'dark' ? 'active' : ''}`}
                  >
                    <Moon size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Light mode"
                    aria-pressed={themeMode === 'light'}
                    title="Light mode"
                    onClick={() => setThemeMode('light')}
                    className={`palette-btn ${themeMode === 'light' ? 'active' : ''}`}
                  >
                    <Sun size={14} />
                  </button>
                </div>

                <a
                  href="#contact"
                  className={`btn-primary ${activeSection === 'contact' ? 'nav-contact-active' : ''}`}
                  aria-current={activeSection === 'contact' ? 'location' : undefined}
                  style={{ padding: '0.5rem 1rem', fontSize: '0.82rem' }}
                >
                  Contact
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </nav>
          </div>
        </header>

        {/* Hero */}
        <main>
          <section id="top" className="hero-section">
            <div className="container">
              <div className="hero-inner">
                <div className="hero-stagger-1">
                  <span className="eyebrow">{CREATOR_PROFILE.heroEyebrow}</span>
                </div>

                <h1 className="hero-title hero-stagger-2">
                  I design &amp; engineer{' '}
                  <span className="hero-title-accent">tactile 3D</span> web experiences.
                </h1>

                <p className="hero-sub hero-stagger-3">{CREATOR_PROFILE.heroSubheadline}</p>

                <div
                  className="hero-stagger-4"
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}
                >
                  <a href="#contact" className="btn-primary">
                    Start a Conversation
                    <ArrowUpRight size={16} />
                  </a>
                  <a href="#work" className="btn-secondary">
                    Selected Work
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Selected Work — Curved Showcase Cards (radius: 32px) */}
          <section id="work" className="section-pad">
            <div className="container">
              <div className="section-header-stack reveal">
                <span className="eyebrow">Selected Work</span>
                <h2 className="section-title">Craft built for conversion.</h2>
                <p className="section-sub">
                  Select a project to explore its interactive 3D model and results.
                </p>
              </div>

              <div className="projects-grid">
                {CASE_STUDIES.map((project, idx) => (
                  <article
                    key={project.id}
                    className={`glass-panel interactive-card project-card reveal reveal-delay-${idx + 1}`}
                    onMouseEnter={() => setHoverAccentColor(project.accentColor)}
                    onMouseLeave={() => setHoverAccentColor(null)}
                    onClick={() => setActiveProject(project)}
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveProject(project);
                      }
                    }}
                  >
                    <div className="project-thumb-wrap">
                      <img
                        src={project.imageSrc}
                        alt={project.imageAlt}
                        className="project-thumb-img"
                        loading="lazy"
                      />
                      <span
                        className="project-metric-badge"
                        style={{ color: project.accentHex }}
                      >
                        {project.headlineMetric}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        paddingInline: '0.35rem',
                      }}
                    >
                      <div>
                        <h3
                          className="font-display"
                          style={{
                            fontSize: 'clamp(1.16rem, 1.9vw, 1.38rem)',
                            margin: '0 0 0.25rem',
                            lineHeight: 1.2,
                            color: 'var(--text-heading)',
                          }}
                        >
                          {project.title}
                        </h3>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
                          {project.summary}
                        </p>
                      </div>

                      <ArrowUpRight
                        size={18}
                        className="card-arrow"
                        style={{ color: project.accentHex, flexShrink: 0, marginBottom: '0.15rem' }}
                      />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* About Me — Single Boxy Architectural Card (radius: 0px, stats card removed) */}
          <section id="about" className="section-pad">
            <div className="container">
              <div className="glass-panel about-card reveal">
                <span className="eyebrow">About Me</span>
                <h2 className="section-title" style={{ marginBottom: '1.1rem' }}>
                  {ABOUT_PROFILE.heading}
                </h2>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                    gap: '1.25rem',
                    marginBottom: '1.5rem',
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      color: 'var(--text-secondary)',
                      fontSize: '0.95rem',
                      lineHeight: 1.68,
                    }}
                  >
                    {ABOUT_PROFILE.bioPrimary}
                  </p>
                  <p
                    style={{
                      margin: 0,
                      color: 'var(--text-secondary)',
                      fontSize: '0.95rem',
                      lineHeight: 1.68,
                    }}
                  >
                    {ABOUT_PROFILE.bioSecondary}
                  </p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {ABOUT_PROFILE.focusAreas.map((area) => (
                    <span
                      key={area}
                      className="font-mono"
                      style={{
                        fontSize: '0.74rem',
                        padding: '0.32rem 0.72rem',
                        borderRadius: '0px',
                        border: '1px solid var(--border-subtle)',
                        background: 'var(--bg-input)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Services / Capabilities — Boxy Tech Tiles (radius: 0px) */}
          <section id="services" className="section-pad">
            <div className="container">
              <div className="section-header-stack reveal">
                <span className="eyebrow">Capabilities</span>
                <h2 className="section-title">How I help teams ship.</h2>
                <p className="section-sub">
                  Focused 3D engineering and interface craft from prototype to launch.
                </p>
              </div>

              <div className="services-grid">
                {SERVICE_PILLARS.map((service, idx) => (
                  <div
                    key={service.id}
                    className={`glass-panel interactive-card service-tile reveal reveal-delay-${idx + 1}`}
                  >
                    <span
                      className="font-tech"
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: 'var(--accent)',
                        marginTop: '0.2rem',
                        flexShrink: 0,
                      }}
                    >
                      {service.index}
                    </span>
                    <div>
                      <h3
                        className="font-display"
                        style={{
                          fontSize: '1.16rem',
                          margin: '0 0 0.25rem',
                          lineHeight: 1.25,
                          color: 'var(--text-heading)',
                        }}
                      >
                        {service.title}
                      </h3>
                      <p
                        style={{
                          margin: 0,
                          color: 'var(--text-secondary)',
                          fontSize: '0.86rem',
                          lineHeight: 1.5,
                        }}
                      >
                        {service.tagline}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Testimonials — Asymmetric Curved Quote Cards (radius: 28px 6px 28px 6px) */}
          <section id="clients" className="section-pad">
            <div className="container">
              <div className="section-header-stack reveal">
                <span className="eyebrow">Client Proof</span>
                <h2 className="section-title">Trusted by product leads.</h2>
                <p className="section-sub">
                  Direct collaboration with founders, VPs, and brand teams.
                </p>
              </div>

              <div className="testimonials-grid">
                {TESTIMONIALS.map((item, idx) => (
                  <blockquote
                    key={item.id}
                    className={`glass-panel interactive-card testimonial-card reveal reveal-delay-${idx + 1}`}
                  >
                    <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.62 }}>
                      &ldquo;{item.quote}&rdquo;
                    </p>

                    <div>
                      <div
                        className="font-display"
                        style={{
                          fontWeight: 600,
                          fontSize: '0.92rem',
                          color: 'var(--text-heading)',
                        }}
                      >
                        {item.author}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {item.role} •{' '}
                        <span style={{ color: 'var(--accent)' }} className="font-mono">
                          {item.company}
                        </span>
                      </div>
                    </div>
                  </blockquote>
                ))}
              </div>
            </div>
          </section>

          {/* Minimal 3-Field Contact (radius: 16px) */}
          <section id="contact" className="section-pad">
            <div className="container">
              <div className="contact-grid">
                <div className="reveal">
                  <span className="eyebrow">Contact</span>
                  <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>
                    Have a launch or 3D idea?
                  </h2>
                  <p className="section-sub" style={{ marginBottom: '1.6rem' }}>
                    Share what you&apos;re building and your timeline. Direct reply within 24 hours.
                  </p>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="btn-secondary"
                    style={{ fontSize: '0.86rem' }}
                  >
                    {copiedEmail ? (
                      <Check size={15} style={{ color: '#10b981' }} />
                    ) : (
                      <Copy size={15} />
                    )}
                    {copiedEmail ? 'Email Copied' : CREATOR_PROFILE.email}
                  </button>
                </div>

                <div className="glass-panel contact-card reveal reveal-delay-2">
                  {submitted ? (
                    <div style={{ paddingBlock: '1.75rem', textAlign: 'center' }}>
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '999px',
                          background: 'rgba(16, 185, 129, 0.14)',
                          border: '1px solid rgba(16, 185, 129, 0.35)',
                          color: '#10b981',
                          display: 'grid',
                          placeItems: 'center',
                          margin: '0 auto 1rem',
                        }}
                      >
                        <CheckCircle2 size={24} />
                      </div>
                      <h3
                        className="font-display"
                        style={{
                          fontSize: '1.4rem',
                          margin: '0 0 0.5rem',
                          color: 'var(--text-heading)',
                        }}
                      >
                        Message sent, {name}.
                      </h3>
                      <p
                        style={{
                          margin: '0 auto 1.35rem',
                          maxWidth: '38ch',
                          color: 'var(--text-secondary)',
                          fontSize: '0.9rem',
                        }}
                      >
                        Thanks for reaching out. I&apos;ll reply to <strong>{email}</strong>{' '}
                        within 24 hours.
                      </p>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setSubmitted(false)}
                      >
                        Send Another Note
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '1rem' }}>
                      <div>
                        <label htmlFor="contact-name" className="field-label">
                          Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          className="field-input"
                          placeholder="Jordan Lee"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-email" className="field-label">
                          Email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          className="field-input"
                          placeholder="jordan@company.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-message" className="field-label">
                          Message
                        </label>
                        <textarea
                          id="contact-message"
                          className="field-textarea"
                          placeholder="Tell me a little about your project and timeline..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          required
                        />
                      </div>

                      {formError && (
                        <div
                          role="alert"
                          style={{
                            padding: '0.65rem 0.85rem',
                            borderRadius: '10px',
                            background: 'rgba(225, 29, 72, 0.12)',
                            border: '1px solid rgba(225, 29, 72, 0.35)',
                            color: 'var(--accent-ink)',
                            fontSize: '0.84rem',
                          }}
                        >
                          {formError}
                        </div>
                      )}

                      <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                        Send Message
                        <Send size={15} />
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Minimal Footer */}
        <footer
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingBlock: '1.75rem',
          }}
        >
          <div
            className="container"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              fontSize: '0.84rem',
              color: 'var(--text-secondary)',
            }}
          >
            <div>
              <strong className="font-display" style={{ color: 'var(--text-heading)' }}>
                {CREATOR_PROFILE.name}
              </strong>{' '}
              — {CREATOR_PROFILE.roleTitle}
            </div>
          </div>
        </footer>
      </div>

      <ProjectModal
        project={activeProject}
        onClose={handleCloseModal}
        onRequestSimilar={handleRequestSimilar}
      />
    </>
  );
}

export default App;
