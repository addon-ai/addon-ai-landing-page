const STEP = 60;
const REACH = 200;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  p: number;
}

export interface Network {
  resize: () => void;
  draw: (time: number, still: boolean, mouse: { x: number; y: number }) => void;
}

/** Animated backdrop: colour glows, dots near the cursor and drifting particles. */
export function createNetwork(canvas: HTMLCanvasElement): Network | null {
  const g = canvas.getContext('2d');
  if (!g) return null;
  let width = 0;
  let height = 0;
  let particles: Particle[] = [];
  let tone = '0,212,255';
  let soft = 1;

  const resize = (): void => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    particles = Array.from({ length: width < 768 ? 28 : 60 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: 1.4 + Math.random() * 1.4,
      p: Math.random() * 6.3,
    }));
  };
  const dot = (x: number, y: number, r: number, color: string): void => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, 6.3);
    g.fill();
  };
  const blob = (x: number, y: number, r: number, rgb: string, a: number): void => {
    const gradient = g.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, `rgba(${rgb},${a * soft})`);
    gradient.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gradient;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  };

  const draw: Network['draw'] = (time, still, mouse) => {
    const css = getComputedStyle(document.documentElement);
    tone = css.getPropertyValue('--net').trim() || tone;
    soft = Number(css.getPropertyValue('--blob')) || 1;
    const light = document.documentElement.dataset.theme !== 'dark';
    g.clearRect(0, 0, width, height);
    const k = time / 4000;
    blob(width * (0.74 + Math.cos(k) * 0.07), height * (0.3 + Math.sin(k * 0.7) * 0.08), 420, '34,197,94', 0.13);
    blob(width * (0.18 + Math.sin(k * 0.8) * 0.07), height * (0.55 + Math.cos(k) * 0.1), 380, '6,182,212', 0.11);
    blob(width * (0.6 + Math.cos(k * 0.6) * 0.1), height * (0.88 + Math.sin(k) * 0.05), 340, '168,85,247', 0.13);
    for (let x = STEP; x < width; x += STEP) {
      for (let y = STEP; y < height; y += STEP) {
        const n = Math.max(0, 1 - Math.hypot(mouse.x - x, mouse.y - y) / REACH);
        const lit = light && n > 0;
        const color = `rgba(${lit ? '8,145,178' : tone},${n * (lit ? 0.45 : 0.19)})`;
        dot(x, y, 1 + n * (lit ? 1.4 : 1), color);
      }
    }
    particles.forEach((p) => {
      if (!still) {
        p.x += p.vx;
        p.y += p.vy;
        p.p += 0.012;
      }
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;
      dot(p.x, p.y, p.r, `rgba(${tone},${0.3 + Math.sin(p.p) * 0.18})`);
    });
  };
  return { resize, draw };
}
