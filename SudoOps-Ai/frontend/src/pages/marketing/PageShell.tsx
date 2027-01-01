import { ReactNode, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useGetStartedPath } from '@/hooks/useAuth'

/** Counts 0 → total, one step every `speed` ms. Starts at `total` when off, or when the visitor prefers reduced motion. */
function useTypedCount(total: number, enabled: boolean, speed: number) {
  const [n, setN] = useState(() =>
    enabled && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : total)
  useEffect(() => {
    if (n >= total) return
    const t = setTimeout(() => setN(n + 1), speed)
    return () => clearTimeout(t)
  }, [n, total, speed])
  return n
}

export function MarketingHero({
  eyebrow, title, gradient, subtitle, image, typed = false, typeSpeed = 180,
}: {
  eyebrow: string; title: string; gradient: string; subtitle: string
  /** Photo behind the hero, under a dark overlay — the text switches to light colours to stay readable */
  image?: string
  /** Type the whole heading out letter by letter, then leave it on screen */
  typed?: boolean
  /** ms per letter (180 = the same slow speed as the Home hero) */
  typeSpeed?: number
}) {
  const full = `${title} ${gradient}`
  const n = useTypedCount(full.length, typed, typeSpeed)
  const gradientClass = image ? 'gradient-text-on-dark' : 'gradient-text'

  // From sm up, lines break only at spaces, never after a hyphen ("agent-|accelerated").
  // Phones keep normal wrapping so a long word can never push the page sideways.
  const words = (s: string) => s.split(/( )/).map((part, i) =>
    part === ' ' ? part : <span key={i} className="sm:whitespace-nowrap">{part}</span>)

  // First `count` letters of "title gradient", keeping the gradient part in its own colour
  const heading = (count: number) => (
    <>
      {words(title.slice(0, count))}{count > title.length && ' '}
      <span className={gradientClass}>{words(gradient.slice(0, Math.max(0, count - title.length - 1)))}</span>
      {typed && <span className="type-cursor" aria-hidden="true"/>}
    </>
  )

  return (
    <section className={`relative overflow-hidden ${image ? 'pt-24 pb-20 sm:pt-36 sm:pb-28' : 'pt-20 pb-12 sm:pt-32 sm:pb-16'}`}>
      {image ? (
        <>
          <img src={image} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover"/>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,rgba(9,9,11,0.55) 0%,rgba(9,9,11,0.7) 100%)' }}/>
        </>
      ) : (
        <>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,var(--bg) 0%,var(--bg-alt) 100%)' }}/>
          <div className="absolute top-24 left-8 w-80 h-80 rounded-full blur-[120px] pointer-events-none" style={{ background: 'rgba(99,102,241,0.06)' }}/>
          <div className="absolute bottom-4 right-4 w-96 h-96 rounded-full blur-[140px] pointer-events-none" style={{ background: 'rgba(6,182,212,0.05)' }}/>
        </>
      )}
      <div className="relative max-w-4xl mx-auto px-6 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.15em] mb-3" style={{ color: image ? '#a5b4fc' : '#6366f1' }}>{eyebrow}</p>
        <h1 className="text-[2.25rem] sm:text-[3rem] lg:text-[3.5rem] font-extrabold leading-[1.05] tracking-tight mb-6"
          style={{ color: image ? '#fafafa' : 'var(--text-primary)' }}>
          {typed ? (
            <>
              <span className="sr-only">{full}</span>
              {/* An invisible full copy holds the final size, so nothing below moves while it types */}
              <span aria-hidden="true" className="grid">
                <span style={{ gridArea: '1 / 1', visibility: 'hidden' }}>{heading(full.length)}</span>
                <span style={{ gridArea: '1 / 1' }}>{heading(n)}</span>
              </span>
            </>
          ) : heading(full.length)}
        </h1>
        <p className="text-lg leading-relaxed max-w-2xl mx-auto" style={{ color: image ? '#d4d4d8' : 'var(--text-secondary)' }}>{subtitle}</p>
      </div>
    </section>
  )
}

export function MarketingCTA({ children }: { children?: ReactNode }) {
  const getStarted = useGetStartedPath()
  return (
    <section className="py-20" style={{ borderTop: '1px solid var(--border)' }}>
      <div className="max-w-3xl mx-auto px-6 text-center">
        <h2 className="text-3xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          Ready to <span className="gradient-text">get started?</span>
        </h2>
        <p className="mb-8" style={{ color: 'var(--text-secondary)' }}>
          {children ?? 'Join 500+ engineering teams shipping 10x faster with SudoOps AI.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to={getStarted} className="btn-primary">
            Get Started Free <ArrowRight size={14}/>
          </Link>
          <Link to="/contact#contact-form" className="btn-ghost">Talk to Sales</Link>
        </div>
      </div>
    </section>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl p-6 transition-all ${className}`}
      style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 1px 3px rgba(0,0,0,0.03), 0 4px 12px rgba(0,0,0,0.03)' }}>
      {children}
    </div>
  )
}
