import { useEffect, useState } from 'react'
import type { CyclePhase, CycleState } from '../lib/menstrual'
import { Ico } from './Icons'

const PHASE_META: Record<
  CyclePhase,
  { label: string; color: string; icon: string; hint: string }
> = {
  menstruation: { label: 'Imihango', color: '#EF4444', icon: 'droplet', hint: 'Iminsi 1–5' },
  follicular:   { label: 'Gukura',   color: '#10B981', icon: 'leaf',    hint: 'Nyuma y’imihango' },
  ovulation:    { label: 'Gusama',   color: '#F59E0B', icon: 'sparkles',hint: 'Hagati y’ukwezi' },
  luteal:       { label: 'Kwitegura',color: '#3B82F6', icon: 'moon',    hint: 'Mbere y’imihango' },
}

export default function CycleCircle({ state }: { state: CycleState }) {
  const [progress, setProgress] = useState(0)
  const [selectedPhase, setSelectedPhase] = useState<CyclePhase | null>(null)
  const [reduced, setReduced] = useState(false)

  const size = 300
  const strokeWidth = 26
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const center = size / 2

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    }
  }, [])

  useEffect(() => {
    if (!state.currentDay || !state.cycleLength) {
      setProgress(0)
      return
    }
    const target = Math.min(state.currentDay / state.cycleLength, 1)
    if (reduced) {
      setProgress(target)
    } else {
      const t = setTimeout(() => setProgress(target), 60)
      return () => clearTimeout(t)
    }
  }, [state.currentDay, state.cycleLength, reduced])

  // Empty state
  if (!state.hasData || state.currentDay === null) {
    return (
      <div style={{ textAlign: 'center', padding: '8px 0' }}>
        <div
          style={{
            width: size, height: size, maxWidth: '100%',
            margin: '0 auto 16px', borderRadius: '50%',
            border: '2.5px dashed var(--border-strong)',
            display: 'grid', placeItems: 'center',
            background: 'var(--surface-2)',
          }}
        >
          <div>
            <div
              style={{
                width: 68, height: 68, borderRadius: '50%',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                display: 'grid', placeItems: 'center',
                margin: '0 auto 12px',
                color: 'var(--text-muted)',
              }}
            >
              <Ico name="calendar" size={30} />
            </div>
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Nta mihango yanditswe
            </div>
          </div>
        </div>
        <p className="mu" style={{ fontSize: 13, maxWidth: 300, margin: '0 auto' }}>
          Andika umunsi wa mbere w’imihango yawe kugira ngo tubone kukubarira uruzinduko rwawe.
        </p>
      </div>
    )
  }

  const dayNum = state.currentDay
  const cycleLen = state.cycleLength
  const activePhase = selectedPhase || state.phase || 'follicular'
  const activeMeta = PHASE_META[activePhase]
  const currentColor = state.phaseColor || activeMeta.color

  const periodEnd = Math.min(state.periodLength, cycleLen)
  const ovCenter = Math.max(periodEnd + 2, cycleLen - 14)
  const ovStart = Math.max(periodEnd + 1, ovCenter - 1)
  const ovEnd = Math.min(cycleLen - 1, ovCenter + 1)

  const phases = [
    { phase: 'menstruation' as CyclePhase, start: 0, end: periodEnd, color: '#EF4444', opacity: 0.22 },
    { phase: 'follicular' as CyclePhase, start: periodEnd, end: ovStart, color: '#10B981', opacity: 0.16 },
    { phase: 'ovulation' as CyclePhase, start: ovStart, end: ovEnd, color: '#F59E0B', opacity: 0.35 },
    { phase: 'luteal' as CyclePhase, start: ovEnd, end: cycleLen, color: '#3B82F6', opacity: 0.18 },
  ]

  const angleForDay = (d: number) => -90 + (d / cycleLen) * 360

  const pointForAngle = (angleDeg: number, r: number) => ({
    x: center + r * Math.cos((angleDeg * Math.PI) / 180),
    y: center + r * Math.sin((angleDeg * Math.PI) / 180),
  })

  const arcPath = (startDeg: number, endDeg: number, r: number) => {
    if (endDeg <= startDeg) return ''
    const start = pointForAngle(startDeg, r)
    const end = pointForAngle(endDeg, r)
    const largeArc = endDeg - startDeg > 180 ? 1 : 0
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`
  }

  const markerPoint = pointForAngle(angleForDay(Math.min(dayNum, cycleLen)), radius)
  const ovMarkerPoint = pointForAngle(angleForDay(ovCenter), radius)

  return (
    <div>
      <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
        <div
          style={{
            position: 'absolute', inset: 24, borderRadius: '50%',
            background: `radial-gradient(circle, ${currentColor}22 0%, transparent 70%)`,
            pointerEvents: 'none',
          }}
        />

        <svg
          width={size} height={size} viewBox={`0 0 ${size} ${size}`}
          style={{ display: 'block', position: 'relative' }}
          aria-label={`Umunsi ${dayNum} muri ${cycleLen}, ${state.phaseLabel}`}
        >
          <defs>
            <linearGradient id="cycleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="50%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
            <filter id="markerGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Track */}
          <circle cx={center} cy={center} r={radius} fill="none" stroke="var(--surface-2)" strokeWidth={strokeWidth} />

          {/* Phase segments */}
          {phases.map(p => {
            if (p.end <= p.start) return null
            const startA = angleForDay(p.start)
            const endA = angleForDay(p.end)
            const isSelected = selectedPhase === p.phase
            return (
              <path
                key={p.phase}
                d={arcPath(startA, endA, radius)}
                fill="none" stroke={p.color} strokeWidth={strokeWidth}
                strokeOpacity={isSelected ? 0.55 : p.opacity}
                strokeLinecap="butt"
                style={{ cursor: 'pointer', transition: 'stroke-opacity 0.2s' }}
                onClick={() => setSelectedPhase(selectedPhase === p.phase ? null : p.phase)}
              />
            )
          })}

          {/* Active gradient arc */}
          <circle
            cx={center} cy={center} r={radius} fill="none"
            stroke="url(#cycleGrad)" strokeWidth={strokeWidth - 10}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            strokeLinecap="round"
            transform={`rotate(-90 ${center} ${center})`}
            style={{
              transition: reduced ? 'none' : 'stroke-dashoffset 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
              filter: `drop-shadow(0 0 8px ${currentColor}80)`,
            }}
          />

          {/* Ovulation dot */}
          {state.ovulationDate && (
            <circle cx={ovMarkerPoint.x} cy={ovMarkerPoint.y} r={5} fill="#F59E0B" stroke="var(--surface)" strokeWidth={2} opacity={0.9} />
          )}

          {/* Current day marker */}
          <circle
            cx={markerPoint.x} cy={markerPoint.y} r={11}
            fill="var(--surface)" stroke={currentColor} strokeWidth={4}
            filter="url(#markerGlow)"
          >
            {state.isOvulationWindow && !reduced && (
              <animate attributeName="stroke-width" values="4;8;4" dur="2s" repeatCount="indefinite" />
            )}
          </circle>
        </svg>

        {/* Center content */}
        <div
          style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 2 }}>
            Umunsi
          </div>
          <div
            style={{
              fontSize: 76, fontWeight: 800, lineHeight: 0.92, letterSpacing: '-0.05em',
              background: 'var(--brand-gradient)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {dayNum}
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginTop: 6 }}>
            muri {cycleLen} iminsi
          </div>
          <div
            style={{
              marginTop: 10, fontSize: 11, fontWeight: 800,
              padding: '5px 12px', borderRadius: 999,
              background: `${activeMeta.color}20`, color: activeMeta.color,
              display: 'inline-flex', alignItems: 'center', gap: 5,
            }}
          >
            <Ico name={activeMeta.icon} size={12} />
            {activeMeta.label}
          </div>
        </div>
      </div>

      {/* Phase pills */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 20 }}>
        {(Object.keys(PHASE_META) as CyclePhase[]).map(p => {
          const meta = PHASE_META[p]
          const isActive = activePhase === p
          return (
            <button
              key={p}
              type="button"
              onClick={() => setSelectedPhase(selectedPhase === p ? null : p)}
              style={{
                padding: '10px 4px', borderRadius: 14,
                border: isActive ? `1.5px solid ${meta.color}` : '1px solid var(--border)',
                background: isActive ? `${meta.color}18` : 'var(--surface)',
                cursor: 'pointer', display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: 4, transition: 'all 0.2s',
              }}
            >
              <span style={{ color: meta.color, display: 'flex' }}>
                <Ico name={meta.icon} size={16} />
              </span>
              <span style={{ fontSize: 10.5, fontWeight: 800, color: isActive ? meta.color : 'var(--text-dark)' }}>
                {meta.label}
              </span>
              <span style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 600 }}>
                {meta.hint}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}