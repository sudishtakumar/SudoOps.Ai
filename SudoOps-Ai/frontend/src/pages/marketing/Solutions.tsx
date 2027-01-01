import type { CSSProperties } from 'react'
import { Briefcase, ShoppingCart, HeartPulse, Pill, Landmark, Building2, Puzzle, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { MarketingHero, MarketingCTA, Card } from './PageShell'

// `color` is the bright accent (icon + dark-mode text); `ink` is a deeper,
// WCAG-safe shade of the same hue used for the "Talk to us" link text on
// light backgrounds — same pattern as components/about/OurStory.tsx.
const solutions = [
  { title: 'Business Management',       desc: 'Streamline operations with ERP, workflow automation, and AI-assisted decision support built around how your business runs.', icon: Briefcase,    color: '#6366f1', ink: '#4f46e5',
    features: ['Custom ERP & workflow systems', 'Process automation agents', 'Analytics & reporting dashboards', 'Role-based access & approvals'] },
  { title: 'E-commerce',                desc: 'End-to-end storefronts, payment integrations, and inventory systems that scale from launch to peak traffic.',                  icon: ShoppingCart,  color: '#f59e0b', ink: '#b45309',
    features: ['Storefront & checkout builds', 'Payment gateway integration', 'Inventory & order management', 'Personalisation & recommendations'] },
  { title: 'Healthcare',                desc: 'Secure, compliant platforms for patient records, telehealth, and clinical workflows engineered for healthcare teams.',         icon: HeartPulse,    color: '#ef4444', ink: '#b91c1c',
    features: ['HIPAA-aware architecture', 'EHR / patient record systems', 'Telehealth & scheduling', 'Clinical workflow automation'] },
  { title: 'Pharmacy',                  desc: 'Inventory, prescription, and compliance systems purpose-built for pharmacies and drug supply chains.',                         icon: Pill,          color: '#10b981', ink: '#047857',
    features: ['Prescription management', 'Inventory & batch tracking', 'Regulatory compliance tooling', 'Supplier & order integration'] },
  { title: 'Finance',                   desc: 'Resilient platforms for payments, ledgers, and reporting, built with the controls financial teams need.',                     icon: Landmark,      color: '#0ea5e9', ink: '#0369a1',
    features: ['Payments & reconciliation', 'Ledger & reporting systems', 'Fraud & risk monitoring', 'Audit trails & compliance'] },
  { title: 'Enterprise Applications',   desc: 'Internal tools and large-scale systems that integrate with your existing enterprise stack.',                                  icon: Building2,     color: '#a855f7', ink: '#7e22ce',
    features: ['Legacy system integration', 'Internal tooling & portals', 'SSO & enterprise identity', 'Scalable multi-team architecture'] },
  { title: 'Custom Industry Solutions', desc: 'Don’t see your industry? We design and build bespoke software for workflows unique to your business.',                       icon: Puzzle,        color: '#818cf8', ink: '#4338ca',
    features: ['Discovery & requirements workshops', 'Bespoke architecture design', 'Industry-specific integrations', 'Ongoing support & iteration'] },
]

export default function Solutions() {
  return (
    <div className="pt-[62px]" style={{ background: 'var(--bg)' }}>
      <MarketingHero eyebrow="Solutions" title="Purpose-built for" gradient="every industry"
        image="/images/solutions-hero.jpg" typed
        subtitle="From e-commerce to healthcare and finance, SudoOps AI builds and ships software tailored to how your industry works." />

      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-5">
          {solutions.map((s, i) => (
            <Card key={s.title} className={i === solutions.length - 1 ? 'md:col-span-2' : ''}>
              <div className="flex items-start gap-4 mb-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${s.color}18`, border: `1px solid ${s.color}30` }}>
                  <s.icon size={19} style={{ color: s.color }}/>
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>{s.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{s.desc}</p>
                </div>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
                {s.features.map(f => (
                  <li key={f} className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={s.color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link to="/contact#contact-form"
                className="inline-flex items-center gap-1 text-xs font-semibold mt-5 text-[color:var(--ink)] dark:text-[color:var(--ink-dark)]"
                style={{ '--ink': s.ink, '--ink-dark': s.color } as CSSProperties}>
                Talk to us <ChevronRight size={12}/>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      <MarketingCTA/>
    </div>
  )
}
