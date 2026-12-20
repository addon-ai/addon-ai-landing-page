import { useMenuStore } from '@/features/landing/store/useMenuStore'
import { useCallback, useEffect } from 'react'
import { useSmoothScroll } from '@/common/hooks/useSmoothScroll'
import { Button } from '@/common/atoms/Button'
import shared from '@/styles/shared.module.css'
import styles from './MobileMenu.module.css'

interface MobileMenuProps {
  showCasosSection: boolean
  onNavClick?: () => void
}

const NAV_LINKS = [
  { href: '#desafios', label: 'Desafíos' },
  { href: '#pilares', label: 'Pilares' },
  { href: '#servicios', label: 'Servicios' },
  { href: '#sectores', label: 'Sectores' },
  { href: '#planes', label: 'Planes' },
  { href: '#casos', label: 'Casos' },
  { href: '#modelo', label: 'Modelo' },
] as const

export function MobileMenu({ showCasosSection, onNavClick }: MobileMenuProps) {
  const { isOpen, close } = useMenuStore()
  const { scrollToSection } = useSmoothScroll()

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    close()
    onNavClick?.()
    scrollToSection(href)
  }

  const visibleNavLinks = showCasosSection
    ? NAV_LINKS
    : NAV_LINKS.filter((link) => link.href !== '#casos')

  const handleClose = useCallback(() => {
    close()
    onNavClick?.()
  }, [close, onNavClick])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, handleClose])

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ''}`}
        onClick={handleClose}
      />

      <div
        className={`${shared.liquidGlassStrong} ${styles.menuContent} ${isOpen ? styles.menuOpen : ''}`}
        id="mobileMenu"
        data-glass="liquid-strong"
        data-lenis-prevent
      >
        <button
          className={styles.closeBtn}
          onClick={handleClose}
          aria-label="Cerrar menú"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {visibleNavLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={(e) => handleNavClick(e, link.href)}
            className={styles.menuLink}
          >
            {link.label}
          </a>
        ))}

        <div className={styles.menuDivider}>
          <Button
            href="#contacto"
            variant="primary"
            onClick={handleClose}
            style={{ display: 'flex', textAlign: 'center', textDecoration: 'none', width: '100%' }}
          >
            Solicita tu diagnóstico gratuito
          </Button>
        </div>
      </div>
    </>
  )
}
