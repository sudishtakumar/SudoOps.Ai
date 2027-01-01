import { Link } from 'react-router-dom'

/**
 * SudoOps AI logo — infinity loop with a spark / AI node in the center.
 * Renders at any size; the wordmark next to it is optional.
 */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <radialGradient id="logoCore" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <filter id="logoGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.4" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* Rounded gradient square background */}
      <rect x="0" y="0" width="40" height="40" rx="10" fill="url(#logoGrad)"/>
      <rect x="0" y="0" width="40" height="40" rx="10" fill="url(#logoCore)"/>

      {/* Infinity loop — one continuous stroke */}
      <path
        d="M 11 20 C 11 15.5, 14.5 12, 20 12 C 25.5 12, 29 15.5, 29 20 C 29 24.5, 25.5 28, 20 28 C 14.5 28, 11 24.5, 11 20 Z M 20 20 C 22 17, 25 15, 28 17"
        fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
        opacity="0.98" filter="url(#logoGlow)"
      />

      {/* AI spark dot at center */}
      <circle cx="20" cy="20" r="2.4" fill="white" filter="url(#logoGlow)"/>
      <circle cx="20" cy="20" r="1" fill="#0891b2"/>
    </svg>
  )
}

export default function Logo({ size = 30, showWordmark = true }: { size?: number; showWordmark?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 flex-shrink-0">
      <LogoMark size={size}/>
      {showWordmark && (
        <span className="font-bold tracking-tight gradient-text" style={{ fontSize: size * 0.5 + 2 }}>
          SudoOps AI
        </span>
      )}
    </Link>
  )
}
