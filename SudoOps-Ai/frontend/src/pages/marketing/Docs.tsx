import { useState } from 'react'
import { Search, Book, Rocket, Code2, Zap, Shield, Database, ChevronRight } from 'lucide-react'
import { MarketingHero, Card } from './PageShell'

const sections = [
  { title: 'Getting Started', icon: Rocket,   color: '#6366f1',
    articles: ['Quickstart in 5 minutes', 'Install the CLI', 'Connect your first repo', 'Deploy your first agent'] },
  { title: 'AI Agents',       icon: Zap,      color: '#06b6d4',
    articles: ['Agent kinds & when to use them', 'Writing agent prompts', 'Tool calling & functions', 'Multi-agent orchestration'] },
  { title: 'Pipelines',       icon: Code2,    color: '#10b981',
    articles: ['Pipeline stages', 'Auto-remediation policies', 'Retry & rollback strategies', 'Progressive delivery'] },
  { title: 'Security',        icon: Shield,   color: '#ef4444',
    articles: ['RBAC & permissions', 'SSO & SAML setup', 'MFA & recovery codes', 'Audit log export'] },
  { title: 'API Reference',   icon: Book,     color: '#f59e0b',
    articles: ['Authentication', 'Agents endpoint', 'Pipelines endpoint', 'Webhooks'] },
  { title: 'Integrations',    icon: Database, color: '#a855f7',
    articles: ['GitHub Actions', 'GitLab CI', 'Slack notifications', 'PagerDuty alerts'] },
]

export default function Docs() {
  const [q, setQ] = useState('')

  const filtered = sections.map(s => ({
    ...s,
    articles: s.articles.filter(a => a.toLowerCase().includes(q.toLowerCase())),
  })).filter(s => s.articles.length > 0)

  return (
    <div className="pt-[62px]" style={{ background: 'var(--bg)' }}>
      <MarketingHero eyebrow="Documentation" title="Everything you need" gradient="to ship faster"
        image="/images/docs-hero.jpg" typed
        subtitle="Guides, references, and recipes for the whole platform." />

      {/* Search — top margin keeps it off the hero photo's bottom edge */}
      <div className="max-w-2xl mx-auto px-6 mt-10 mb-12">
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}/>
          <input value={q} onChange={e => setQ(e.target.value)}
            placeholder="Search the docs…"
            className="w-full pl-11 pr-4 py-3 rounded-xl text-base sm:text-sm outline-none"
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
            }}/>
        </div>
      </div>

      <section className="pb-16">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.length === 0 ? (
            <p className="col-span-full text-center" style={{ color: 'var(--text-muted)' }}>
              No articles matched "{q}".
            </p>
          ) : filtered.map((s) => (
            <Card key={s.title}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: `${s.color}18`, border: `1px solid ${s.color}30` }}>
                <s.icon size={17} style={{ color: s.color }}/>
              </div>
              <h3 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>{s.title}</h3>
              <ul className="space-y-2">
                {s.articles.map(a => (
                  <li key={a}>
                    <a href="#" className="text-sm flex items-center justify-between group transition-colors"
                      style={{ color: 'var(--text-secondary)' }}
                      onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.color = s.color)}
                      onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)')}>
                      {a}
                      <ChevronRight size={13} style={{ opacity: 0.5 }}/>
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      {/* Quick code snippet */}
      <section className="py-16" style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-center mb-2" style={{ color: 'var(--text-primary)' }}>
            Get started in <span className="gradient-text">under a minute</span>
          </h2>
          <p className="text-center text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
            Install the CLI and deploy your first agent.
          </p>
          <div className="rounded-2xl overflow-hidden"
            style={{ background: '#0e2434', border: '1px solid var(--border)' }}>
            <div className="flex items-center gap-2 px-4 py-2" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: '#ef4444' }}/>
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: '#f59e0b' }}/>
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: '#10b981' }}/>
              <span className="text-[11px] ml-2" style={{ color: '#94a3b8' }}>bash</span>
            </div>
            <pre className="p-4 sm:p-5 text-xs sm:text-sm overflow-x-auto" style={{ color: '#e2e8f0', fontFamily: 'ui-monospace, monospace' }}>
{`# Install the CLI
$ curl -fsSL https://get.sudoops.ai | sh

# Authenticate
$ sudoops login

# Deploy your first agent
$ sudoops agents create deploy-orchestrator --kind cicd
✓ Agent deployed · https://app.sudoops.ai/agents/…`}
            </pre>
          </div>
        </div>
      </section>
    </div>
  )
}
