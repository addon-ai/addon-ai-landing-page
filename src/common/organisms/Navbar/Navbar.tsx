import { useThemeStore } from '@/features/landing/store/useThemeStore'
import { useMenuStore } from '@/features/landing/store/useMenuStore'
import { useSmoothScroll } from '@/common/hooks/useSmoothScroll'
import { Button } from '@/common/atoms/Button'
import shared from '@/styles/shared.module.css'
import { DAL_URL } from '@/infrastructure/config/dal'
import styles from './Navbar.module.css'

const NAV_LINKS = [
  { href: '#desafios', label: 'Desafíos' },
  { href: '#pilares', label: 'Pilares' },
  { href: '#servicios', label: 'Servicios' },
  { href: '#sectores', label: 'Sectores' },
  { href: '#planes', label: 'Planes' },
  { href: '#casos', label: 'Casos' },
  { href: '#modelo', label: 'Modelo' },
] as const

interface NavbarProps {
  showCasosSection: boolean
}

export function Navbar({ showCasosSection }: NavbarProps) {
  const { mode, toggle } = useThemeStore()
  const { isOpen, open } = useMenuStore()
  const { scrollToSection } = useSmoothScroll()

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    scrollToSection(href)
  }

  const visibleNavLinks = showCasosSection
    ? NAV_LINKS
    : NAV_LINKS.filter((link) => link.href !== '#casos')

  return (
    <nav className={styles.navGlass} data-nav="glass">
      <div className={`${shared.wrap} ${styles.navInner}`}>
        <div className={styles.navCenter}>
          {/* Desktop nav */}
          <div className={styles.desktopNav}>
            {visibleNavLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={styles.navLink}
                onClick={(e) => handleNavClick(e, link.href)}
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className={styles.navActions}>
            <Button href="#contacto" variant="primary" style={{ display: 'none' }} id="navCta">
              Solicita tu diagnóstico
            </Button>

            <button
              className={styles.themeBtn}
              onClick={toggle}
              aria-label="Cambiar tema"
            >
              {mode === 'dark' ? '\u2600' : '\u263E'}
            </button>

            {/* Mobile menu toggle */}
            <button
              id="menuToggle"
              className={styles.mobileToggle}
              onClick={open}
              aria-label="Abrir menú"
              aria-controls="mobileMenu"
              aria-expanded={isOpen}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <a
          href={DAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.tryDal}
          aria-label="Prueba DAL 7 días gratis (se abre en una pestaña nueva)"
        >
          <svg className={styles.tryDalIcon} width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
          </svg>
          <span>Prueba DAL</span>
          <span className={styles.tryDalChip}>7 días gratis</span>
        </a>
      </div>
    </nav>
  )
}
