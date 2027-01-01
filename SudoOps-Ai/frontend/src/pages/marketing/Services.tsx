import { Bot, GitBranch, Cloud, Code2, Rocket, Eye, ServerCog } from 'lucide-react'
import { MarketingHero, MarketingCTA, Card } from './PageShell'

const services = [
  { title: 'Software & SaaS Development', icon: Code2,     color: '#f97316', desc: 'Full-stack web apps, APIs, and multi-tenant SaaS products — designed, built, and shipped by our engineers.' },
  { title: 'AI Agents & Automation',       icon: Bot,       color: '#6366f1', desc: 'Design, deploy, and operate multi-agent systems that automate engineering and business workflows.' },
  { title: 'Cloud Infrastructure',         icon: Cloud,     color: '#10b981', desc: 'AWS / GCP / Azure architecture, provisioning, and multi-region infrastructure design.' },
  { title: 'DevOps & CI/CD',               icon: GitBranch, color: '#06b6d4', desc: 'Pipeline modernisation, GitHub Actions / GitLab CI, and release orchestration.' },
  { title: 'Deployment',                   icon: Rocket,    color: '#f59e0b', desc: 'Zero-touch releases with blue-green and canary rollouts, and automatic rollback on failure.' },
  { title: 'Monitoring',                   icon: Eye,       color: '#0ea5e9', desc: 'Real-time observability, alerting, and SLO tracking across your entire stack.' },
  { title: 'Managed Services',             icon: ServerCog, color: '#a855f7', desc: 'Ongoing operations, on-call coverage, and incident response — so your team doesn’t have to.' },
]

export default function Services() {
  return (
    <div className="pt-[62px]" style={{ background: 'var(--bg)' }}>
      <MarketingHero eyebrow="Services" title="Expert-led services," gradient="agent-accelerated"
        image="/images/services-hero.jpg" typed
        subtitle="Our specialist teams work alongside your engineers, with AI agents handling the heavy lifting." />

      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((s, i) => (
            <Card key={s.title} className={i === services.length - 1 ? 'md:col-span-2' : ''}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: `${s.color}18`, border: `1px solid ${s.color}30` }}>
                <s.icon size={17} style={{ color: s.color }}/>
              </div>
              <h3 className="font-semibold text-sm mb-2" style={{ color: 'var(--text-primary)' }}>{s.title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{s.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Engagement models */}
      <section className="py-20" style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-center mb-10" style={{ color: 'var(--text-primary)' }}>
            <span className="gradient-text">Engagement models</span> to fit your team
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { title: 'Advisory',      price: 'from $10k / mo', desc: 'Weekly reviews, architecture calls, and async guidance.' },
              { title: 'Embedded team', price: 'from $60k / mo', desc: 'Dedicated pod of 2–4 specialists working alongside yours.' },
              { title: 'Turnkey build', price: 'quoted',         desc: 'Fixed-scope delivery of a specific engineering initiative.' },
            ].map((p) => (
              <Card key={p.title}>
                <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#6366f1' }}>{p.title}</p>
                <p className="text-2xl font-extrabold mb-2 gradient-text">{p.price}</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{p.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <MarketingCTA/>
    </div>
  )
}
