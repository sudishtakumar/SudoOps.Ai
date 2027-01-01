import { useState } from 'react'
import { Mail, Phone, MapPin, MessageSquare, Send, CheckCircle2, Github, Linkedin, Twitter, Slack, Building2, Clock, UserRound, ExternalLink } from 'lucide-react'
import { MarketingHero, Card } from './PageShell'
import { OFFICES, mapsEmbed, mapsLink } from '@/lib/offices'
import { api, apiError } from '@/lib/api'

const contactMethods = [
  {
    icon: Mail, color: '#6366f1',
    title: 'Email us',
    value: 'sudoops.ai@gmail.com',
    href: 'mailto:sudoops.ai@gmail.com',
    subtitle: 'Reply within 1 business hour',
  },
  {
    icon: Phone, color: '#06b6d4',
    title: 'Call us',
    value: '+91 91422 97516',
    href: 'tel:+919142297516',
    subtitle: 'Mon–Fri · 9am–6pm PT',
  },
  {
    icon: Slack, color: '#10b981',
    title: 'Community',
    value: 'sudoops-ai.slack.com',
    href: '#',
    subtitle: 'Join 3,200+ engineers',
  },
]

const socials = [
  { icon: Github,   href: 'https://github.com/sudoops-ai',   label: 'GitHub' },
  { icon: Linkedin, href: 'https://linkedin.com/company/sudoops-ai', label: 'LinkedIn' },
  { icon: Twitter,  href: 'https://twitter.com/sudoopsai',   label: 'Twitter / X' },
]

const inquiryTypes = [
  { value: 'sales',       label: 'Sales & pricing'      },
  { value: 'support',     label: 'Technical support'     },
  { value: 'partnership', label: 'Partnership'            },
  { value: 'press',       label: 'Press & media'          },
  { value: 'careers',     label: 'Careers & hiring'       },
  { value: 'other',       label: 'Something else'         },
]

export default function Contact() {
  const [form, setForm] = useState({
    name: '', email: '', company: '', inquiry: 'sales', message: '',
  })
  const [website, setWebsite] = useState('')   // honeypot — real visitors never see it
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [sent, setSent] = useState(false)
  const [mapOfficeId, setMapOfficeId] = useState('bengaluru')
  const mapOffice = OFFICES.find((o) => o.id === mapOfficeId) ?? OFFICES[0]

  const update = (k: keyof typeof form, v: string) =>
    setForm((f) => ({ ...f, [k]: v }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Your name helps us reply properly.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address.'
    if (form.message.trim().length < 10) e.message = 'Give us a bit more context — at least 10 characters.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    setSubmitError('')
    try {
      await api.post('/contact/', { ...form, website })
      setSent(true)
    } catch (err) {
      setSubmitError(apiError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="pt-[62px]" style={{ background: 'var(--bg)' }}>
      {/* Short heading, so type it slower than the others to keep the same slow feel */}
      <MarketingHero eyebrow="Contact" title="Let's" gradient="talk"
        image="/images/contact-hero.jpg" typed typeSpeed={300}
        subtitle="Whether you're comparing platforms, evaluating a pilot, or just want to chat DevOps — we'd love to hear from you." />

      {/* Contact method tiles — top padding keeps them off the hero photo's bottom edge */}
      <section className="pt-10 pb-8">
        <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-3 gap-4">
          {contactMethods.map((m) => (
            <a key={m.title} href={m.href}
              className="rounded-2xl p-6 flex flex-row md:flex-col lg:flex-row items-start gap-4 transition-all group"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.borderColor = `${m.color}55`
                ;(e.currentTarget as HTMLAnchorElement).style.boxShadow = `0 8px 24px ${m.color}18`
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border)'
                ;(e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.03)'
              }}>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${m.color}18`, border: `1px solid ${m.color}30` }}>
                <m.icon size={19} style={{ color: m.color }}/>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--text-muted)' }}>{m.title}</p>
                <p className="text-base font-semibold break-words" style={{ color: 'var(--text-primary)' }}>{m.value}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{m.subtitle}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Form + info panel */}
      <section className="py-12">
        <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-[1.15fr_1fr] gap-8">

          {/* Form — the footer's "Contact Support" links here (#contact-form) */}
          <div id="contact-form" className="scroll-mt-24">
          <Card>
            <div className="flex items-center gap-2 mb-6">
              <MessageSquare size={16} style={{ color: '#6366f1' }}/>
              <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Send us a message</h2>
            </div>

            {sent ? (
              <div className="py-8 text-center">
                <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                  style={{ background: 'rgba(16,185,129,.12)', border: '1px solid rgba(16,185,129,.25)' }}>
                  <CheckCircle2 size={26} style={{ color: '#10b981' }}/>
                </div>
                <p className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Message received!</p>
                <p className="text-sm max-w-sm mx-auto" style={{ color: 'var(--text-secondary)' }}>
                  Thanks {form.name.split(' ')[0]} — someone from our team will reply to{' '}
                  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{form.email}</span> within 1 business hour.
                </p>
                <button onClick={() => { setSent(false); setForm({ name: '', email: '', company: '', inquiry: 'sales', message: '' }) }}
                  className="text-xs font-semibold mt-6" style={{ color: '#6366f1' }}>
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4 relative">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Name" error={errors.name}>
                    <input value={form.name} onChange={(e) => update('name', e.target.value)}
                      placeholder="Jane Doe" autoComplete="name"
                      className="cf-input"/>
                  </Field>
                  <Field label="Email" error={errors.email}>
                    <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)}
                      placeholder="you@company.com" autoComplete="email"
                      className="cf-input"/>
                  </Field>
                </div>
                <Field label="Company (optional)">
                  <input value={form.company} onChange={(e) => update('company', e.target.value)}
                    placeholder="Acme Corp" autoComplete="organization"
                    className="cf-input"/>
                </Field>
                <Field label="What can we help with?">
                  <select value={form.inquiry} onChange={(e) => update('inquiry', e.target.value)}
                    className="cf-input" style={{ appearance: 'auto' }}>
                    {inquiryTypes.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
                  </select>
                </Field>
                <Field label="Message" error={errors.message}>
                  <textarea value={form.message} onChange={(e) => update('message', e.target.value)}
                    placeholder="Tell us a bit about your team, stack, and what you're trying to solve…"
                    rows={5} className="cf-input" style={{ resize: 'vertical', minHeight: 120 }}/>
                </Field>
                {/* Honeypot: off-screen and skipped by keyboard + autofill, so only bots fill it */}
                <input value={website} onChange={(e) => setWebsite(e.target.value)} name="website" tabIndex={-1}
                  autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0"/>

                {submitError && (
                  <p className="text-xs text-center" style={{ color: '#ef4444' }}>{submitError}</p>
                )}

                <button type="submit" disabled={submitting}
                  className="btn-primary w-full justify-center disabled:opacity-60">
                  {submitting ? 'Sending…' : <>Send message <Send size={13}/></>}
                </button>

                <p className="text-[11px] text-center" style={{ color: 'var(--text-muted)' }}>
                  By submitting, you agree to our <a href="#" style={{ color: '#6366f1' }}>Privacy Policy</a>. We reply within 1 business hour.
                </p>
              </form>
            )}
          </Card>
          </div>

          {/* Owner + office + hours + social */}
          <div className="space-y-4">
            <Card>
              <div className="flex items-center gap-2 mb-3">
                <UserRound size={15} style={{ color: '#6366f1' }}/>
                <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>Owner</h3>
              </div>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Sudishta Yadav</p>
              <a href="mailto:sudishtakumar777@gmail.com" className="block text-xs mt-1 break-words" style={{ color: 'var(--text-secondary)' }}>
                sudishtakumar777@gmail.com
              </a>
              <a href="tel:+919142297516" className="block text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                +91 91422 97516
              </a>
            </Card>

            <Card>
              <div className="flex items-center gap-2 mb-4">
                <Building2 size={15} style={{ color: '#6366f1' }}/>
                <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>Our offices</h3>
              </div>
              {/* Office picker — the selected office shows on the map below */}
              <div className="space-y-1">
                {OFFICES.map((o) => {
                  const active = o.id === mapOffice.id
                  return (
                    <button key={o.id} type="button" onClick={() => setMapOfficeId(o.id)} aria-pressed={active}
                      className="w-full text-left rounded-xl px-3 py-2.5 transition-colors"
                      style={{
                        background: active ? 'rgba(99,102,241,.08)' : 'transparent',
                        border: `1px solid ${active ? 'rgba(99,102,241,.3)' : 'transparent'}`,
                      }}>
                      <div className="flex items-center gap-2 mb-1">
                        <MapPin size={12} style={{ color: active ? '#6366f1' : 'var(--text-muted)' }}/>
                        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{o.city}</span>
                        {o.hq && (
                          <span className="text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded"
                            style={{ background: 'rgba(99,102,241,.12)', color: '#6366f1' }}>HQ</span>
                        )}
                      </div>
                      <p className="text-xs whitespace-pre-line pl-5" style={{ color: 'var(--text-secondary)' }}>{o.lines.join('\n')}</p>
                    </button>
                  )
                })}
              </div>

              <div className="mt-4 rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
                <iframe key={mapOffice.id} title={`Map of our ${mapOffice.city} office`} src={mapsEmbed(mapOffice)}
                  className="block w-full h-56" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>
              </div>
              <a href={mapsLink(mapOffice)} target="_blank" rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: '#6366f1' }}>
                <ExternalLink size={12}/> Open {mapOffice.city} office in Google Maps
              </a>
            </Card>

            <Card>
              <div className="flex items-center gap-2 mb-3">
                <Clock size={15} style={{ color: '#06b6d4' }}/>
                <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>Support hours</h3>
              </div>
              <ul className="text-sm space-y-1.5" style={{ color: 'var(--text-secondary)' }}>
                <li className="flex justify-between gap-4"><span>Sales</span><span className="text-right">Mon–Fri · 9am–6pm PT</span></li>
                <li className="flex justify-between gap-4"><span>Support</span><span className="text-right">24 × 7 (Enterprise)</span></li>
                <li className="flex justify-between gap-4"><span>Community</span><span className="text-right">Best-effort</span></li>
              </ul>
            </Card>

            <Card>
              <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>Follow us</p>
              <div className="flex gap-2">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer noopener"
                    aria-label={s.label}
                    className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-secondary)',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(99,102,241,0.5)'
                      ;(e.currentTarget as HTMLAnchorElement).style.color = '#6366f1'
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border)'
                      ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)'
                    }}>
                    <s.icon size={16}/>
                  </a>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Shared input styles */}
      <style>{`
        .cf-input {
          width: 100%;
          padding: 10px 14px;
          border-radius: 12px;
          background: var(--surface);
          border: 1px solid var(--border);
          color: var(--text-primary);
          font-size: 14px;
          outline: none;
          transition: border-color .15s, box-shadow .15s;
        }
        .cf-input::placeholder { color: var(--text-muted); }
        /* 16px on phones stops iOS Safari zooming the page when a field is focused */
        @media (max-width: 639px) { .cf-input { font-size: 16px; } }
        .cf-input:focus {
          border-color: rgba(99,102,241,0.5);
          box-shadow: 0 0 0 3px rgba(99,102,241,0.12);
        }
      `}</style>
    </div>
  )
}

function Field({ label, error, children }: {
  label: string; error?: string; children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold mb-1.5 block"
        style={{ color: 'var(--text-secondary)' }}>{label}</span>
      {children}
      {error && (
        <span className="text-[11px] mt-1 block" style={{ color: '#ef4444' }}>{error}</span>
      )}
    </label>
  )
}
