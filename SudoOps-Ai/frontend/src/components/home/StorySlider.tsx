import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react'
import { ClientsArt, DeliveryArt, StoryArt } from './SlideArt'

/* ═════════════════════════════════════════════
   STORY SLIDER — Home page carousel:
   1 our story · 2 product delivered · 3 happy clients.
   Auto-advances (paused on hover/focus and for
   reduced-motion users); arrows, dots, swipe and
   ← → keys. All slides share one grid cell, so the
   height never jumps. Image on top on phones,
   beside the text from tablet up.
   ═════════════════════════════════════════════ */

const SLIDES = [
  {
    kicker: 'Our story', color: '#6366f1', ink: '#4f46e5', Art: StoryArt,
    title: 'From late-night deploys to zero toil',
    text: 'SudoOps AI began with engineers babysitting releases past midnight. We asked one question — what if the toil could run itself? Today AI agents plan, run and fix the repetitive work, so people can focus on building.',
    points: ['The spark: too many manual deploys', 'The first AI agent', 'Self-healing delivery'],
    cta: { label: 'Read our story', to: '/about#our-story' },
  },
  {
    kicker: 'Product delivered', color: '#10b981', ink: '#047857', Art: DeliveryArt,
    title: 'From kickoff to go-live, delivered end to end',
    text: 'We connect your repos and cloud, set up pipelines with built-in security checks and put agents on watch — so every release moves from commit to production with a clear status at each stage.',
    points: ['Build → Test → Security → Deploy', 'Agents retry, roll back or alert', 'Live monitoring after launch'],
    cta: { label: 'Explore solutions', to: '/solutions' },
  },
  {
    kicker: 'Happy clients', color: '#ec4899', ink: '#be185d', Art: ClientsArt,
    title: 'Teams that ship on time — and sleep at night',
    text: 'Our clients get releases they can trust, fewer 2 a.m. pages and a team that keeps learning with SudoOps Academy. When delivery is calm and predictable, everyone is happier.',
    points: ['Predictable, on-time releases', 'Fewer late-night incidents', 'Skills that keep growing'],
    cta: { label: 'Talk to us', to: '/contact#contact-form' },
  },
]

const AUTOPLAY_MS = 7000

export default function StorySlider() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduceMotion = useRef(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
  const swipeStartX = useRef<number | null>(null)

  const go = useCallback((i: number) => setIndex((i + SLIDES.length) % SLIDES.length), [])

  useEffect(() => {
    if (paused || reduceMotion.current) return
    const t = setTimeout(() => go(index + 1), AUTOPLAY_MS)
    return () => clearTimeout(t)
  }, [index, paused, go])

  const current = SLIDES[index]

  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div
          role="region" aria-roledescription="carousel" aria-label="SudoOps AI stories" tabIndex={0}
          className="relative rounded-3xl overflow-hidden touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 1px 3px rgba(0,0,0,.04), 0 12px 32px rgba(0,0,0,.06)' }}
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(index + 1)
            if (e.key === 'ArrowLeft') go(index - 1)
          }}
          onPointerDown={(e) => { swipeStartX.current = e.clientX }}
          onPointerUp={(e) => {
            if (swipeStartX.current === null) return
            const dx = e.clientX - swipeStartX.current
            swipeStartX.current = null
            if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1))
          }}
        >
          {/* Colour wash follows the active slide */}
          <div className="absolute inset-0 pointer-events-none transition-colors duration-700"
            style={{ background: `radial-gradient(ellipse 70% 60% at 0% 0%, ${current.color}14, transparent 60%)` }} />

          {/* Slides — stacked in one grid cell */}
          <div className="relative grid">
            {SLIDES.map((s, i) => {
              const active = i === index
              return (
                <div
                  key={s.kicker}
                  role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${SLIDES.length}: ${s.kicker}`}
                  aria-hidden={!active}
                  className={`[grid-area:1/1] grid md:grid-cols-2 items-center gap-6 md:gap-10 p-5 sm:p-8 lg:p-12 transition-all duration-700 ease-out ${
                    active ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-6 pointer-events-none'}`}
                >
                  <div className="md:order-2">
                    <s.Art className="w-full h-auto max-h-56 sm:max-h-72 md:max-h-none drop-shadow-xl" />
                  </div>
                  <div className="md:order-1">
                    {/* deeper `ink` shade on light backgrounds for contrast; bright colour in dark mode */}
                    <p className="text-[11px] font-bold uppercase tracking-widest mb-3 text-[color:var(--ink)] dark:text-[color:var(--ink-dark)]"
                      style={{ '--ink': s.ink, '--ink-dark': s.color } as CSSProperties}>
                      {s.kicker}
                    </p>
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight mb-4" style={{ color: 'var(--text-primary)' }}>
                      {s.title}
                    </h2>
                    <p className="text-sm sm:text-base leading-relaxed mb-5" style={{ color: 'var(--text-secondary)' }}>{s.text}</p>
                    <ul className="space-y-2 mb-6">
                      {s.points.map((p) => (
                        <li key={p} className="flex items-start gap-2 text-sm" style={{ color: 'var(--text-primary)' }}>
                          <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" style={{ color: s.color }} /> {p}
                        </li>
                      ))}
                    </ul>
                    <Link to={s.cta.to} tabIndex={active ? 0 : -1}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
                      style={{ background: `linear-gradient(135deg, ${s.ink}, ${s.ink}e6)`, boxShadow: `0 8px 24px ${s.color}40` }}>
                      {s.cta.label} <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Controls */}
          <div className="relative flex items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 pb-5 sm:pb-8">
            <div className="flex items-center">
              {SLIDES.map((s, i) => (
                <button key={s.kicker} type="button" onClick={() => go(i)}
                  aria-label={`Go to slide ${i + 1}: ${s.kicker}`} aria-current={i === index}
                  className="p-2 -ml-1 first:ml-0">
                  <span className="block h-2.5 rounded-full transition-all duration-300"
                    style={{ width: i === index ? 28 : 10, background: i === index ? s.color : 'var(--border)' }} />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              {[{ label: 'Previous slide', Icon: ChevronLeft, step: -1 }, { label: 'Next slide', Icon: ChevronRight, step: 1 }].map(({ label, Icon, step }) => (
                <button key={label} type="button" onClick={() => go(index + step)} aria-label={label}
                  className="w-11 h-11 rounded-full flex items-center justify-center transition-colors"
                  style={{ border: '1px solid var(--border)', color: 'var(--text-primary)', background: 'var(--surface)' }}>
                  <Icon size={18} />
                </button>
              ))}
            </div>
          </div>

          {/* Screen readers hear slide changes only when the user is driving them */}
          <p className="sr-only" aria-live={paused ? 'polite' : 'off'}>
            Slide {index + 1} of {SLIDES.length}: {current.title}
          </p>
        </div>
      </div>
    </section>
  )
}
