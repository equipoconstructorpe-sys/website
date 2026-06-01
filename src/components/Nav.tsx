import { useState, useEffect } from 'react';

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('section[id]'));
    const navIds = ['nosotros', 'servicios', 'proyectos', 'sostenibilidad', 'contacto'];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && navIds.includes(e.target.id)) {
            setActiveSection(e.target.id);
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const links = [
    { href: '#nosotros', label: 'Nosotros' },
    { href: '#servicios', label: 'Servicios' },
    { href: '#proyectos', label: 'Proyectos' },
    { href: '#sostenibilidad', label: 'Sostenibilidad' },
  ];

  return (
    <header
      className="nav"
      id="topNav"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 80,
        height: scrolled ? '66px' : 'var(--nav-h)',
        display: 'flex',
        alignItems: 'center',
        transition: 'background 0.35s, box-shadow 0.35s, height 0.35s',
        background: scrolled ? 'rgba(244,241,234,0.86)' : 'transparent',
        backdropFilter: scrolled ? 'blur(14px) saturate(1.2)' : 'none',
        boxShadow: scrolled ? '0 1px 0 var(--line)' : 'none',
      }}
    >
      <div className="wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <a className="logo" href="#inicio" aria-label="Equipo Constructor Perú — inicio">
          <svg
            className="mark"
            viewBox="0 0 52 60"
            aria-hidden="true"
            style={{ width: 26, height: 30, flexShrink: 0 }}
          >
            <polygon
              points="26,3 49,16.5 49,43.5 26,57 3,43.5 3,16.5"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="6"
            />
            <line x1="20" y1="24" x2="34" y2="30" stroke="var(--ink)" strokeWidth="6" />
            <line x1="20" y1="36" x2="34" y2="30" stroke="var(--ink)" strokeWidth="6" />
          </svg>
          <span className="wm" style={{ fontFamily: 'var(--sans)', fontWeight: 700, fontSize: 13, letterSpacing: '0.12em', lineHeight: 1.1, textTransform: 'uppercase', color: 'var(--ink)' }}>
            Equipo<span style={{ display: 'block', fontWeight: 500, color: 'var(--stone)', letterSpacing: '0.16em' }}>Constructor</span>
          </span>
        </a>

        {/* Desktop nav */}
        <nav
          className={`nav-links${menuOpen ? ' open' : ''}`}
          id="navLinks"
          style={
            menuOpen
              ? {
                  position: 'fixed',
                  inset: '0 0 0 auto',
                  width: 'min(360px, 84vw)',
                  height: '100vh',
                  background: 'var(--paper)',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                  gap: 6,
                  padding: 48,
                  boxShadow: '-16px 0 50px -24px rgba(0,0,0,0.45)',
                  transform: 'none',
                  zIndex: 90,
                  display: 'flex',
                }
              : undefined
          }
        >
          {links.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              onClick={closeMenu}
              className={activeSection === href.slice(1) ? 'active' : ''}
            >
              {label}
            </a>
          ))}
          <span className="nav-cta">
            <a href="#contacto" onClick={closeMenu}>Contacto</a>
          </span>
        </nav>

        <button
          className={`nav-toggle${menuOpen ? ' open' : ''}`}
          id="navToggle"
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
