import { useState } from 'react'
import { Lightbulb, PenTool, Code2, TestTube2, ShieldCheck, Rocket, Activity, Sparkles } from 'lucide-react'

/**
 * 360° rotating SDLC diagram.
 * The outer ring rotates continuously; icon nodes counter-rotate so they stay upright.
 * Hovering pauses the rotation and highlights the phase.
 */

type Phase = {
  key: string
  label: string
  desc: string
  color: string
  Icon: typeof Lightbulb
}

const phases: Phase[] = [
  { key: 'plan',     label: 'Plan',     desc: 'Requirements & agent-generated planning',    color: '#6366f1', Icon: Lightbulb },
  { key: 'design',   label: 'Design',   desc: 'Architecture blueprints & UX design',        color: '#818cf8', Icon: PenTool },
  { key: 'build',    label: 'Build',    desc: 'AI-assisted coding & IaC generation',        color: '#22d3ee', Icon: Code2 },
  { key: 'test',     label: 'Test',     desc: 'Automated unit, integration & E2E testing',  color: '#34d399', Icon: TestTube2 },
  { key: 'secure',   label: 'Secure',   desc: 'SAST, DAST, compliance & policy checks',     color: '#f59e0b', Icon: ShieldCheck },
  { key: 'deploy',   label: 'Deploy',   desc: 'Zero-touch progressive delivery',            color: '#f97316', Icon: Rocket },
  { key: 'monitor',  label: 'Monitor',  desc: 'Real-time observability & anomaly detection', color: '#f43f5e', Icon: Activity },
  { key: 'optimize', label: 'Optimize', desc: 'Continuous learning & self-improvement',     color: '#c084fc', Icon: Sparkles },
]

export default function SDLCDiagram() {
  const [hovered, setHovered] = useState<string | null>(null)
  const [paused, setPaused] = useState(false)

  const n = phases.length
  const active = hovered ? phases.find((p) => p.key === hovered) : null

  return (
    <div className="relative w-full max-w-[560px] mx-auto aspect-square"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => { setPaused(false); setHovered(null) }}>

      {/* Inject rotation keyframes locally */}
      <style>{`
        @keyframes sdlc-rotate { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        @keyframes sdlc-counter-rotate { from { transform: rotate(0deg) } to { transform: rotate(-360deg) } }
        @keyframes sdlc-pulse-ring { 0%,100%{transform:scale(1);opacity:0.5}50%{transform:scale(1.06);opacity:0.85} }
        @keyframes sdlc-dash { to { stroke-dashoffset: -60 } }
        .sdlc-rotate { animation: sdlc-rotate 40s linear infinite; transform-origin: 50% 50%; }
        .sdlc-counter { animation: sdlc-counter-rotate 40s linear infinite; transform-origin: 50% 50%; }
        .sdlc-paused { animation-play-state: paused !important; }
        .sdlc-pulse { animation: sdlc-pulse-ring 3.5s ease-in-out infinite; transform-origin: 50% 50%; }
        .sdlc-dash { stroke-dasharray: 6 8; animation: sdlc-dash 8s linear infinite; }
      `}</style>

      {/* Ambient glow */}
      <div className="absolute inset-8 rounded-full blur-3xl opacity-70 pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.18), transparent 70%)' }} />

      <svg viewBox="0 0 500 500" className="relative w-full h-full">
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#818cf8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#c084fc" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="innerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
          <radialGradient id="hubGrad" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#818cf8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.2" />
          </radialGradient>
          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="hubGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="14" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* Static tick marks (subtle) */}
        {Array.from({ length: 48 }).map((_, i) => {
          const a = (i / 48) * Math.PI * 2
          const r1 = 232, r2 = 240
          return (
            <line key={i}
              x1={250 + Math.cos(a) * r1} y1={250 + Math.sin(a) * r1}
              x2={250 + Math.cos(a) * r2} y2={250 + Math.sin(a) * r2}
              stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          )
        })}

        {/* Rotating outer ring */}
        <g className={`sdlc-rotate ${paused ? 'sdlc-paused' : ''}`}>
          {/* Outer decorative arc */}
          <circle cx="250" cy="250" r="212" fill="none" stroke="url(#ringGrad)" strokeWidth="1.5" opacity="0.4"/>
          <circle cx="250" cy="250" r="212" fill="none" stroke="url(#ringGrad)" strokeWidth="2" opacity="0.6"
            className="sdlc-dash" />
          {/* Orbiting phase nodes */}
          {phases.map((p, i) => {
            const a = (i / n) * Math.PI * 2 - Math.PI / 2 // start at top
            const cx = 250 + Math.cos(a) * 212
            const cy = 250 + Math.sin(a) * 212
            const isActive = hovered === p.key
            return (
              <g key={p.key}
                onMouseEnter={() => setHovered(p.key)}
                onMouseLeave={() => setHovered(null)}
                style={{ cursor: 'pointer' }}>
                {/* Connector line to hub */}
                <line x1="250" y1="250" x2={cx} y2={cy}
                  stroke={isActive ? p.color : 'rgba(255,255,255,0.04)'}
                  strokeWidth={isActive ? 1.5 : 1}
                  strokeDasharray={isActive ? undefined : '3 6'}
                  style={{ transition: 'all 0.3s' }} />
                {/* Node halo */}
                <circle cx={cx} cy={cy} r={isActive ? 44 : 38}
                  fill={`${p.color}${isActive ? '25' : '12'}`}
                  stroke={`${p.color}${isActive ? '80' : '50'}`}
                  strokeWidth="1.5"
                  filter="url(#softGlow)"
                  style={{ transition: 'all 0.3s' }} />
                {/* Node inner */}
                <circle cx={cx} cy={cy} r="30"
                  fill="var(--bg)" stroke={p.color} strokeWidth="1.5"
                  opacity="0.95" />
                {/* Counter-rotating group so icon+text stay upright */}
                <g className={`sdlc-counter ${paused ? 'sdlc-paused' : ''}`}
                  style={{ transformOrigin: `${cx}px ${cy}px` }}>
                  <foreignObject x={cx - 16} y={cy - 22} width="32" height="32"
                    style={{ overflow: 'visible', pointerEvents: 'none' }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: 32, height: 32, color: p.color
                    }}>
                      <p.Icon size={17} strokeWidth={2} />
                    </div>
                  </foreignObject>
                  <text x={cx} y={cy + 15} textAnchor="middle" fontSize="10"
                    fontWeight="700" fill={p.color}
                    style={{ letterSpacing: '0.05em' }}>
                    {p.label.toUpperCase()}
                  </text>
                </g>
              </g>
            )
          })}
        </g>

        {/* Static hub */}
        <g>
          {/* Pulsing outer ring */}
          <circle cx="250" cy="250" r="80" fill="none" stroke="url(#innerGrad)" strokeWidth="1" opacity="0.4"
            className="sdlc-pulse" style={{ transformOrigin: '250px 250px' }} />
          <circle cx="250" cy="250" r="72" fill="url(#hubGrad)" opacity="0.35" filter="url(#hubGlow)" />
          <circle cx="250" cy="250" r="58" fill="var(--bg)" stroke="url(#innerGrad)" strokeWidth="1.5" />
          <circle cx="250" cy="250" r="58" fill="url(#hubGrad)" opacity="0.2" />

          {/* Center content */}
          <foreignObject x="192" y="215" width="116" height="70" style={{ overflow: 'visible', pointerEvents: 'none' }}>
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              width: 116, gap: 4, textAlign: 'center'
            }}>
              <div style={{
                fontSize: 10, fontWeight: 700, letterSpacing: '0.18em',
                color: '#a5b4fc', textTransform: 'uppercase'
              }}>Agentic</div>
              <div style={{
                fontSize: 15, fontWeight: 800,
                background: 'linear-gradient(135deg,#a5b4fc,#22d3ee)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                lineHeight: 1.1,
              }}>SDLC Loop</div>
              <div style={{ fontSize: 9, color: '#64748b' }}>360° AI-driven</div>
            </div>
          </foreignObject>
        </g>
      </svg>

      {/* Hover info card */}
      <div className="absolute left-1/2 -translate-x-1/2 -bottom-4 px-5 py-3 rounded-2xl min-w-[280px] max-w-[320px] text-center transition-all duration-300"
        style={{
          background: 'rgba(8,8,20,0.95)',
          border: `1px solid ${active ? active.color + '50' : 'rgba(255,255,255,0.08)'}`,
          backdropFilter: 'blur(12px)',
          boxShadow: active ? `0 8px 32px ${active.color}25` : '0 8px 32px rgba(0,0,0,0.3)',
          opacity: active ? 1 : 0.85,
          transform: active ? 'translate(-50%,0) scale(1.02)' : 'translate(-50%,0) scale(1)',
        }}>
        {active ? (
          <>
            <p className="text-[11px] uppercase tracking-widest font-bold mb-1" style={{ color: active.color }}>{active.label}</p>
            <p className="text-xs text-slate-400 leading-relaxed">{active.desc}</p>
          </>
        ) : (
          <p className="text-xs text-slate-500 leading-relaxed">
            Hover a phase — the loop pauses so you can explore. 8 phases, one continuous AI-driven cycle.
          </p>
        )}
      </div>
    </div>
  )
}
