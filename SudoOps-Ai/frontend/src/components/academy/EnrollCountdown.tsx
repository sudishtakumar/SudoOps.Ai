import { useEffect, useState } from 'react'

/* ═════════════════════════════════════════════
   ENROLLMENT COUNTDOWN — live time left to enroll
   in a course, ticking every second. Full version
   (Days · Hours · Min · Sec boxes) for the Home page,
   compact one-liner for the Academy course cards.
   ═════════════════════════════════════════════ */

const DAY_MS = 86_400_000
const pad = (n: number) => String(n).padStart(2, '0')

/** The current time, refreshed every `ms` — only the component using it re-renders. */
function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

/** Time left until `closesAt`, or null once it has passed. */
export function timeLeft(closesAt: string, now = Date.now()) {
  const ms = new Date(closesAt).getTime() - now
  if (ms <= 0) return null
  const s = Math.floor(ms / 1000)
  return { ms, days: Math.floor(s / 86_400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 }
}

/** "Launched today" / "Launched yesterday" / "Launched 6 days ago" */
export function launchedAgo(launchedAt: string) {
  const days = Math.floor((Date.now() - new Date(launchedAt).getTime()) / DAY_MS)
  if (days <= 0) return 'Launched today'
  if (days === 1) return 'Launched yesterday'
  return `Launched ${days} days ago`
}

/** e.g. "Thu, 6 Nov, 11:59 pm" — in the visitor's own time zone */
export const deadlineLabel = (closesAt: string) =>
  new Date(closesAt).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export function EnrollCountdown({ closesAt, color = '#6366f1', compact = false }: {
  closesAt: string | null; color?: string; compact?: boolean
}) {
  const now = useNow()
  if (!closesAt) {
    return compact ? null : <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Open enrollment — join any time</p>
  }
  const left = timeLeft(closesAt, now)
  if (!left) return <p className="text-xs font-semibold text-red-600 dark:text-red-400">Enrollment closed</p>
  const soon = left.ms < DAY_MS

  if (compact) {
    return (
      <span title={`Enroll by ${deadlineLabel(closesAt)}`}
        className={`text-[11px] font-semibold tabular-nums ${soon ? 'text-red-600 dark:text-red-400' : ''}`}
        style={soon ? undefined : { color: 'var(--text-secondary)' }}>
        Closes in {left.days > 0 ? `${left.days}d ${left.hours}h` : `${pad(left.hours)}:${pad(left.minutes)}:${pad(left.seconds)}`}
      </span>
    )
  }

  const units: [string, number][] = [['Days', left.days], ['Hours', left.hours], ['Min', left.minutes], ['Sec', left.seconds]]
  return (
    <div>
      <p className={`text-[11px] font-bold uppercase tracking-widest mb-2 ${soon ? 'text-red-600 dark:text-red-400' : ''}`}
        style={soon ? undefined : { color: 'var(--text-secondary)' }}>
        {soon ? 'Closing soon — enroll in' : 'Enrollment closes in'}
      </p>
      {/* role="timer" isn't announced on every tick; the label gives the deadline itself */}
      <div role="timer" aria-label={`Enrollment closes ${deadlineLabel(closesAt)}`} className="grid grid-cols-4 gap-2">
        {units.map(([label, value]) => (
          <div key={label} className="rounded-xl py-2 text-center"
            style={{ background: `${color}14`, border: `1px solid ${color}38` }}>
            <p className="text-lg font-extrabold tabular-nums leading-none" style={{ color: 'var(--text-primary)' }}>{pad(value)}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider mt-1" style={{ color: 'var(--text-secondary)' }}>{label}</p>
          </div>
        ))}
      </div>
      <p className="text-[11px] mt-2" style={{ color: 'var(--text-secondary)' }}>Enroll by {deadlineLabel(closesAt)}</p>
    </div>
  )
}
