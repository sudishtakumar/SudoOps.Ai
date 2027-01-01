import { Link } from 'react-router-dom'
import {
  Mail, Phone, MapPin, MessageCircle, HelpCircle, LifeBuoy,
  Github, Linkedin, Twitter, Instagram, Youtube, Zap,
} from 'lucide-react'
import { OFFICES, mapsLink } from '@/lib/offices'

const columns = [
  {
    title: 'Platform',
    links: [
      { to: '/platform',    label: 'Platform Overview' },
      { to: '/agents',      label: 'AI Agents' },
      { to: '/pipelines',   label: 'Pipelines' },
      { to: '/monitoring',  label: 'Monitoring' },
      { to: '/pricing',     label: 'Pricing' },
    ],
  },
  {
    title: 'Solutions',
    links: [
      { to: '/solutions',   label: 'Business Management' },
      { to: '/solutions',   label: 'E-commerce' },
      { to: '/solutions',   label: 'Healthcare' },
      { to: '/services',    label: 'Services' },
      { to: '/research',    label: 'Research' },
    ],
  },
  {
    title: 'Services',
    links: [
      { to: '/services',   label: 'Software & SaaS Development' },
      { to: '/services',   label: 'AI Agents & Automation' },
      { to: '/services',   label: 'Cloud Infrastructure' },
      { to: '/services',   label: 'Managed Services' },
      { to: '/solutions',  label: 'Solutions' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { to: '/academy',     label: 'Academy' },
      { to: '/docs',        label: 'Documentation' },
      { to: '/docs',        label: 'API Reference' },
      { to: '/docs',        label: 'CLI Reference' },
      { to: '/research',    label: 'Guides' },
    ],
  },
  {
    title: 'Help & Support',
    links: [
      { to: '/contact',     label: 'Contact Sales' },
      { to: '/contact',     label: 'Support Center' },
      { to: '/contact',     label: 'Community Slack' },
      { to: '#',            label: 'Status Page' },
      { to: '#',            label: 'Report a Bug' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/about',       label: 'About Us' },
      { to: '#',            label: 'Careers' },
      { to: '#',            label: 'Blog' },
      { to: '#',            label: 'Press Kit' },
      { to: '/contact',     label: 'Partners' },
    ],
  },
]

export default function Footer() {
  return (
    <footer style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)' }}>
      {/* ═════ Contact strip ═════ */}
      <div style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(6,182,212,0.04))', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-6 py-5 grid md:grid-cols-3 gap-4">
          <FooterContact icon={Mail}         color="#6366f1" label="Email us"    value="sudoops.ai@gmail.com" href="mailto:sudoops.ai@gmail.com"/>
          <FooterContact icon={Phone}        color="#06b6d4" label="Call us"     value="+91 91422 97516"      href="tel:+919142297516"/>
          <FooterContact icon={MessageCircle} color="#10b981" label="Live chat"   value="Mon–Fri · 9am–6pm PT" href="/contact"/>
        </div>
      </div>

      {/* ═════ Link columns + logo ═════ */}
      <div className="max-w-7xl mx-auto px-6 pt-8 pb-6 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-8 lg:grid-cols-[1.4fr_repeat(6,1fr)]">
        {/* Company — compact vertical stack: logo → blurb → owner → social */}
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-[10px] flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#6366f1,#06b6d4)', boxShadow: '0 4px 14px rgba(99,102,241,0.35)' }}>
              <Zap size={14} className="text-white" strokeWidth={2.5}/>
            </div>
            <span className="font-bold text-[15px] tracking-tight gradient-text">SudoOps AI</span>
          </Link>
          <p className="text-xs leading-relaxed mb-2" style={{ color: 'var(--text-secondary)' }}>
            The agentic engineering platform for modern DevOps teams. Build, deploy, and operate with AI agents.
          </p>
          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Owner: <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>Sudishta Yadav</span>
          </p>

          {/* Social */}
          <div className="flex gap-2 mt-4">
            {[
              { icon: Github,    href: 'https://github.com/sudoops-ai',            label: 'GitHub'   },
              { icon: Linkedin,  href: 'https://linkedin.com/company/sudoops-ai',  label: 'LinkedIn' },
              { icon: Twitter,   href: 'https://twitter.com/sudoopsai',            label: 'Twitter'  },
              { icon: Instagram, href: 'https://instagram.com/sudoopsai',          label: 'Instagram'},
              { icon: Youtube,   href: 'https://youtube.com/@sudoopsai',           label: 'YouTube'  },
            ].map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                aria-label={s.label}
                className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(99,102,241,0.5)'
                  ;(e.currentTarget as HTMLAnchorElement).style.color = '#6366f1'
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border)'
                  ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)'
                }}>
                <s.icon size={14}/>
              </a>
            ))}
          </div>
        </div>

        {/* Nav columns */}
        {columns.map((col) => (
          <div key={col.title}>
            <p className="text-[11px] font-bold uppercase tracking-widest mb-3"
              style={{ color: 'var(--text-muted)' }}>
              {col.title}
            </p>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.label}>
                  {l.to.startsWith('#') ? (
                    <a href={l.to} className="text-xs transition-colors"
                      style={{ color: 'var(--text-secondary)' }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = '#6366f1')}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)')}>
                      {l.label}
                    </a>
                  ) : (
                    <Link to={l.to} className="text-xs transition-colors"
                      style={{ color: 'var(--text-secondary)' }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = '#6366f1')}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)')}>
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* ═════ Offices — one compact row ═════ */}
      <div className="max-w-7xl mx-auto px-6 pb-6">
        <div className="pt-5 grid sm:grid-cols-3 gap-3 sm:gap-6" style={{ borderTop: '1px solid var(--border)' }}>
          {OFFICES.map((o) => (
            <a key={o.id} href={mapsLink(o)} target="_blank" rel="noopener noreferrer"
              title={`Open the ${o.city} office in Google Maps`}
              className="group flex items-start gap-2">
              <MapPin size={12} className="mt-0.5 flex-shrink-0" style={{ color: '#6366f1' }}/>
              <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                <span className="block font-semibold group-hover:underline" style={{ color: 'var(--text-primary)' }}>
                  {o.city}{o.hq && ' (HQ)'}
                </span>
                {o.lines.join(', ')}
              </p>
            </a>
          ))}
        </div>
      </div>

      {/* ═════ Help banner ═════ */}
      <div style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-alt)' }}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)' }}>
              <LifeBuoy size={16} style={{ color: '#10b981' }}/>
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Need help?</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Our team replies within 1 business hour · Enterprise gets 24×7 support
              </p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link to="/docs" className="btn-ghost !py-2 !px-4 !text-xs">
              <HelpCircle size={12}/> Browse Docs
            </Link>
            <Link to="/contact#contact-form" className="btn-primary !py-2 !px-4 !text-xs">
              Contact Support
            </Link>
          </div>
        </div>
      </div>

      {/* ═════ Bottom bar ═════ */}
      <div style={{ borderTop: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            © 2026 SudoOps AI, Inc. · All rights reserved · sudoops.ai@gmail.com
          </span>
          <div className="flex gap-5 text-xs">
            {['Privacy', 'Terms', 'Security', 'Status', 'Cookies'].map((l) => (
              <a key={l} href="#" style={{ color: 'var(--text-muted)' }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-primary)')}
                onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)')}>
                {l}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterContact({
  icon: Icon, color, label, value, href,
}: { icon: typeof Mail; color: string; label: string; value: string; href: string }) {
  const isInternal = href.startsWith('/')
  const inner = (
    <div className="flex items-center gap-3 group">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
        <Icon size={16} style={{ color }}/>
      </div>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>{label}</p>
        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{value}</p>
      </div>
    </div>
  )
  return isInternal ? <Link to={href}>{inner}</Link> : <a href={href}>{inner}</a>
}
