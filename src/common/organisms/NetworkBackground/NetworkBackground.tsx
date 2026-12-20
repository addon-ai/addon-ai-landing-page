import { useEffect, useRef } from 'react'
import { useThemeStore } from '@/features/landing/store/useThemeStore'
import { createNetwork } from './network'
import styles from './NetworkBackground.module.css'

/** Page backdrop shared with the DAL product landing. */
export function NetworkBackground() {
  const ref = useRef<HTMLCanvasElement>(null)
  // With reduced motion the canvas is static, so it must redraw on theme change.
  const mode = useThemeStore((s) => s.mode)

  useEffect(() => {
    const network = ref.current && createNetwork(ref.current)
    if (!network) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouse = { x: -999, y: -999 }
    let frame = 0
    const loop = (time: number): void => {
      network.draw(time, still, mouse)
      frame = requestAnimationFrame(loop)
    }
    const resize = (): void => {
      network.resize()
      if (still) network.draw(0, still, mouse)
    }
    const move = (event: PointerEvent): void => {
      mouse.x = event.clientX
      mouse.y = event.clientY
    }
    const leave = (): void => {
      mouse.x = mouse.y = -999
    }
    resize()
    window.addEventListener('resize', resize)
    if (!still) {
      frame = requestAnimationFrame(loop)
      window.addEventListener('pointermove', move, { passive: true })
      document.addEventListener('pointerleave', leave)
    }
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
    }
  }, [mode])

  return <canvas ref={ref} className={styles.canvas} aria-hidden="true" />
}
