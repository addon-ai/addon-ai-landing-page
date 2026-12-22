import shared from '@/styles/shared.module.css'
import styles from './DalInviteModal.module.css'
import { Button } from '@/common/atoms/Button/Button'
import { useCallback, useEffect, useRef, useState } from 'react'
import { DAL_URL } from '@/infrastructure/config/dal'

type Kind = 'trigger' | 'agent' | 'human' | 'output'

interface GraphNode {
  kind: Kind
  cx: number
  cy: number
  label: string[]
}

const NODE = 64
const NODES: GraphNode[] = [
  { kind: 'trigger', cx: 54, cy: 150, label: ['Cada mañana'] },
  { kind: 'agent', cx: 196, cy: 150, label: ['Lee negocios', 'del CRM'] },
  { kind: 'agent', cx: 350, cy: 80, label: ['Tarea a', '60 días'] },
  { kind: 'agent', cx: 350, cy: 220, label: ['Borrador a', '30 días'] },
  { kind: 'human', cx: 504, cy: 150, label: ['Aprobación', 'humana'] },
  { kind: 'output', cx: 626, cy: 150, label: ['Alerta', 'enviada'] },
]
const LINKS: [number, number][] = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5]]

const ICON: Record<Kind, string> = {
  trigger: 'M9 2 4 11h5l-2 7 7-10H9Z',
  agent: 'M10 3l6 3.5v7L10 17l-6-3.5v-7ZM10 8.5v3',
  human: 'M10 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4 17c.6-3.4 3-5 6-5s5.4 1.6 6 5',
  output: 'M4 10.5 8 14.5 16 5.5',
}
// The trigger keeps the rounded-left silhouette that marks where a flow starts (64px source box).
const TRIGGER = 'M32 0H52a12 12 0 0 1 12 12v40a12 12 0 0 1-12 12H32a32 32 0 0 1 0-64Z'

function linkPath(from: GraphNode, to: GraphNode) {
  const x1 = from.cx + NODE / 2 + 6
  const x2 = to.cx - NODE / 2 - 6
  const mid = (x1 + x2) / 2
  return `M${x1} ${from.cy}C${mid} ${from.cy} ${mid} ${to.cy} ${x2} ${to.cy}`
}

function FlowGraph() {
  return (
    <svg viewBox="0 0 680 320" role="img" aria-label="Grafo de un agente de DAL: se activa cada mañana, lee los negocios del CRM, crea tareas y borradores, pide aprobación humana y envía una alerta." className={styles.graphSvg}>
      <defs>
        <marker id="dalInviteArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M0 0 10 5 0 10z" className={styles.arrow} />
        </marker>
      </defs>
      {LINKS.map(([a, b]) => (
        <g key={`${a}-${b}`}>
          <path d={linkPath(NODES[a]!, NODES[b]!)} className={styles.edge} markerEnd="url(#dalInviteArrow)" />
          <path d={linkPath(NODES[a]!, NODES[b]!)} className={styles.flow} />
        </g>
      ))}
      {NODES.map((n, i) => (
        <g key={i} className={`${styles.node} ${styles[n.kind]}`} transform={`translate(${n.cx - NODE / 2} ${n.cy - NODE / 2})`}>
          {n.kind === 'trigger' ? (
            <path className={styles.card} d={TRIGGER} transform={`scale(${NODE / 64})`} />
          ) : (
            <rect className={styles.card} width={NODE} height={NODE} rx="14" />
          )}
          {i > 0 && <circle className={styles.port} cx="0" cy={NODE / 2} r="6" />}
          {i < NODES.length - 1 && <circle className={styles.port} cx={NODE} cy={NODE / 2} r="6" />}
          <path className={styles.icon} transform="translate(16 16) scale(1.6)" d={ICON[n.kind]} />
          {n.label.map((line, l) => (
            <text key={line} x={NODE / 2} y={NODE + 24 + l * 17} className={styles.nodeLabel}>{line}</text>
          ))}
        </g>
      ))}
    </svg>
  )
}

const LOG = [
  { time: '08:00', text: 'Negocio con renovación a 60 días: tarea creada en el CRM' },
  { time: '08:01', text: 'Borrador de correo preparado para el contrato a 30 días' },
  { time: '08:03', text: 'Aprobado por el responsable · alerta enviada por Slack' },
]

const POINTS = [
  { title: 'Se activan solos', desc: 'Un negocio que cambia en tu CRM o un documento nuevo ponen al agente a trabajar.' },
  { title: 'Cada decisión queda registrada', desc: 'Trazabilidad completa y aprobación humana en los pasos que importan.' },
  { title: 'Conectado a tus herramientas', desc: 'CRM, correo, Slack, documentos y bases de datos, sin migrar nada.' },
]

const OPEN_DELAY_MS = 5000
const DISMISSED_KEY = 'dalInviteDismissed'

export function DalInviteModal() {
  const [open, setOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (sessionStorage.getItem(DISMISSED_KEY)) return
    const timer = window.setTimeout(() => {
      returnFocus.current = document.activeElement as HTMLElement | null
      setOpen(true)
    }, OPEN_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  const close = useCallback(() => {
    sessionStorage.setItem(DISMISSED_KEY, '1')
    setOpen(false)
    returnFocus.current?.focus?.()
  }, [])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])

  if (!open) return null

  return (
    <div className={styles.overlay} onClick={(e) => { if (e.target === e.currentTarget) close() }}>
      <div className={styles.panel} role="dialog" aria-modal="true" aria-labelledby="dalInviteTitle">
        <div className={styles.glow} aria-hidden="true" />
        <button ref={closeRef} type="button" className={styles.close} onClick={close} aria-label="Cerrar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
        </button>
        <div className={styles.copy}>
          <div className={`${shared.badge} ${shared.badgeGlassGradient}`}>
            <span style={{ color: '#ffffff' }}>Plataforma DAL</span>
          </div>
          <h2 id="dalInviteTitle" className={styles.title}>
            Pon agentes de IA a cargo de <span className={shared.gradientText}>tus procesos</span>
          </h2>
          <p className={styles.lede}>
            Prueba DAL, nuestra plataforma de agentes para empresas, y comprueba en tu propio proceso lo que automatiza.
          </p>
          <div className={styles.trial}>
            <strong className={styles.trialDays}>7 días gratis</strong>
            <span className={styles.trialDetail}>200 ejecuciones · sin tarjeta de crédito</span>
          </div>
          <ul className={styles.points}>
            {POINTS.map((p) => (
              <li key={p.title} className={styles.point}>
                <svg className={styles.check} width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="8.5" /><path d="M6 10.5 8.8 13.3 14 7.5" /></svg>
                <span><strong>{p.title}.</strong> {p.desc}</span>
              </li>
            ))}
          </ul>
          <div className={styles.actions}>
            <Button href={DAL_URL} variant="primary" size="lg" target="_blank" rel="noopener noreferrer" onClick={close}>
              Probar DAL 7 días gratis
            </Button>
          </div>
        </div>
        <div className={styles.visual}>
          <div className={styles.canvas}>
            <div className={styles.canvasBar}>
              <span className={styles.live}><i className={styles.dot} />Agente en ejecución</span>
              <span className={styles.canvasName}>Renovación de contrato</span>
            </div>
            <FlowGraph />
            <ol className={styles.log} aria-label="Registro de la ejecución">
              {LOG.map((row) => (
                <li key={row.time} className={styles.logRow}>
                  <time className={styles.logTime}>{row.time}</time>
                  <span>{row.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
