'use client'

import Link from 'next/link'
import { siteConfig } from '@/lib/site'

export type ActivePage = 'galeria' | 'kapcsolat'

export function SiteHeader({ active }: { active?: ActivePage | null }) {
  const activeClass = (page: ActivePage) => (page === active ? 'text-[#E0A458]' : undefined)

  return (
    <header>
      <div className="container header-container">
        <Link href="/" className="logo">
          Tátrai Levente
        </Link>
        <nav aria-label="Fő navigáció">
          <button
            className="mobile-menu-btn"
            type="button"
            aria-label="Menü megnyitása"
            aria-expanded="false"
            aria-controls="primary-nav"
          >
            <i className="fas fa-bars" aria-hidden="true" />
          </button>
          <ul id="primary-nav">
            <li>
              <Link
                href="/galeria"
                className={activeClass('galeria')}
                aria-current={active === 'galeria' ? 'page' : undefined}
              >
                Munkáim
              </Link>
            </li>
            <li>
              <Link href="/#next">Rólam</Link>
            </li>
            <li>
              <Link
                href="/kapcsolat"
                className={activeClass('kapcsolat')}
                aria-current={active === 'kapcsolat' ? 'page' : undefined}
              >
                Kapcsolat
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}

export function GalleryHeader({ active = 'galeria' }: { active?: ActivePage | null } = {}) {
  return <SiteHeader active={active} />
}

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer" aria-label="Lábléc">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link className="footer-logo" href="/" aria-label="Tátrai Levente kezdőlap">
            Tátrai Levente<span>.</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">
            Short form videók, kisfilmek és fotók, amiktől erősebb lesz a márkád.
          </p>
        </div>

        <nav className="footer-links" aria-label="Gyors linkek">
          <h3>Gyors linkek</h3>
          <ul>
            <li>
              <Link href="/">Főoldal</Link>
            </li>
            <li>
              <Link href="/galeria">Galéria</Link>
            </li>
            <li>
              <Link href="/#next">Rólam</Link>
            </li>
            <li>
              <Link href="/kapcsolat">Kapcsolat</Link>
            </li>
          </ul>
        </nav>

        <div className="footer-contact">
          <h3>Kapcsolat</h3>
          <a className="footer-email" href={`mailto:${siteConfig.email}`}>
            {siteConfig.email}
          </a>
          <div className="footer-cta">
            <Link className="btn btn-accent" href="/kapcsolat">
              Kapcsolatfelvétel
            </Link>
            <Link className="btn btn-ghost" href="/galeria">
              Munkák
            </Link>
          </div>
          <div className="footer-social" aria-label="Gyors műveletek">
            <a href={`mailto:${siteConfig.email}`} aria-label="E-mail írása" className="social-btn">
              <i className="fas fa-envelope" aria-hidden="true" />
            </a>
            <Link href="/galeria" aria-label="Galéria megnyitása" className="social-btn">
              <i className="fas fa-images" aria-hidden="true" />
            </Link>
            <a href="#top" aria-label="Vissza a tetejére" className="social-btn">
              <i className="fas fa-arrow-up" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {year} Tátrai Levente. Minden jog fenntartva.</p>
        <div className="footer-legal">
          <Link href="/adatkezelesi-tajekoztato">Adatkezelési tájékoztató</Link>
          <span className="sep" aria-hidden="true">
            •
          </span>
          <Link href="/impresszum">Impresszum</Link>
        </div>
      </div>
    </footer>
  )
}

export function GalleryFooter() {
  return <SiteFooter />
}
