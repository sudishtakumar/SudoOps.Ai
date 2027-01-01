import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles, User, Building2, LayoutGrid, Briefcase, GraduationCap,
  Cloud, GitBranch, Settings, ArrowRight, ArrowLeft, Check, CheckCircle2,
  Zap, MapPin, Mail, Sun, Moon, Bell, BellOff, X,
} from 'lucide-react'

/* ═════════════════════════════════════════════
   ONBOARDING — 9-step wizard
   Welcome → Profile → Organization → Workspace →
   Role → Skill Assessment → Cloud → Git → Personalization
   State persists to localStorage under 'sudoops-onboarding'.
   ═════════════════════════════════════════════ */

type StepKey =
  | 'welcome' | 'profile' | 'organization' | 'workspace' | 'role'
  | 'skills'  | 'cloud'   | 'git'          | 'personalization'

const steps: { key: StepKey; label: string; short: string; icon: typeof Sparkles }[] = [
  { key: 'welcome',         label: 'Welcome',           short: 'Welcome',        icon: Sparkles },
  { key: 'profile',         label: 'Profile',           short: 'Profile',        icon: User },
  { key: 'organization',    label: 'Organization',      short: 'Org',            icon: Building2 },
  { key: 'workspace',       label: 'Workspace',         short: 'Workspace',      icon: LayoutGrid },
  { key: 'role',            label: 'Role',              short: 'Role',           icon: Briefcase },
  { key: 'skills',          label: 'Skill Assessment',  short: 'Skills',         icon: GraduationCap },
  { key: 'cloud',           label: 'Cloud Provider',    short: 'Cloud',          icon: Cloud },
  { key: 'git',             label: 'Git Provider',      short: 'Git',            icon: GitBranch },
  { key: 'personalization', label: 'Personalization',   short: 'Personalize',    icon: Settings },
]

type State = {
  profile: { fullName: string; title: string; timezone: string; bio: string; avatar: string }
  organization: { name: string; size: string; industry: string; website: string }
  workspace: { name: string; description: string; invites: string[] }
  role: string
  skills: Record<string, 'beginner' | 'intermediate' | 'expert'>
  cloud: string[]
  git: string[]
  personalization: { theme: 'light' | 'dark'; notifications: boolean; tour: boolean; digest: 'daily' | 'weekly' | 'off' }
}

const DEFAULT: State = {
  profile: { fullName: '', title: '', timezone: 'UTC+05:30 Kolkata', bio: '', avatar: '' },
  organization: { name: '', size: '', industry: '', website: '' },
  workspace: { name: '', description: '', invites: [] },
  role: '',
  skills: {},
  cloud: [],
  git: [],
  personalization: { theme: 'light', notifications: true, tour: true, digest: 'weekly' },
}

// ═════════ Reusable UI atoms ═════════

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block mb-4">
      <span className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>{label}</span>
      {children}
      {hint && <span className="block text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>{hint}</span>}
    </label>
  )
}

const inputStyle: React.CSSProperties = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  color: 'var(--text-primary)',
}

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props}
    className={`w-full px-3.5 py-2.5 rounded-xl text-base sm:text-sm outline-none focus:border-indigo-400 transition-colors ${props.className ?? ''}`}
    style={{ ...inputStyle, ...(props.style ?? {}) }}/>
}

function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props}
    className={`w-full px-3.5 py-2.5 rounded-xl text-base sm:text-sm outline-none resize-none focus:border-indigo-400 transition-colors ${props.className ?? ''}`}
    style={{ ...inputStyle, ...(props.style ?? {}) }}/>
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props}
    className={`w-full px-3.5 py-2.5 rounded-xl text-base sm:text-sm outline-none focus:border-indigo-400 transition-colors ${props.className ?? ''}`}
    style={{ ...inputStyle, ...(props.style ?? {}) }}/>
}

function OptionCard({ selected, onClick, icon, title, desc, badge, disabled = false }: {
  selected: boolean; onClick: () => void; icon: React.ReactNode; title: string; desc?: string; badge?: string; disabled?: boolean
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className="w-full text-left rounded-2xl p-4 transition-all group disabled:opacity-40 disabled:cursor-not-allowed"
      style={{
        background: selected ? 'linear-gradient(135deg, rgba(99,102,241,.08), rgba(6,182,212,.05))' : 'var(--surface)',
        border: `1.5px solid ${selected ? 'rgba(99,102,241,.5)' : 'var(--border)'}`,
        boxShadow: selected ? '0 4px 20px rgba(99,102,241,.15)' : '0 1px 3px rgba(0,0,0,.03)',
      }}>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
          style={{
            background: selected ? 'rgba(99,102,241,.15)' : 'var(--surface-2)',
            border: `1px solid ${selected ? 'rgba(99,102,241,.35)' : 'var(--border)'}`,
            color: selected ? '#6366f1' : 'var(--text-secondary)',
          }}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</p>
            {badge && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                style={{ background: 'rgba(16,185,129,.15)', color: '#10b981' }}>{badge}</span>
            )}
          </div>
          {desc && <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{desc}</p>}
        </div>
        {selected && (
          <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: '#6366f1', color: 'white' }}>
            <Check size={12} strokeWidth={3}/>
          </div>
        )}
      </div>
    </button>
  )
}

// ═════════ Step content components ═════════

function WelcomeStep({ next, name }: { next: () => void; name: string }) {
  return (
    <div className="text-center max-w-xl mx-auto py-6">
      <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-6"
        style={{ background: 'linear-gradient(135deg,#6366f1,#06b6d4)', boxShadow: '0 12px 40px rgba(99,102,241,.35)' }}>
        <Sparkles size={26} className="text-white"/>
      </div>
      <h1 className="text-3xl font-extrabold mb-3" style={{ color: 'var(--text-primary)' }}>
        Welcome{name ? `, ${name.split(' ')[0]}` : ''} <span className="gradient-text-warm">to SudoOps AI</span>
      </h1>
      <p className="text-base mb-8 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        Let's get your workspace set up in about <span className="font-semibold">2 minutes</span>.
        We'll tailor your agents, dashboards, and integrations to how you work.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        {[
          { icon: Zap,        label: 'Personalised setup',   desc: 'Tuned to your stack' },
          { icon: Building2,  label: 'Instant workspace',    desc: 'Ready in seconds' },
          { icon: Sparkles,   label: 'Smart defaults',       desc: 'Change any time' },
        ].map(({ icon: I, label, desc }) => (
          <div key={label} className="rounded-2xl p-4 text-left flex items-start gap-3 sm:block"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <I size={16} className="flex-shrink-0 mt-px sm:mt-0 sm:mb-2" style={{ color: '#6366f1' }}/>
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{label}</p>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{desc}</p>
            </div>
          </div>
        ))}
      </div>
      <button onClick={next} className="btn-primary !px-8 !py-3.5 !text-base mx-auto">
        Let's get started <ArrowRight size={16}/>
      </button>
    </div>
  )
}

function ProfileStep({ state, set }: { state: State; set: (u: (s: State) => State) => void }) {
  const p = state.profile
  const initials = p.fullName ? p.fullName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() : 'SY'
  return (
    <div>
      <StepTitle title="Tell us about you" subtitle="This is how you'll appear across SudoOps AI."/>
      <div className="flex items-center gap-4 sm:gap-5 mb-6 p-4 sm:p-5 rounded-2xl"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="w-16 h-16 flex-shrink-0 rounded-full flex items-center justify-center text-xl font-extrabold text-white"
          style={{ background: 'linear-gradient(135deg,#6366f1,#06b6d4)' }}>
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Profile picture</p>
          <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>We generate initials by default — upload later from Account settings.</p>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-x-5">
        <Field label="Full name">
          <TextInput value={p.fullName} placeholder="Jane Doe"
            onChange={e => set(s => ({ ...s, profile: { ...s.profile, fullName: e.target.value } }))}/>
        </Field>
        <Field label="Job title">
          <TextInput value={p.title} placeholder="Platform Engineer"
            onChange={e => set(s => ({ ...s, profile: { ...s.profile, title: e.target.value } }))}/>
        </Field>
        <Field label="Timezone">
          <Select value={p.timezone}
            onChange={e => set(s => ({ ...s, profile: { ...s.profile, timezone: e.target.value } }))}>
            <option>UTC−08:00 Pacific</option>
            <option>UTC−05:00 Eastern</option>
            <option>UTC+00:00 UTC</option>
            <option>UTC+01:00 CET</option>
            <option>UTC+05:30 Kolkata</option>
            <option>UTC+08:00 Singapore</option>
            <option>UTC+09:00 Tokyo</option>
          </Select>
        </Field>
        <Field label="What are you working on?" hint="Optional — we'll use this to surface relevant guides.">
          <TextInput value={p.bio} placeholder="Building an internal developer platform"
            onChange={e => set(s => ({ ...s, profile: { ...s.profile, bio: e.target.value } }))}/>
        </Field>
      </div>
    </div>
  )
}

function OrganizationStep({ state, set }: { state: State; set: (u: (s: State) => State) => void }) {
  const o = state.organization
  return (
    <div>
      <StepTitle title="Your organization" subtitle="Helps us configure the right defaults for your team."/>
      <div className="grid md:grid-cols-2 gap-x-5">
        <Field label="Organization name">
          <TextInput value={o.name} placeholder="Acme Engineering"
            onChange={e => set(s => ({ ...s, organization: { ...s.organization, name: e.target.value } }))}/>
        </Field>
        <Field label="Website">
          <TextInput value={o.website} placeholder="https://acme.com" type="url"
            onChange={e => set(s => ({ ...s, organization: { ...s.organization, website: e.target.value } }))}/>
        </Field>
      </div>
      <div className="mb-5">
        <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Team size</p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {['1–10', '11–50', '51–200', '201–1000', '1000+'].map(sz => (
            <button key={sz} type="button"
              onClick={() => set(s => ({ ...s, organization: { ...s.organization, size: sz } }))}
              className="py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{
                background: o.size === sz ? 'rgba(99,102,241,.12)' : 'var(--surface)',
                color: o.size === sz ? '#6366f1' : 'var(--text-secondary)',
                border: `1.5px solid ${o.size === sz ? 'rgba(99,102,241,.5)' : 'var(--border)'}`,
              }}>
              {sz}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Industry</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {['SaaS', 'FinTech', 'Healthcare', 'Retail', 'Gaming', 'Enterprise', 'Government', 'Other'].map(ind => (
            <button key={ind} type="button"
              onClick={() => set(s => ({ ...s, organization: { ...s.organization, industry: ind } }))}
              className="py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{
                background: o.industry === ind ? 'rgba(6,182,212,.12)' : 'var(--surface)',
                color: o.industry === ind ? '#06b6d4' : 'var(--text-secondary)',
                border: `1.5px solid ${o.industry === ind ? 'rgba(6,182,212,.5)' : 'var(--border)'}`,
              }}>
              {ind}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function WorkspaceStep({ state, set }: { state: State; set: (u: (s: State) => State) => void }) {
  const w = state.workspace
  const [invite, setInvite] = useState('')
  const addInvite = () => {
    const e = invite.trim()
    if (!e || !e.includes('@') || w.invites.includes(e)) return
    set(s => ({ ...s, workspace: { ...s.workspace, invites: [...s.workspace.invites, e] } }))
    setInvite('')
  }
  const removeInvite = (email: string) =>
    set(s => ({ ...s, workspace: { ...s.workspace, invites: s.workspace.invites.filter(x => x !== email) } }))
  return (
    <div>
      <StepTitle title="Create your workspace" subtitle="One workspace = one place for your team's projects, agents, and pipelines."/>
      <Field label="Workspace name">
        <TextInput value={w.name} placeholder="Platform Team"
          onChange={e => set(s => ({ ...s, workspace: { ...s.workspace, name: e.target.value } }))}/>
      </Field>
      <Field label="What will you build here?" hint="One sentence works — you can change this later.">
        <TextArea value={w.description} rows={2} className="min-h-24 sm:min-h-0" placeholder="Autonomous CI/CD, cloud governance, and observability agents for our microservices."
          onChange={e => set(s => ({ ...s, workspace: { ...s.workspace, description: e.target.value } }))}/>
      </Field>
      <Field label="Invite teammates" hint="Send workspace invites — optional and easy to add later.">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}/>
            <TextInput value={invite} placeholder="teammate@company.com" type="email"
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addInvite())}
              onChange={e => setInvite(e.target.value)}
              style={{ paddingLeft: '2.25rem' }}/>
          </div>
          <button type="button" onClick={addInvite}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
            style={{ background: 'linear-gradient(135deg,#6366f1,#06b6d4)' }}>
            Add
          </button>
        </div>
      </Field>
      {w.invites.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {w.invites.map(email => (
            <span key={email} className="inline-flex items-center gap-2 max-w-full pl-3 pr-1 py-1 rounded-full text-xs font-medium"
              style={{ background: 'rgba(99,102,241,.1)', color: '#4f46e5', border: '1px solid rgba(99,102,241,.25)' }}>
              <span className="min-w-0 break-all">{email}</span>
              <button onClick={() => removeInvite(email)} aria-label={`Remove ${email}`}
                className="w-5 h-5 flex-shrink-0 rounded-full flex items-center justify-center hover:bg-white/50 transition-colors">
                <X size={11}/>
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function RoleStep({ state, set }: { state: State; set: (u: (s: State) => State) => void }) {
  const roles = [
    { key: 'developer',     label: 'Software Engineer', desc: 'You write code and ship features',        badge: '' },
    { key: 'devops',        label: 'DevOps / SRE',      desc: 'You own the pipelines, infra, and uptime', badge: 'Popular' },
    { key: 'platform',      label: 'Platform Engineer', desc: 'You build internal developer platforms',   badge: '' },
    { key: 'security',      label: 'Security Engineer', desc: 'You own DevSecOps and compliance',        badge: '' },
    { key: 'data',          label: 'Data / ML Engineer',desc: 'You build data or ML pipelines',           badge: '' },
    { key: 'manager',       label: 'Engineering Manager', desc: 'You lead a team and unblock delivery',   badge: '' },
    { key: 'architect',     label: 'Architect',         desc: 'You design systems and set standards',     badge: '' },
    { key: 'other',         label: 'Other',             desc: 'Something else — tell us later',           badge: '' },
  ]
  return (
    <div>
      <StepTitle title="What's your role?" subtitle="We'll pre-select the right agents and dashboards for you."/>
      <div className="grid md:grid-cols-2 gap-3">
        {roles.map(r => (
          <OptionCard key={r.key}
            selected={state.role === r.key}
            onClick={() => set(s => ({ ...s, role: r.key }))}
            icon={<Briefcase size={17}/>}
            title={r.label} desc={r.desc} badge={r.badge}/>
        ))}
      </div>
    </div>
  )
}

function SkillsStep({ state, set }: { state: State; set: (u: (s: State) => State) => void }) {
  const areas = ['CI/CD', 'Kubernetes', 'Terraform', 'AWS', 'GCP', 'Azure', 'Security', 'Observability']
  const levels: Array<'beginner' | 'intermediate' | 'expert'> = ['beginner', 'intermediate', 'expert']
  const levelColor: Record<string, string> = { beginner: '#f59e0b', intermediate: '#06b6d4', expert: '#10b981' }
  return (
    <div>
      <StepTitle title="Skill assessment"
        subtitle="Rate yourself in each area so we can pick the right courses and defaults. Skip any that don't apply."/>
      <div className="space-y-3">
        {areas.map(area => {
          const val = state.skills[area]
          return (
            <div key={area} className="grid grid-cols-1 sm:grid-cols-[1fr_auto] sm:items-center gap-3 sm:gap-4 p-4 rounded-2xl"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{area}</span>
              <div className="grid grid-cols-3 sm:flex gap-1.5">
                {levels.map(lvl => {
                  const on = val === lvl
                  return (
                    <button key={lvl} type="button"
                      onClick={() => set(s => ({ ...s, skills: { ...s.skills, [area]: lvl } }))}
                      className="px-1 sm:px-3 py-2.5 sm:py-1.5 rounded-lg text-xs font-semibold capitalize transition-all"
                      style={{
                        background: on ? `${levelColor[lvl]}18` : 'transparent',
                        color: on ? levelColor[lvl] : 'var(--text-muted)',
                        border: `1px solid ${on ? levelColor[lvl] + '50' : 'var(--border)'}`,
                      }}>
                      {lvl}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function CloudStep({ state, set }: { state: State; set: (u: (s: State) => State) => void }) {
  const providers = [
    { key: 'aws',   label: 'AWS',           desc: 'Amazon Web Services — 200+ services',       icon: '☁️' },
    { key: 'gcp',   label: 'Google Cloud',  desc: 'GCP — great for data and ML workloads',     icon: '🌐' },
    { key: 'azure', label: 'Azure',         desc: 'Microsoft Azure — deep enterprise fit',     icon: '⛅' },
    { key: 'oci',   label: 'Oracle Cloud',  desc: 'OCI — specialised enterprise workloads',    icon: '🏛️' },
    { key: 'do',    label: 'DigitalOcean',  desc: 'Simple, developer-friendly infrastructure', icon: '💧' },
    { key: 'onprem',label: 'On-premise',    desc: 'Bare-metal or private-cloud only',          icon: '🏢' },
  ]
  const toggle = (k: string) =>
    set(s => ({ ...s, cloud: s.cloud.includes(k) ? s.cloud.filter(x => x !== k) : [...s.cloud, k] }))
  return (
    <div>
      <StepTitle title="Which clouds do you use?" subtitle="Select all that apply — we'll only surface integrations for these."/>
      <div className="grid md:grid-cols-2 gap-3">
        {providers.map(p => (
          <OptionCard key={p.key}
            selected={state.cloud.includes(p.key)}
            onClick={() => toggle(p.key)}
            icon={<span className="text-xl leading-none">{p.icon}</span>}
            title={p.label} desc={p.desc}/>
        ))}
      </div>
    </div>
  )
}

function GitStep({ state, set }: { state: State; set: (u: (s: State) => State) => void }) {
  const providers = [
    { key: 'github',    label: 'GitHub',           desc: 'GitHub.com or GitHub Enterprise',      icon: '🐙' },
    { key: 'gitlab',    label: 'GitLab',           desc: 'GitLab.com or self-hosted GitLab',     icon: '🦊' },
    { key: 'bitbucket', label: 'Bitbucket',        desc: 'Atlassian Bitbucket Cloud',            icon: '🪣' },
    { key: 'azdo',      label: 'Azure DevOps',     desc: 'Microsoft Azure Repos',                icon: '🅰️' },
    { key: 'gitea',     label: 'Gitea / Codeberg', desc: 'Self-hosted Gitea instances',          icon: '🍵' },
  ]
  const toggle = (k: string) =>
    set(s => ({ ...s, git: s.git.includes(k) ? s.git.filter(x => x !== k) : [...s.git, k] }))
  return (
    <div>
      <StepTitle title="Where is your code?" subtitle="Select the Git providers we should connect to your workspace."/>
      <div className="grid md:grid-cols-2 gap-3">
        {providers.map(p => (
          <OptionCard key={p.key}
            selected={state.git.includes(p.key)}
            onClick={() => toggle(p.key)}
            icon={<span className="text-xl leading-none">{p.icon}</span>}
            title={p.label} desc={p.desc}/>
        ))}
      </div>
      <p className="mt-5 text-xs" style={{ color: 'var(--text-muted)' }}>
        You'll authorize OAuth for each provider after onboarding — no keys needed now.
      </p>
    </div>
  )
}

function PersonalizationStep({ state, set }: { state: State; set: (u: (s: State) => State) => void }) {
  const p = state.personalization
  return (
    <div>
      <StepTitle title="Personalize your experience" subtitle="Small tweaks that make a big difference. Change any of these later."/>

      {/* Theme */}
      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Theme</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        <OptionCard selected={p.theme === 'light'}
          onClick={() => set(s => ({ ...s, personalization: { ...s.personalization, theme: 'light' } }))}
          icon={<Sun size={17}/>} title="Light" desc="Bright, high-contrast"/>
        <OptionCard selected={p.theme === 'dark'}
          onClick={() => set(s => ({ ...s, personalization: { ...s.personalization, theme: 'dark' } }))}
          icon={<Moon size={17}/>} title="Dark" desc="Easy on the eyes"/>
      </div>

      {/* Notifications */}
      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Notifications</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        <OptionCard selected={p.notifications}
          onClick={() => set(s => ({ ...s, personalization: { ...s.personalization, notifications: true } }))}
          icon={<Bell size={17}/>} title="On" desc="Ship alerts, incidents, mentions"/>
        <OptionCard selected={!p.notifications}
          onClick={() => set(s => ({ ...s, personalization: { ...s.personalization, notifications: false } }))}
          icon={<BellOff size={17}/>} title="Off" desc="Silence everything — visit inbox manually"/>
      </div>

      {/* Digest */}
      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Email digest</p>
      <div className="grid grid-cols-3 gap-3 mb-6">
        {(['daily', 'weekly', 'off'] as const).map(d => (
          <button key={d} type="button"
            onClick={() => set(s => ({ ...s, personalization: { ...s.personalization, digest: d } }))}
            className="py-2.5 rounded-xl text-sm font-semibold capitalize transition-all"
            style={{
              background: p.digest === d ? 'rgba(99,102,241,.12)' : 'var(--surface)',
              color: p.digest === d ? '#6366f1' : 'var(--text-secondary)',
              border: `1.5px solid ${p.digest === d ? 'rgba(99,102,241,.5)' : 'var(--border)'}`,
            }}>
            {d === 'off' ? 'None' : d}
          </button>
        ))}
      </div>

      {/* Guided tour */}
      <div className="p-4 rounded-2xl flex items-center gap-4"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(99,102,241,.12)', color: '#6366f1' }}>
          <MapPin size={17}/>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Guided product tour</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Show a 3-minute tour when you first open the platform.</p>
        </div>
        <button type="button"
          onClick={() => set(s => ({ ...s, personalization: { ...s.personalization, tour: !s.personalization.tour } }))}
          aria-label="Guided product tour" aria-pressed={p.tour}
          className="w-11 h-6 flex-shrink-0 rounded-full relative transition-colors"
          style={{ background: p.tour ? '#6366f1' : 'var(--border)' }}>
          <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all"
            style={{ left: p.tour ? '22px' : '2px', boxShadow: '0 2px 4px rgba(0,0,0,.15)' }}/>
        </button>
      </div>
    </div>
  )
}

function StepTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-extrabold mb-1.5" style={{ color: 'var(--text-primary)' }}>{title}</h2>
      {subtitle && <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{subtitle}</p>}
    </div>
  )
}

// ═════════ Main page ═════════

export default function Onboarding() {
  const navigate = useNavigate()
  const [stepIdx, setStepIdx] = useState(0)
  const [state, setState] = useState<State>(() => {
    try {
      const saved = localStorage.getItem('sudoops-onboarding')
      return saved ? { ...DEFAULT, ...JSON.parse(saved) } : DEFAULT
    } catch { return DEFAULT }
  })

  useEffect(() => {
    localStorage.setItem('sudoops-onboarding', JSON.stringify(state))
  }, [state])

  const active = steps[stepIdx].key
  const isFirst = stepIdx === 0
  const isLast = stepIdx === steps.length - 1

  // Step-level validation (soft — just controls next button state)
  const canProceed = (() => {
    switch (active) {
      case 'profile':      return state.profile.fullName.trim().length > 1
      case 'organization': return state.organization.name.trim().length > 1 && !!state.organization.size
      case 'workspace':    return state.workspace.name.trim().length > 1
      case 'role':         return !!state.role
      case 'cloud':        return state.cloud.length > 0
      case 'git':          return state.git.length > 0
      default:             return true
    }
  })()

  const next = () => {
    if (isLast) return finish()
    setStepIdx(i => Math.min(i + 1, steps.length - 1))
  }
  const back = () => setStepIdx(i => Math.max(i - 1, 0))
  const skip = () => next()

  const finish = () => {
    // Apply theme + mark complete
    if (state.personalization.theme === 'dark') document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
    localStorage.setItem('sudoops-onboarded', 'true')
    navigate('/platform')
  }

  const StepComponent = () => {
    switch (active) {
      case 'welcome':         return <WelcomeStep next={next} name={state.profile.fullName}/>
      case 'profile':         return <ProfileStep state={state} set={setState}/>
      case 'organization':    return <OrganizationStep state={state} set={setState}/>
      case 'workspace':       return <WorkspaceStep state={state} set={setState}/>
      case 'role':            return <RoleStep state={state} set={setState}/>
      case 'skills':          return <SkillsStep state={state} set={setState}/>
      case 'cloud':           return <CloudStep state={state} set={setState}/>
      case 'git':             return <GitStep state={state} set={setState}/>
      case 'personalization': return <PersonalizationStep state={state} set={setState}/>
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>

      {/* Header */}
      <header className="px-4 sm:px-6 py-4 flex items-center justify-between gap-4"
        style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[10px] flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#6366f1,#06b6d4)', boxShadow: '0 4px 14px rgba(99,102,241,.4)' }}>
            <Zap size={14} className="text-white" strokeWidth={2.5}/>
          </div>
          <span className="font-bold text-[15px] tracking-tight gradient-text">SudoOps AI</span>
        </div>
        <button onClick={finish} className="py-2 text-xs font-semibold hover:opacity-70 transition-opacity"
          style={{ color: 'var(--text-muted)' }}>
          Skip onboarding for now
        </button>
      </header>

      {/* Stepper */}
      <div className="px-4 sm:px-6 pt-5 sm:pt-6 pb-2">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center sm:gap-1">
            {steps.map((s, i) => {
              const done = i < stepIdx
              const current = i === stepIdx
              const clickable = i <= stepIdx || done
              const Icon = s.icon
              return (
                <div key={s.key} className="flex items-center flex-1 last:flex-initial min-w-0">
                  <button type="button" onClick={() => clickable && setStepIdx(i)}
                    disabled={!clickable} aria-label={s.label} aria-current={current ? 'step' : undefined}
                    className="flex flex-col items-center gap-1.5 group flex-shrink-0"
                    style={{ cursor: clickable ? 'pointer' : 'not-allowed' }}>
                    <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all"
                      style={{
                        background: done ? 'linear-gradient(135deg,#6366f1,#06b6d4)'
                                  : current ? 'var(--surface)'
                                  : 'var(--surface-2)',
                        border: `2px solid ${current ? '#6366f1' : done ? 'transparent' : 'var(--border)'}`,
                        color: done ? '#ffffff' : current ? '#6366f1' : 'var(--text-muted)',
                        boxShadow: current ? '0 0 0 4px rgba(99,102,241,.12)' : 'none',
                      }}>
                      {done ? <Check size={15} strokeWidth={3}/> : <Icon size={14}/>}
                    </div>
                    <span className="text-[10px] font-semibold hidden sm:block"
                      style={{ color: current ? '#6366f1' : done ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                      {s.short}
                    </span>
                  </button>
                  {i < steps.length - 1 && (
                    <div className="flex-1 min-w-0 h-[2px] mx-0.5 sm:mx-2 rounded-full"
                      style={{ background: i < stepIdx ? 'linear-gradient(90deg,#6366f1,#06b6d4)' : 'var(--border)' }}/>
                  )}
                </div>
              )
            })}
          </div>
          <p className="sm:hidden mt-3 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
            Step {stepIdx + 1} of {steps.length} ·{' '}
            <span className="font-semibold" style={{ color: '#6366f1' }}>{steps[stepIdx].label}</span>
          </p>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 px-4 sm:px-6 py-6 sm:py-8">
        <div className="max-w-3xl mx-auto">
          <div className="rounded-3xl p-5 sm:p-8 md:p-10"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 4px 24px rgba(0,0,0,.04)' }}>
            <StepComponent/>
          </div>
        </div>
      </main>

      {/* Footer nav */}
      {active !== 'welcome' && (
        <footer className="px-4 sm:px-6 py-4 sm:py-5"
          style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-3 sm:gap-4">
            <button onClick={back} disabled={isFirst}
              className="btn-ghost !py-2.5 !px-5 !text-[13px] disabled:opacity-40 disabled:cursor-not-allowed">
              <ArrowLeft size={13}/> Back
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>Step {stepIdx + 1}</span>
              <span>of {steps.length}</span>
            </div>
            <div className="flex items-center gap-2">
              {!isLast && (
                <button onClick={skip} className="text-xs font-semibold px-3 py-2.5 hover:opacity-70 transition-opacity"
                  style={{ color: 'var(--text-muted)' }}>Skip</button>
              )}
              <button onClick={next} disabled={!canProceed}
                className="btn-primary !py-2.5 !px-5 !text-[13px] whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none">
                {isLast ? <>Finish & Enter Platform <CheckCircle2 size={14}/></> : <>Continue <ArrowRight size={13}/></>}
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}
