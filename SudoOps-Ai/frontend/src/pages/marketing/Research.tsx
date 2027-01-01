import { Bot, Wrench, FileText, Database, ExternalLink } from 'lucide-react'
import { MarketingHero, MarketingCTA, Card } from './PageShell'

const papers = [
  { title: 'Agentic SDLC: A Framework for Autonomous Engineering',
    authors: 'Chen, Rivera & Sharma',       date: '2026-08', category: 'AI Research',
    abstract: 'A reference framework for building end-to-end autonomous software delivery pipelines using multi-agent systems.',
    icon: Bot, color: '#6366f1' },
  { title: 'Predictive Test Selection with ML: A 3-Year Study',
    authors: 'Patel, Zhang & Ortiz',        date: '2026-05', category: 'Engineering Research',
    abstract: 'Empirical results from deploying ML-driven test selection across 50 enterprise repositories.',
    icon: Wrench, color: '#06b6d4' },
  { title: 'The 2026 State of Multi-Cloud DevOps',
    authors: 'SudoOps AI Research',         date: '2026-03', category: 'Technical Report',
    abstract: 'Benchmark analysis of 500 engineering teams across AWS, GCP, and Azure environments.',
    icon: FileText, color: '#10b981' },
  { title: 'Progressive Delivery Patterns for High-Reliability Systems',
    authors: 'Rodriguez & Kim',             date: '2026-01', category: 'Knowledge Base',
    abstract: 'Curated patterns for blue-green, canary, and feature-flag-based progressive rollouts.',
    icon: Database, color: '#f59e0b' },
]

const areas = [
  { title: 'AI Research',          icon: Bot,      color: '#6366f1', count: 42 },
  { title: 'Engineering Research', icon: Wrench,   color: '#06b6d4', count: 28 },
  { title: 'Technical Reports',    icon: FileText, color: '#10b981', count: 17 },
  { title: 'Knowledge Base',       icon: Database, color: '#f59e0b', count: 156 },
]

export default function Research() {
  return (
    <div className="pt-[62px]" style={{ background: 'var(--bg)' }}>
      <MarketingHero eyebrow="Research" title="Frontier engineering" gradient="knowledge, published"
        image="/images/research-team.jpg" typed
        subtitle="Findings, benchmarks, and technical reports from the SudoOps AI research team." />

      <section className="py-12">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {areas.map((a) => (
            <Card key={a.title} className="text-center">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 mx-auto"
                style={{ background: `${a.color}18`, border: `1px solid ${a.color}30` }}>
                <a.icon size={17} style={{ color: a.color }}/>
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{a.title}</p>
              <p className="text-2xl font-extrabold mt-1" style={{ color: a.color }}>{a.count}</p>
              <p className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Publications</p>
            </Card>
          ))}
        </div>

        <div className="max-w-4xl mx-auto px-6 space-y-4">
          <h2 className="text-lg font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Recent publications</h2>
          {papers.map((p) => (
            <Card key={p.title}>
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${p.color}18`, border: `1px solid ${p.color}30` }}>
                  <p.icon size={18} style={{ color: p.color }}/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: `${p.color}15`, color: p.color, border: `1px solid ${p.color}28` }}>{p.category}</span>
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{p.date}</span>
                  </div>
                  <h3 className="font-semibold text-base mb-1" style={{ color: 'var(--text-primary)' }}>{p.title}</h3>
                  <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>{p.authors}</p>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{p.abstract}</p>
                  <a href="#" className="inline-flex items-center gap-1 text-xs font-semibold mt-3" style={{ color: p.color }}>
                    Read paper <ExternalLink size={11}/>
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <MarketingCTA>Follow our research, or bring us a hard problem to work on together.</MarketingCTA>
    </div>
  )
}
