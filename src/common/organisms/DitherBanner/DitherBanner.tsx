import { useEffect, useRef } from 'react'
import { createDither } from './ditherRenderer'
import styles from './DitherBanner.module.css'

const PIXEL = 3

/** Animated dithered nebula behind the hero, as on the DAL product landing. */
export function DitherBanner() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const draw = canvas && createDither(canvas, PIXEL)
    if (!canvas || !draw) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouse: [number, number] = [-9999, -9999]
    let last = 0
    let request = 0
    const move = (event: PointerEvent): void => {
      const box = canvas.getBoundingClientRect()
      mouse[0] = (event.clientX - box.left) / PIXEL
      mouse[1] = (box.bottom - event.clientY) / PIXEL
    }
    const loop = (ms: number): void => {
      if (ms - last > 33 && canvas.getBoundingClientRect().bottom > 0) {
        last = ms
        const dark = document.documentElement.dataset.theme === 'dark'
        draw({ time: (still ? 4000 : ms) / 1000, mouse, dark })
      }
      request = requestAnimationFrame(loop)
    }
    request = requestAnimationFrame(loop)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      cancelAnimationFrame(request)
      window.removeEventListener('pointermove', move)
    }
  }, [])

  return <canvas ref={ref} className={styles.dither} aria-hidden="true" />
}
