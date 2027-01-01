import { Link } from 'react-router-dom'
import { Zap, Users, Globe, Award, ArrowRight } from 'lucide-react'
import { TEAM } from '@/lib/team'
import OurStory from '@/components/about/OurStory'

const timeline = [
  { year: '2023', title: 'Founded', desc: 'SudoOps AI was born from a single insight: DevOps teams were drowning in toil that AI could eliminate.' },
  { year: '2024 Q1', title: 'Agent Runtime v1', desc: 'Launched the first autonomous agent runtime capable of self-healing CI/CD pipelines with zero human intervention.' },
  { year: '2024 Q3', title: 'Enterprise GA', desc: 'Reached general availability with SOC 2 Type II certification and 50+ enterprise customers onboarded.' },
  { year: '2025', title: 'Org Intelligence™', desc: 'Introduced cross-org learning model that improves delivery quality with every release across the entire customer fleet.' },
  { year: '2026', title: 'Global Scale', desc: '500+ enterprises, 10M+ pipeline runs per month, and expanding across APAC, EU, and Americas.' },
]

const values = [
  { icon: Zap, title: 'Automate Everything', desc: 'If a human is doing it repeatedly, an agent should be doing it instead.' },
  { icon: Users, title: 'Engineer First', desc: 'We build for the people who ship software, not for the people who approve it.' },
  { icon: Globe, title: 'Trusted by Default', desc: 'Security, compliance, and reliability are not features — they are the foundation.' },
  { icon: Award, title: 'Always Learning', desc: 'Every release teaches our platform how to make the next one better.' },
]

// Theme-aware colours: deeper shades on the light theme, the original bright ones in dark mode
const gradText = 'bg-gradient-to-r from-violet-600 to-cyan-500 dark:from-violet-400 dark:to-cyan-400 bg-clip-text text-transparent'
const card = { background: 'var(--surface)', border: '1px solid var(--border)' }
const divider = { borderColor: 'var(--border)' }

export default function About() {
  return (
    <div className="pt-16">
      {/* Hero */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-50 via-white to-cyan-50 dark:from-gray-950 dark:via-violet-950/30 dark:to-gray-950" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(139,92,246,0.15),transparent)]" />
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300 text-xs font-medium mb-6">
            <Users size={12} /> Our Story
          </div>
          <h1 className="text-4xl lg:text-5xl font-extrabold mb-6 leading-tight" style={{ color: 'var(--text-primary)' }}>
            We're building the future of{' '}
            <span className={gradText}>
              autonomous DevOps
            </span>
          </h1>
          <p className="text-lg max-w-2xl mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            SudoOps AI was founded with a bold belief: the next generation of software delivery
            should require zero manual toil. Every deployment, every test, every rollback —
            handled by intelligent agents that never sleep.
          </p>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y py-10" style={{ ...divider, background: 'var(--surface)' }}>
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '500+', label: 'Enterprise Customers' },
            { value: '10M+', label: 'Pipeline Runs / Month' },
            { value: '99.9%', label: 'Platform Uptime' },
            { value: '10x', label: 'Faster Delivery' },
          ].map((s) => (
            <div key={s.label}>
              <p className={`text-3xl font-extrabold ${gradText}`}>
                {s.value}
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Our story — six chapters */}
      <OurStory />

      {/* Values */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-center mb-12" style={{ color: 'var(--text-primary)' }}>
            What we{' '}
            <span className={gradText}>
              stand for
            </span>
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map((v) => (
              <div
                key={v.title}
                className="p-6 rounded-2xl transition-all group hover:shadow-lg hover:-translate-y-0.5"
                style={card}
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600/20 to-cyan-500/15 border border-violet-500/25 flex items-center justify-center mb-4">
                  <v.icon size={18} className="text-violet-600 dark:text-violet-300" />
                </div>
                <h3 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>{v.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 border-t" style={divider}>
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-center mb-14" style={{ color: 'var(--text-primary)' }}>
            Our{' '}
            <span className={gradText}>
              journey
            </span>
          </h2>
          <div className="relative">
            {/* Line */}
            <div className="absolute left-[68px] sm:left-28 top-0 bottom-0 w-px bg-gradient-to-b from-violet-500/50 via-cyan-500/30 to-transparent" />
            <div className="space-y-10">
              {timeline.map((t, i) => (
                <div key={i} className="flex gap-6 sm:gap-8 group">
                  <div className="w-14 sm:w-24 flex-shrink-0 text-right">
                    <span className="text-xs font-bold text-violet-600 dark:text-violet-400">{t.year}</span>
                  </div>
                  <div className="relative flex-1 min-w-0">
                    <div className="absolute -left-[18px] sm:-left-[22px] top-1 w-3 h-3 rounded-full border-2 border-violet-500 bg-[var(--bg)] group-hover:bg-violet-500 transition-colors" />
                    <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{t.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{t.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="py-20 border-t scroll-mt-16" style={divider}>
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-center mb-12" style={{ color: 'var(--text-primary)' }}>
            The{' '}
            <span className={gradText}>
              team
            </span>
          </h2>
          {/* Cards stay short — details live on each /team/:slug profile page */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TEAM.map((m) => (
              <Link
                key={m.slug}
                to={`/team/${m.slug}`}
                className="group p-5 rounded-2xl text-center transition-all flex flex-col items-center hover:shadow-lg hover:-translate-y-0.5"
                style={card}
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-xl font-bold text-white mb-4 shadow-lg shadow-violet-500/20">
                  {m.avatar}
                </div>
                <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{m.name}</p>
                <p className="text-xs text-violet-600 dark:text-violet-400 mt-0.5">{m.role}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  View profile <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA — the site-wide footer follows (rendered by App.tsx) */}
      <section className="py-20 border-t" style={divider}>
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Ready to join us?</h2>
          <p className="mb-8" style={{ color: 'var(--text-secondary)' }}>
            See how SudoOps AI is transforming delivery for engineering teams at scale.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/platform"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-violet-500/25"
            >
              See the Platform <ArrowRight size={16} />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-opacity hover:opacity-80"
              style={{ ...card, color: 'var(--text-primary)' }}
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
