import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MarketingHero, MarketingCTA, Card } from './PageShell'

const plans = [
  {
    name: 'Starter',
    monthly: 0,
    annual: 0,
    tag: 'Free forever',
    tagline: 'For side projects & small teams',
    color: '#6366f1',
    features: [
      '3 AI agents',
      '10 pipeline runs / month',
      '1 project',
      'Community support',
      'GitHub & GitLab integration',
    ],
    cta: 'Start free',
    highlighted: false,
  },
  {
    name: 'Team',
    monthly: 75,
    annual: 99,
    tag: 'Most popular',
    tagline: 'For growing engineering teams',
    color: '#06b6d4',
    features: [
      'Unlimited agents',
      'Unlimited pipeline runs',
      '10 projects',
      'Slack + email alerts',
      'Priority support',
      'MFA & SSO (Google, GitHub, Microsoft)',
    ],
    cta: 'Start 7-day trial',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    monthly: null,
    annual: null,
    tag: 'Custom',
    tagline: 'For large orgs with compliance needs',
    color: '#8b5cf6',
    features: [
      'Everything in Team',
      'Unlimited projects & users',
      'SOC 2 / HIPAA / ISO 27001',
      'Dedicated success manager',
      'On-premise deployment option',
      'Custom SLAs & 24/7 support',
    ],
    cta: 'Contact sales',
    highlighted: false,
  },
]

export default function Pricing() {
  const [annual, setAnnual] = useState(true)

  return (
    <div className="pt-[62px]" style={{ background: 'var(--bg)' }}>
      <MarketingHero eyebrow="Pricing" title="Simple, transparent" gradient="pricing"
        image="/images/pricing-hero.jpg" typed
        subtitle="Start free, upgrade when you need more. No hidden fees, no per-seat surprises." />

      {/* Billing toggle — top margin keeps it off the hero photo's bottom edge */}
      <div className="flex justify-center mt-10 mb-8">
        <div className="inline-flex items-center gap-1 p-1 rounded-full"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <button onClick={() => setAnnual(false)}
            className="px-4 py-1.5 [@media(pointer:coarse)]:py-3 rounded-full text-xs font-semibold transition-all"
            style={{
              background: !annual ? 'linear-gradient(135deg,#6366f1,#06b6d4)' : 'transparent',
              color: !annual ? 'white' : 'var(--text-secondary)',
            }}>
            Monthly
          </button>
          <button onClick={() => setAnnual(true)}
            className="px-4 py-1.5 [@media(pointer:coarse)]:py-3 rounded-full text-xs font-semibold transition-all"
            style={{
              background: annual ? 'linear-gradient(135deg,#6366f1,#06b6d4)' : 'transparent',
              color: annual ? 'white' : 'var(--text-secondary)',
            }}>
            Annual <span className="ml-1 opacity-80">−20%</span>
          </button>
        </div>
      </div>

      <section className="pb-16">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-5 md:gap-4 lg:gap-5">
          {plans.map((p) => (
            <div key={p.name} className="rounded-2xl p-6 lg:p-8 relative"
              style={{
                background: 'var(--surface)',
                border: `${p.highlighted ? '2px' : '1px'} solid ${p.highlighted ? p.color + '55' : 'var(--border)'}`,
                boxShadow: p.highlighted ? `0 12px 40px ${p.color}22` : '0 4px 12px rgba(0,0,0,0.04)',
              }}>
              {p.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full text-white"
                  style={{ background: `linear-gradient(135deg,${p.color},#6366f1)` }}>
                  {p.tag}
                </span>
              )}
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: p.color }}>{p.name}</p>
              <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>{p.tagline}</p>
              <div className="mb-6">
                {p.monthly === null ? (
                  <p className="text-4xl font-extrabold" style={{ color: 'var(--text-primary)' }}>Custom</p>
                ) : p.monthly === 0 ? (
                  <p className="text-4xl font-extrabold" style={{ color: 'var(--text-primary)' }}>$0</p>
                ) : (
                  <p className="text-4xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    ${annual ? p.annual : p.monthly}
                    <span className="text-sm font-medium ml-1" style={{ color: 'var(--text-muted)' }}>/user/month</span>
                  </p>
                )}
                {annual && p.monthly ? (
                  <p className="text-xs mt-1" style={{ color: '#10b981' }}>
                    Billed annually · save ${(p.monthly - p.annual) * 12}/user/year
                  </p>
                ) : null}
              </div>
              <ul className="space-y-2 mb-8" style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                {p.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={p.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 2, flexShrink: 0 }}>
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link to={p.name === 'Enterprise' ? '/contact#contact-form' : '/auth/signup'}
                className={p.highlighted ? 'btn-primary w-full justify-center' : 'btn-ghost w-full justify-center'}>
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16" style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-center mb-10" style={{ color: 'var(--text-primary)' }}>
            Frequently asked <span className="gradient-text">questions</span>
          </h2>
          <div className="space-y-4">
            {[
              ['Can I switch plans anytime?', 'Yes — upgrade or downgrade in a click. Changes are prorated to the day.'],
              ['Do you offer a discount for startups?', 'Companies under 2 years old and $2M ARR get 50% off Team for the first year.'],
              ['What happens if I go over the free tier?', 'We notify you at 80%. Pipeline runs pause instead of surprise-billing.'],
              ['Is there a self-hosted option?', 'Enterprise customers can deploy on-premise with a bring-your-own-cloud model.'],
            ].map(([q, a]) => (
              <Card key={q}>
                <p className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{q}</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{a}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <MarketingCTA/>
    </div>
  )
}
