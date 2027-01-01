import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Lightbulb, Code2, Wrench, TestTube2, Rocket, Cloud, Activity, LineChart, ArrowRight,
} from 'lucide-react'

/**
 * DevOps infinity loop — matches the classic reference:
 * dark-navy Dev ring + bright-green Ops ring with interlocking chevron "release" ribbons.
 * Every phase is hoverable/clickable (drives the detail card + navigation).
 */

type Phase = {
  key: string; label: string; side: 'dev' | 'ops'; angle: number
  Icon: typeof Lightbulb; desc: string; metric: string; route: string
}

const phases: Phase[] = [
  { key: 'plan',    label: 'plan',    side: 'dev', angle: 45,  Icon: Lightbulb, desc: 'Agent-generated planning & sprint scaffolding',   metric: '148 tasks planned this week',   route: '/platform' },
  { key: 'code',    label: 'code',    side: 'dev', angle: 90,  Icon: Code2,     desc: 'AI-assisted coding with in-line review',          metric: '2,340 PRs auto-reviewed',       route: '/agents' },
  { key: 'build',   label: 'build',   side: 'dev', angle: 135, Icon: Wrench,    desc: 'Reproducible builds with incremental caching',    metric: 'Avg build time: 47s',           route: '/pipelines' },
  { key: 'test',    label: 'test',    side: 'dev', angle: 270, Icon: TestTube2, desc: 'Unit, integration & E2E tests, ML-prioritised',   metric: '99.2% test coverage',           route: '/pipelines' },
  { key: 'release', label: 'release', side: 'ops', angle: 180, Icon: Rocket,    desc: 'Progressive delivery with auto-rollback',         metric: '38 releases this week',         route: '/pipelines' },
  { key: 'deploy',  label: 'deploy',  side: 'ops', angle: 45,  Icon: Cloud,     desc: 'Zero-touch multi-region deployments',             metric: 'p95 deploy: 3m 12s',            route: '/platform' },
  { key: 'operate', label: 'Operate', side: 'ops', angle: 0,   Icon: Activity,  desc: 'Runtime operations handled autonomously',         metric: '12 agents active',              route: '/agents' },
  { key: 'monitor', label: 'monitor', side: 'ops', angle: 270, Icon: LineChart, desc: 'Real-time observability & anomaly detection',     metric: '99.98% uptime',                 route: '/monitoring' },
]

// Exact palette from the reference
const NAVY = '#0e2434'
const GREEN = '#5cd867'
const GREEN_DARK = '#42c34e'
const NAVY_TEXT = '#0e2434'
const GREEN_TEXT = '#5cd867'
const WHITE = '#ffffff'

// Layout
const CX_L = 260, CX_R = 540, CY = 240
const R_OUT = 200, R_IN = 100
const R_MID = (R_OUT + R_IN) / 2

export default function InfinityLoop() {
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const navigate = useNavigate()

  const active = hovered ?? selected
  const activePhase = active ? phases.find(p => p.key === active) : null
  const phaseColor = (side: 'dev' | 'ops') => side === 'dev' ? GREEN : NAVY

  const posFor = (p: Phase) => {
    const cx = p.side === 'dev' ? CX_L : CX_R
    const rad = (p.angle * Math.PI) / 180
    return { x: cx + Math.cos(rad) * R_MID, y: CY - Math.sin(rad) * R_MID }
  }

  return (
    <div className="relative w-full max-w-2xl mx-auto select-none">
      <style>{`
        @keyframes loopPulse { 0%,100%{r:22;opacity:.5} 50%{r:28;opacity:.9} }
        /* Continuous 180° flip on the loop SVG only.
           Holds each face 4s, flips over 1.4s.  Full cycle 10s. */
        @keyframes loopFlip180 {
          0%,   40% { transform: perspective(1400px) rotateY(0deg);   }
          54%,  94% { transform: perspective(1400px) rotateY(180deg); }
          100%      { transform: perspective(1400px) rotateY(360deg); }
        }
        .phase-hit { cursor: pointer; transition: all .2s ease; }
        .phase-hit:hover { filter: brightness(1.15); }
        .active-halo { animation: loopPulse 1.6s ease-in-out infinite; }
        .loop-svg-flip {
          animation: loopFlip180 10s ease-in-out infinite;
          transform-origin: center center;
        }
        .loop-svg-flip:hover { animation-play-state: paused; }
      `}</style>

      <div className="loop-svg-flip">
      <svg viewBox="0 0 800 490" xmlns="http://www.w3.org/2000/svg" className="w-full drop-shadow-lg">
        <defs>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="strongGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="10" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>

          {/* Text guide arcs */}
          <path id="devTopArc"
            d={`M ${CX_L - R_OUT + 20} ${CY - 20}
                A ${R_OUT - 15} ${R_OUT - 15} 0 0 1
                  ${CX_L + R_OUT - 20} ${CY - 20}`} />
          <path id="opsTopArc"
            d={`M ${CX_R - R_OUT + 20} ${CY - 20}
                A ${R_OUT - 15} ${R_OUT - 15} 0 0 1
                  ${CX_R + R_OUT - 20} ${CY - 20}`} />

          {/* Clip regions to make ribbons appear to weave through the rings */}
          <clipPath id="clipRingArea">
            <rect x={CX_L - 40} y="0" width={(CX_R - CX_L) + 80} height="490" />
          </clipPath>
        </defs>

        {/* ═════════ RINGS — solid navy Dev + solid green Ops ═════════ */}
        <g filter="url(#softShadow)">
          {/* Dev ring — thick stroke arc */}
          <circle cx={CX_L} cy={CY} r={R_MID}
            fill="none" stroke={NAVY} strokeWidth={R_OUT - R_IN}/>
        </g>
        {/* White inner + outer hairlines like the reference */}
        <circle cx={CX_L} cy={CY} r={R_IN + 3} fill="none" stroke={WHITE} strokeWidth="3"/>
        <circle cx={CX_L} cy={CY} r={R_OUT - 3} fill="none" stroke={WHITE} strokeWidth="3"/>

        <g filter="url(#softShadow)">
          <circle cx={CX_R} cy={CY} r={R_MID}
            fill="none" stroke={GREEN} strokeWidth={R_OUT - R_IN}/>
        </g>
        <circle cx={CX_R} cy={CY} r={R_IN + 3} fill="none" stroke={WHITE} strokeWidth="3"/>
        <circle cx={CX_R} cy={CY} r={R_OUT - 3} fill="none" stroke={WHITE} strokeWidth="3"/>

        {/* White inner holes (like reference: white centers) */}
        <circle cx={CX_L} cy={CY} r={R_IN + 1} fill="#ffffff"/>
        <circle cx={CX_R} cy={CY} r={R_IN + 1} fill="#ffffff"/>

        {/* ═════════ CROSSOVER — zigzag chevron ribbons ═════════
             GREEN ribbon (goes bottom-left → top-right through center):
             the left edge zigzags into the Dev ring, and the right edge
             becomes a chevron arrow-tail entering the Ops ring. */}
        {/* Green release ribbon (bottom-left to top-right) */}
        <g filter="url(#softShadow)">
          <path
            d={`
              M ${CX_L + R_OUT - 32} ${CY + 82}
              L ${CX_L + R_OUT - 8}  ${CY + 62}
              L ${CX_L + R_OUT - 28} ${CY + 42}
              L ${CX_L + R_OUT - 4}  ${CY + 22}
              L ${CX_R - R_OUT + 4}  ${CY - 68}
              L ${CX_R - R_OUT + 28} ${CY - 88}
              L ${CX_R - R_OUT + 8}  ${CY - 108}
              L ${CX_R - R_OUT + 32} ${CY - 128}
              L ${CX_L + R_OUT + 30} ${CY - 24}
              Z
            `}
            fill={GREEN}
          />
        </g>

        {/* Navy release-return ribbon (top-left to bottom-right) */}
        <g filter="url(#softShadow)">
          <path
            d={`
              M ${CX_L + R_OUT - 32} ${CY - 82}
              L ${CX_L + R_OUT - 8}  ${CY - 62}
              L ${CX_L + R_OUT - 28} ${CY - 42}
              L ${CX_L + R_OUT - 4}  ${CY - 22}
              L ${CX_R - R_OUT + 4}  ${CY + 68}
              L ${CX_R - R_OUT + 28} ${CY + 88}
              L ${CX_R - R_OUT + 8}  ${CY + 108}
              L ${CX_R - R_OUT + 32} ${CY + 128}
              L ${CX_L + R_OUT + 30} ${CY + 24}
              Z
            `}
            fill={NAVY}
          />
        </g>

        {/* Highlight strokes on the ribbons (white edges like the reference) */}
        <path
          d={`
            M ${CX_L + R_OUT - 32} ${CY + 82}
            L ${CX_L + R_OUT - 8}  ${CY + 62}
            L ${CX_L + R_OUT - 28} ${CY + 42}
            L ${CX_L + R_OUT - 4}  ${CY + 22}
            L ${CX_R - R_OUT + 4}  ${CY - 68}
            L ${CX_R - R_OUT + 28} ${CY - 88}
            L ${CX_R - R_OUT + 8}  ${CY - 108}
            L ${CX_R - R_OUT + 32} ${CY - 128}
          `}
          stroke={WHITE} strokeWidth="2" fill="none" strokeLinejoin="round"
        />
        <path
          d={`
            M ${CX_L + R_OUT - 32} ${CY - 82}
            L ${CX_L + R_OUT - 8}  ${CY - 62}
            L ${CX_L + R_OUT - 28} ${CY - 42}
            L ${CX_L + R_OUT - 4}  ${CY - 22}
            L ${CX_R - R_OUT + 4}  ${CY + 68}
            L ${CX_R - R_OUT + 28} ${CY + 88}
            L ${CX_R - R_OUT + 8}  ${CY + 108}
            L ${CX_R - R_OUT + 32} ${CY + 128}
          `}
          stroke={WHITE} strokeWidth="2" fill="none" strokeLinejoin="round"
        />

        {/* ═════════ "release" LABEL ═════════ */}
        <text x="400" y="245" textAnchor="middle"
          fontSize="22" fontWeight="800" letterSpacing="1"
          fill={GREEN_DARK}
          transform="rotate(-18 400 245)">
          release
        </text>

        {/* ═════════ CENTER Dev / Ops TITLES ═════════ */}
        <text x={CX_L} y={CY + 24} textAnchor="middle"
          fontSize="78" fontWeight="900" letterSpacing="-3" fill={GREEN}>
          Dev
        </text>
        <text x={CX_R} y={CY + 24} textAnchor="middle"
          fontSize="78" fontWeight="900" letterSpacing="-3" fill={NAVY}>
          Ops
        </text>

        {/* ═════════ CURVED LABELS ═════════ */}
        {/* Dev side (green text on navy) */}
        <text fill={GREEN_TEXT} fontSize="22" fontWeight="700" letterSpacing="1">
          <textPath href="#devTopArc" startOffset="13%">build</textPath>
        </text>
        <text fill={GREEN_TEXT} fontSize="22" fontWeight="700" letterSpacing="1">
          <textPath href="#devTopArc" startOffset="42%">code</textPath>
        </text>
        <text fill={GREEN_TEXT} fontSize="22" fontWeight="700" letterSpacing="1">
          <textPath href="#devTopArc" startOffset="75%">plan</textPath>
        </text>
        <text x={CX_L} y={CY + R_OUT - 25} textAnchor="middle"
          fill={GREEN_TEXT} fontSize="22" fontWeight="700" letterSpacing="1">test</text>

        {/* Ops side (navy text on green) */}
        <text fill={NAVY_TEXT} fontSize="22" fontWeight="700" letterSpacing="1">
          <textPath href="#opsTopArc" startOffset="28%">deploy</textPath>
        </text>
        <text fill={NAVY_TEXT} fontSize="22" fontWeight="700" letterSpacing="1">
          <textPath href="#opsTopArc" startOffset="70%">Operate</textPath>
        </text>
        <text x={CX_R} y={CY + R_OUT - 25} textAnchor="middle"
          fill={NAVY_TEXT} fontSize="22" fontWeight="700" letterSpacing="1">monitor</text>

        {/* ═════════ INTERACTIVE HIT AREAS ═════════ */}
        {phases.map((p) => {
          const { x, y } = posFor(p)
          const isActive = active === p.key
          const color = phaseColor(p.side)
          return (
            <g key={p.key} className="phase-hit"
              onMouseEnter={() => setHovered(p.key)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => { setSelected(p.key); navigate(p.route) }}>
              {isActive && (
                <circle cx={x} cy={y} r="24" fill={color} opacity="0.4"
                  className="active-halo" filter="url(#strongGlow)"/>
              )}
              <circle cx={x} cy={y} r="30" fill="transparent"/>
              <circle cx={x} cy={y} r={isActive ? 8 : 5}
                fill={isActive ? WHITE : color}
                stroke={color} strokeWidth={isActive ? 3 : 2}
                style={{ transition: 'all 0.2s ease' }}/>
            </g>
          )
        })}
      </svg>
      </div>

      {/* ═════════ DETAIL CARD ═════════ */}
      <div className="mt-4 mx-auto max-w-md rounded-2xl p-5 transition-all duration-300"
        style={{
          background: 'var(--surface)',
          border: `1px solid ${activePhase ? phaseColor(activePhase.side) + '55' : 'var(--border)'}`,
          boxShadow: activePhase ? `0 12px 40px ${phaseColor(activePhase.side)}22` : '0 2px 12px rgba(0,0,0,0.04)',
        }}>
        {activePhase ? (
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${phaseColor(activePhase.side)}20`, border: `1px solid ${phaseColor(activePhase.side)}66` }}>
              <activePhase.Icon size={19} style={{ color: activePhase.side === 'dev' ? GREEN_DARK : 'var(--text-primary)' }}/>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-widest mb-1"
                style={{ color: activePhase.side === 'dev' ? GREEN_DARK : 'var(--text-primary)' }}>
                {activePhase.side === 'dev' ? 'Dev' : 'Ops'} · {activePhase.label}
              </p>
              <p className="text-sm leading-relaxed mb-2" style={{ color: 'var(--text-primary)' }}>{activePhase.desc}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{activePhase.metric}</span>
                <button
                  onClick={() => navigate(activePhase.route)}
                  className="inline-flex items-center gap-1 text-xs font-semibold hover:opacity-80 transition-opacity"
                  style={{ color: activePhase.side === 'dev' ? GREEN_DARK : 'var(--text-primary)' }}>
                  Explore <ArrowRight size={11}/>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-center leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            ✦ Hover any phase to explore · Click to open the module
          </p>
        )}
      </div>

      {/* Phase pill legend */}
      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {phases.map((p) => (
          <button key={p.key}
            onMouseEnter={() => setHovered(p.key)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => { setSelected(p.key); navigate(p.route) }}
            className="text-[11px] font-semibold px-2.5 py-1 rounded-full transition-all"
            style={{
              background: active === p.key ? `${phaseColor(p.side)}22` : 'var(--surface)',
              color: active === p.key
                ? (p.side === 'dev' ? GREEN_DARK : 'var(--text-primary)')
                : 'var(--text-secondary)',
              border: `1px solid ${active === p.key ? phaseColor(p.side) + '55' : 'var(--border)'}`,
            }}>
            {p.label}
          </button>
        ))}
      </div>
    </div>
  )
}
