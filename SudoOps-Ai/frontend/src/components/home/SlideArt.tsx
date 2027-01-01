/* ═════════════════════════════════════════════
   SLIDE ART — hand-made SVG illustrations for the
   Home page story slider. Vector, so they stay
   sharp at any size and need no image files.
   Each has its own coloured backdrop, so they read
   the same in light and dark mode.
   ═════════════════════════════════════════════ */

type ArtProps = { className?: string }

/** Slide 1 — the story: a 2 AM deploy, a lightbulb moment, an agent taking over. */
export function StoryArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 480 360" className={className} role="img" aria-label="Illustration: a late-night deploy turning into an idea, with an AI agent taking over the work">
      <defs>
        <linearGradient id="s1-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1e1b4b" /><stop offset="0.55" stopColor="#4338ca" /><stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
        <radialGradient id="s1-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fde68a" stopOpacity="0.85" /><stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="s1-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f172a" /><stop offset="1" stopColor="#1e293b" />
        </linearGradient>
      </defs>
      <rect width="480" height="360" rx="28" fill="url(#s1-sky)" />
      {/* stars + moon */}
      {[[40, 40], [118, 28], [170, 62], [300, 34], [352, 70], [430, 40], [452, 120], [26, 140]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.2 : 1.4} fill="#fff" opacity={0.75} />
      ))}
      <circle cx="78" cy="84" r="22" fill="#e0e7ff" />
      <circle cx="90" cy="76" r="20" fill="#2e2a85" />
      {/* idea */}
      <circle cx="240" cy="100" r="76" fill="url(#s1-glow)" />
      {[[-62, 0], [62, 0], [-46, -44], [46, -44], [0, -64]].map(([dx, dy], i) => (
        <line key={i} x1={240 + dx * 0.72} y1={100 + dy * 0.72} x2={240 + dx} y2={100 + dy} stroke="#fde68a" strokeWidth="4" strokeLinecap="round" />
      ))}
      <circle cx="240" cy="98" r="30" fill="#fde68a" />
      <path d="M229 100 q5 -10 11 0 q6 10 11 0" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
      <rect x="227" y="126" width="26" height="15" rx="4" fill="#a5b4fc" />
      {/* 2 AM bubble */}
      <circle cx="78" cy="226" r="32" fill="#fff" opacity="0.14" />
      <text x="78" y="231" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff" fontFamily="Inter, system-ui, sans-serif">2 AM</text>
      {/* laptop + terminal */}
      <rect x="130" y="168" width="220" height="132" rx="12" fill="url(#s1-screen)" stroke="#a5b4fc" strokeOpacity="0.45" strokeWidth="2" />
      <text x="146" y="194" fontSize="12" fill="#e2e8f0" fontFamily="ui-monospace, Menlo, monospace">$ sudoops deploy</text>
      <rect x="146" y="206" width="120" height="7" rx="3.5" fill="#a78bfa" opacity="0.8" />
      <rect x="146" y="220" width="160" height="7" rx="3.5" fill="#67e8f9" opacity="0.7" />
      <rect x="146" y="234" width="96" height="7" rx="3.5" fill="#a78bfa" opacity="0.6" />
      <text x="146" y="270" fontSize="12" fontWeight="700" fill="#34d399" fontFamily="ui-monospace, Menlo, monospace">✓ handled by agent</text>
      <path d="M104 300 h272 l-14 18 h-244 z" fill="#c7d2fe" />
      {/* friendly agent */}
      <line x1="398" y1="196" x2="398" y2="210" stroke="#e0e7ff" strokeWidth="3" />
      <circle cx="398" cy="192" r="5" fill="#34d399" />
      <rect x="372" y="210" width="52" height="42" rx="12" fill="#e0e7ff" />
      <circle cx="388" cy="230" r="5" fill="#4338ca" /><circle cx="408" cy="230" r="5" fill="#4338ca" />
      <path d="M389 242 q9 7 18 0" fill="none" stroke="#4338ca" strokeWidth="3" strokeLinecap="round" />
      <rect x="378" y="256" width="40" height="34" rx="9" fill="#c7d2fe" />
    </svg>
  )
}

/** Slide 2 — product delivered: every stage green, release launching. */
export function DeliveryArt({ className }: ArtProps) {
  const stages = [['Build', 80], ['Test', 180], ['Security', 280], ['Deploy', 380]] as const
  return (
    <svg viewBox="0 0 480 360" className={className} role="img" aria-label="Illustration: a release passing Build, Test, Security and Deploy stages and launching to production">
      <defs>
        <linearGradient id="s2-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#064e3b" /><stop offset="0.6" stopColor="#0d9488" /><stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <rect width="480" height="360" rx="28" fill="url(#s2-bg)" />
      {/* release chip */}
      <rect x="36" y="36" width="168" height="36" rx="18" fill="#fff" opacity="0.16" />
      <circle cx="58" cy="54" r="8" fill="#34d399" />
      <text x="74" y="59" fontSize="14" fontWeight="700" fill="#fff" fontFamily="Inter, system-ui, sans-serif">Release ready</text>
      {/* rocket + trail */}
      <path d="M300 150 C330 150 360 138 384 118" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      <g transform="rotate(35 400 96)">
        <path d="M400 46 C416 62 420 94 410 120 L390 120 C380 94 384 62 400 46 Z" fill="#fff" />
        <circle cx="400" cy="80" r="8" fill="#0d9488" />
        <path d="M390 104 l-14 18 l16 -4 z M410 104 l14 18 l-16 -4 z" fill="#a7f3d0" />
        <path d="M392 122 q8 26 16 0 z" fill="#fbbf24" />
      </g>
      {/* pipeline */}
      <line x1="80" y1="210" x2="380" y2="210" stroke="#fff" strokeOpacity="0.25" strokeWidth="6" strokeLinecap="round" />
      <line x1="80" y1="210" x2="380" y2="210" stroke="#6ee7b7" strokeWidth="4" strokeLinecap="round" />
      {stages.map(([label, x]) => (
        <g key={label}>
          <circle cx={x} cy="210" r="27" fill="#fff" />
          <path d={`M${x - 10} 210 l7 7 l13 -14`} fill="none" stroke="#10b981" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <text x={x} y="258" textAnchor="middle" fontSize="13" fontWeight="600" fill="#ecfeff" fontFamily="Inter, system-ui, sans-serif">{label}</text>
        </g>
      ))}
      {/* outcome card */}
      <rect x="36" y="282" width="408" height="48" rx="14" fill="#fff" opacity="0.14" />
      <text x="58" y="311" fontSize="14" fontWeight="700" fill="#fff" fontFamily="Inter, system-ui, sans-serif">Commit → Production</text>
      <text x="422" y="311" textAnchor="end" fontSize="13" fill="#a7f3d0" fontFamily="Inter, system-ui, sans-serif">all checks passed ✓</text>
    </svg>
  )
}

/** Slide 3 — happy clients: smiling team, five-star feedback, results going up. */
export function ClientsArt({ className }: ArtProps) {
  const faces = [[130, 158, '#fde68a', '#92400e'], [240, 136, '#fbcfe8', '#831843'], [350, 158, '#bae6fd', '#0c4a6e']] as const
  return (
    <svg viewBox="0 0 480 360" className={className} role="img" aria-label="Illustration: three happy clients with five-star feedback and an upward trend">
      <defs>
        <linearGradient id="s3-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#831843" /><stop offset="0.55" stopColor="#db2777" /><stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect width="480" height="360" rx="28" fill="url(#s3-bg)" />
      {/* confetti */}
      {[[60, 120, '#fde68a', 20], [420, 150, '#bae6fd', -25], [200, 40, '#fbcfe8', 40], [300, 70, '#fde68a', -10], [440, 250, '#fff', 30], [30, 250, '#fbcfe8', -35]].map(([x, y, c, r], i) => (
        <rect key={i} x={x as number} y={y as number} width="12" height="5" rx="2" fill={c as string} transform={`rotate(${r} ${x} ${y})`} opacity="0.9" />
      ))}
      {/* feedback bubble */}
      <rect x="36" y="34" width="176" height="58" rx="16" fill="#fff" />
      <path d="M70 92 l-6 16 l20 -16 z" fill="#fff" />
      <text x="52" y="62" fontSize="20" fill="#f59e0b" fontFamily="system-ui, sans-serif">★★★★★</text>
      <rect x="52" y="72" width="110" height="7" rx="3.5" fill="#fbcfe8" />
      {/* heart */}
      <circle cx="414" cy="68" r="30" fill="#fff" />
      <path d="M414 82 C392 68 398 52 408 52 C412 52 414 56 414 58 C414 56 416 52 420 52 C430 52 436 68 414 82 Z" fill="#ec4899" />
      {/* smiling clients */}
      {faces.map(([x, y, skin, ink], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="36" fill={skin} stroke="#fff" strokeWidth="4" />
          <circle cx={x - 12} cy={y - 6} r="4" fill={ink} /><circle cx={x + 12} cy={y - 6} r="4" fill={ink} />
          <path d={`M${x - 14} ${y + 8} q14 14 28 0`} fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
      {/* results going up */}
      <path d="M50 320 L140 296 L220 304 L300 268 L410 232 L410 330 L50 330 Z" fill="#fff" opacity="0.14" />
      <polyline points="50,320 140,296 220,304 300,268 410,232" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M396 226 l18 4 l-8 16" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
