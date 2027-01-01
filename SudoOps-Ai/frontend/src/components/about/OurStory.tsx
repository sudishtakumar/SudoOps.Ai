import type { CSSProperties } from 'react'
import { Bot, Code2, GitBranch, GraduationCap, Lightbulb, Rocket } from 'lucide-react'

/* ═════════════════════════════════════════════
   OUR STORY — six chapters on the About page.
   Bento grid: 1 column on phones, 2 on tablets,
   3 on desktop; the first and last chapters are
   featured (wide), so every row stays full.
   Uses theme variables, so it reads well in both
   light and dark mode.
   ═════════════════════════════════════════════ */

const CHAPTERS = [
  {
    icon: Lightbulb, color: '#6366f1', ink: '#4f46e5', kicker: 'The spark',
    title: 'Too many nights spent on manual deploys',
    story: 'It started with a familiar scene: engineers awake past midnight, babysitting releases, re-running flaky pipelines and chasing alerts. Talented people were spending their best hours on repetitive work instead of building.',
    highlight: '“What if the toil could run itself?”',
  },
  {
    icon: Bot, color: '#06b6d4', ink: '#0e7490', kicker: 'The first agent',
    title: 'Software that does the work, not just reports it',
    story: 'We built an agent runtime that takes a task in plain language, plans the steps and carries them out — reviewing changes, running checks and reporting back with a clear result.',
    highlight: 'From alerts to actions',
  },
  {
    icon: GitBranch, color: '#10b981', ink: '#047857', kicker: 'Self-healing delivery',
    title: 'Pipelines and monitoring that work together',
    story: 'Next we connected CI/CD pipelines with live service monitoring. When a stage fails or a service slows down, agents can retry, roll back or raise the right alert — before customers notice.',
    highlight: 'Build → Test → Security → Deploy, watched end to end',
  },
  {
    icon: Code2, color: '#3b82f6', ink: '#1d4ed8', kicker: 'Software development',
    title: 'Custom software, built the DevOps way',
    story: 'We don’t just automate delivery — we build software too. Our engineers design and develop web apps, APIs and cloud-native services for clients, with CI/CD, automated tests and security checks built in from day one.',
    highlight: 'From idea to launch — production-ready software',
  },
  {
    icon: GraduationCap, color: '#f59e0b', ink: '#b45309', kicker: 'Growing people',
    title: 'SudoOps Academy',
    story: 'Automation only works when teams understand it. So we launched the Academy — learning paths, hands-on projects and a CLI cheat sheet — to help every engineer level up.',
    highlight: 'AI · DevOps · Cloud · Kubernetes · Security',
  },
  {
    icon: Rocket, color: '#ec4899', ink: '#be185d', kicker: 'What’s next',
    title: 'Built in India, made for the world',
    story: 'From our offices in Bengaluru, Patna and London, we are building toward a future where every team — startup or enterprise — ships with the confidence of a world-class platform team.',
    highlight: 'Our mission: zero toil, total confidence',
  },
]

// First and last chapters are wide, so every row is full —
// desktop: 2+1 · 1+1+1 · 3, tablet: 2 · 1+1 · 1+1 · 2
const LAST = CHAPTERS.length - 1
const wide = (i: number) => i === 0 || i === LAST
const span = (i: number) => {
  if (i === 0) return 'md:col-span-2'
  if (i === LAST) return 'md:col-span-2 lg:col-span-3'
  return ''
}

export default function OurStory() {
  return (
    <section id="our-story" className="py-16 sm:py-20 border-t scroll-mt-16" style={{ borderColor: 'var(--border)' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <p className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-3">Our story</p>
          <h2 className="text-2xl sm:text-3xl font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
            Six chapters that shaped{' '}
            <span className="bg-gradient-to-r from-violet-500 to-cyan-500 bg-clip-text text-transparent">SudoOps AI</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            How a frustration with late-night deploys became a platform that lets AI agents carry the toil — so people can focus on building.
          </p>
        </div>

        {/* Chapters */}
        <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CHAPTERS.map((c, i) => (
            <article
              key={c.title}
              className={`group relative overflow-hidden rounded-2xl p-6 sm:p-7 flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${span(i)}`}
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
            >
              {/* Soft colour wash */}
              <div className="absolute inset-0 pointer-events-none opacity-60 transition-opacity group-hover:opacity-100"
                style={{ background: `radial-gradient(circle at 100% 0%, ${c.color}1f, transparent 55%)` }} />

              {/* Icon · label */}
              <div className="relative flex items-center gap-3 mb-5">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
                  style={{ background: `${c.color}1a`, border: `1px solid ${c.color}40` }}>
                  <c.icon size={20} style={{ color: c.color }} />
                </div>
                {/* deeper `ink` shade on light backgrounds for contrast; bright colour in dark mode */}
                <p className="flex-1 min-w-0 text-[11px] font-bold uppercase tracking-widest text-[color:var(--ink)] dark:text-[color:var(--ink-dark)]"
                  style={{ '--ink': c.ink, '--ink-dark': c.color } as CSSProperties}>
                  {c.kicker}
                </p>
              </div>

              <h3 className={`relative font-bold leading-snug mb-3 ${wide(i) ? 'text-xl sm:text-2xl' : 'text-lg'}`}
                style={{ color: 'var(--text-primary)' }}>
                {c.title}
              </h3>
              <p className={`relative leading-relaxed mb-5 ${wide(i) ? 'text-sm sm:text-base max-w-2xl' : 'text-sm'}`}
                style={{ color: 'var(--text-secondary)' }}>
                {c.story}
              </p>

              <p className="relative mt-auto text-sm font-semibold pl-3 py-1"
                style={{ color: 'var(--text-primary)', borderLeft: `3px solid ${c.color}` }}>
                {c.highlight}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
