import { Link } from 'react-router-dom'
import {
  ArrowRight, Bot, GitBranch, Shield, Zap, Cloud,
  Server, BookOpen, FlaskConical, Award, FileText,
  AlertCircle, Users, ChevronRight, Cpu, Globe, Database, Code2,
  Layers, Eye, Wrench, GraduationCap, Search, Play,
  Rocket, ServerCog, Briefcase, ShoppingCart, HeartPulse, Pill, Landmark, Building2, Puzzle,
} from 'lucide-react'
import InfinityLoop from '@/components/ui/InfinityLoop'
import SDLCDiagram from '@/components/ui/SDLCDiagram'
import Typewriter from '@/components/ui/Typewriter'
import StorySlider from '@/components/home/StorySlider'
import JustLaunched from '@/components/home/JustLaunched'
import { useGetStartedPath } from '@/hooks/useAuth'

const platformAreas = [
  { icon: Bot, label: 'AI Agents', color: '#6366f1' },
  { icon: GitBranch, label: 'DevOps', color: '#06b6d4' },
  { icon: Cloud, label: 'Cloud', color: '#10b981' },
  { icon: Layers, label: 'Architecture', color: '#f59e0b' },
  { icon: Search, label: 'Research', color: '#a855f7' },
  { icon: Code2, label: 'Development', color: '#f97316' },
  { icon: Shield, label: 'Security', color: '#ef4444' },
  { icon: Eye, label: 'Observability', color: '#0ea5e9' },
]

const agents = [
  { name: 'DevOps Agent', desc: 'Automates CI/CD, pipeline management, release orchestration, and deployment strategies end-to-end.', icon: GitBranch, color: '#06b6d4', tags: ['CI/CD', 'Releases', 'Rollbacks'] },
  { name: 'Cloud Agent', desc: 'Provisions, optimises, and governs multi-cloud infra across AWS, GCP, and Azure autonomously.', icon: Cloud, color: '#10b981', tags: ['AWS', 'GCP', 'Azure'] },
  { name: 'Kubernetes Agent', desc: 'Manages cluster lifecycle, workload scheduling, autoscaling, and Helm chart deployments.', icon: Server, color: '#6366f1', tags: ['Helm', 'Autoscaling', 'RBAC'] },
  { name: 'Terraform Agent', desc: 'Writes, validates, and applies Terraform plans with drift detection and compliance checks.', icon: Database, color: '#f59e0b', tags: ['IaC', 'Drift', 'Compliance'] },
  { name: 'Security Agent', desc: 'Runs SAST, DAST, secret scanning, CVE triage, and automated remediation continuously.', icon: Shield, color: '#ef4444', tags: ['SAST', 'Secrets', 'CVE'] },
  { name: 'Research Agent', desc: 'Synthesises engineering research, technical reports, and architectural recommendations on demand.', icon: Search, color: '#a855f7', tags: ['Research', 'Synthesis', 'Reports'] },
]

const howItWorks = [
  { step: 'Ask', desc: 'Describe your goal in natural language', color: '#6366f1' },
  { step: 'Plan', desc: 'Agent generates an execution plan', color: '#818cf8' },
  { step: 'Build', desc: 'Code, infra, and config created', color: '#06b6d4' },
  { step: 'Test', desc: 'Automated tests and validations run', color: '#10b981' },
  { step: 'Secure', desc: 'Security scans and policy checks', color: '#f59e0b' },
  { step: 'Deploy', desc: 'Zero-touch production release', color: '#f97316' },
  { step: 'Monitor', desc: 'Real-time observability enabled', color: '#ef4444' },
  { step: 'Optimize', desc: 'Continuous learning and improvement', color: '#a855f7' },
]

const solutions = [
  { title: 'Business Management', desc: 'Streamline operations with ERP, workflow automation, and AI-assisted decision support built around how your business runs.', icon: Briefcase, color: '#6366f1' },
  { title: 'E-commerce', desc: 'End-to-end storefronts, payment integrations, and inventory systems that scale from launch to peak traffic.', icon: ShoppingCart, color: '#f59e0b' },
  { title: 'Healthcare', desc: 'Secure, compliant platforms for patient records, telehealth, and clinical workflows engineered for healthcare teams.', icon: HeartPulse, color: '#ef4444' },
  { title: 'Pharmacy', desc: 'Inventory, prescription, and compliance systems purpose-built for pharmacies and drug supply chains.', icon: Pill, color: '#10b981' },
  { title: 'Finance', desc: 'Resilient platforms for payments, ledgers, and reporting, built with the controls financial teams need.', icon: Landmark, color: '#0ea5e9' },
  { title: 'Enterprise Applications', desc: 'Internal tools and large-scale systems that integrate with your existing enterprise stack.', icon: Building2, color: '#a855f7' },
  { title: 'Custom Industry Solutions', desc: 'Don’t see your industry? We design and build bespoke software for workflows unique to your business.', icon: Puzzle, color: '#818cf8' },
]

const services = [
  { title: 'Software & SaaS Development', icon: Code2, color: '#f97316' },
  { title: 'AI Agents & Automation', icon: Bot, color: '#6366f1' },
  { title: 'Cloud Infrastructure', icon: Cloud, color: '#10b981' },
  { title: 'DevOps & CI/CD', icon: GitBranch, color: '#06b6d4' },
  { title: 'Deployment', icon: Rocket, color: '#f59e0b' },
  { title: 'Monitoring', icon: Eye, color: '#0ea5e9' },
  { title: 'Managed Services', icon: ServerCog, color: '#a855f7' },
]

const archItems = [
  { title: 'AI-Generated Architecture', desc: 'Agents design system architecture from requirements using proven cloud-native patterns.', icon: Cpu },
  { title: 'Microservices', desc: 'Automated service decomposition, API design, and inter-service communication blueprints.', icon: Globe },
  { title: 'Cloud Architecture', desc: 'Multi-region, highly-available cloud designs with cost and performance optimisation built in.', icon: Cloud },
  { title: 'Architecture Diagrams', desc: 'Auto-generated C4, sequence, and infrastructure diagrams kept in sync with your codebase.', icon: Layers },
]

const academyItems = [
  { label: 'Courses', icon: BookOpen, count: '120+', desc: 'Structured AI & DevOps curricula' },
  { label: 'AI Tutor', icon: Bot, count: '24/7', desc: 'Personalised learning assistant' },
  { label: 'Hands-on Labs', icon: FlaskConical, count: '80+', desc: 'Real sandboxed environments' },
  { label: 'Certifications', icon: Award, count: '12', desc: 'Industry-recognised credentials' },
  { label: 'Learning Paths', icon: GraduationCap, count: '15', desc: 'Role-based guided tracks' },
]

const researchItems = [
  { title: 'AI Research', desc: 'Latest findings on agentic systems, LLM-driven engineering, and autonomous code generation.', icon: Bot, color: '#6366f1' },
  { title: 'Engineering Research', desc: 'Deep-dives into distributed systems, resilience patterns, and platform engineering practices.', icon: Wrench, color: '#06b6d4' },
  { title: 'Technical Reports', desc: 'Benchmarks, case analyses, and performance studies across cloud and DevOps toolchains.', icon: FileText, color: '#10b981' },
  { title: 'Knowledge Base', desc: 'Curated engineering knowledge from open-source contributions, RFCs, and industry standards.', icon: Database, color: '#f59e0b' },
]

const securityItems = [
  { label: 'RBAC', icon: Users, desc: 'Fine-grained role-based access control' },
  { label: 'Approval Workflows', icon: Shield, desc: 'Human-in-the-loop for critical ops' },
  { label: 'Audit Logs', icon: FileText, desc: 'Tamper-proof full audit trail' },
  { label: 'Security Scanning', icon: Shield, desc: 'SAST, DAST, and CVE triage' },
  { label: 'Monitoring', icon: Eye, desc: 'Unified observability across services' },
  { label: 'Incident Response', icon: AlertCircle, desc: 'Automated runbooks and escalation' },
]

const useCases = [
  { company: 'Global FinTech', outcome: '10x faster deployments', detail: 'Reduced deploy time from 2 hours to 12 minutes using AI agents across 40+ microservices.', tag: 'DevOps Automation' },
  { company: 'Healthcare Platform', outcome: 'Zero compliance gaps', detail: 'Security agents eliminated manual audit prep — SOC 2 Type II achieved in 60 days.', tag: 'DevSecOps' },
  { company: 'E-commerce Scale-up', outcome: '$2M cloud savings', detail: 'Cloud agents identified and eliminated waste, right-sizing 300 EC2 instances automatically.', tag: 'Cloud Engineering' },
]

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="section-label">{children}</p>
}
function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="text-3xl font-bold text-neutral-900 dark:text-neutral-100 dark:text-neutral-100">{children}</h2>
}

export default function Home() {
  const getStarted = useGetStartedPath()
  return (
    <div className="pt-[62px] bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 dark:text-neutral-100">

      {/* ── HERO ── */}
      <section className="relative min-h-[94vh] flex items-center overflow-hidden">
        {/* Clean light-gray gradient */}
        <div className="absolute inset-0"
          style={{ background: 'linear-gradient(180deg,var(--bg) 0%,var(--bg-alt) 100%)' }} />
        {/* Very subtle grid overlay */}
        <div className="absolute inset-0 opacity-[0.25]"
          style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,0.04) 1px,transparent 1px)', backgroundSize: '64px 64px' }} />
        {/* Very faint accent orbs */}
        <div className="absolute top-24 left-8 w-80 h-80 rounded-full blur-[120px] pointer-events-none" style={{ background: 'rgba(99,102,241,0.06)' }} />
        <div className="absolute bottom-20 right-4 w-96 h-96 rounded-full blur-[140px] pointer-events-none" style={{ background: 'rgba(6,182,212,0.05)' }} />

        <style>{`
          @keyframes heroFadeUp {
            0%   { opacity: 0; transform: translateY(24px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .hero-copy-up { animation: heroFadeUp 0.9s ease-out both; }
        `}</style>
        <div className="relative max-w-7xl mx-auto px-6 py-16 sm:py-24 grid lg:grid-cols-2 gap-10 lg:gap-12 items-center w-full">
          <div className="hero-copy-up min-w-0">
            <div className="badge mb-6"><Zap size={10} /> Agentic Engineering Platform</div>
            {/* Sized so the longest typed phrase fits: 2 lines on phones, no wider than the column on iPad/desktop */}
            <h1 className="text-[2.1rem] sm:text-[2.75rem] md:text-[3.2rem] xl:text-[3.6rem] font-extrabold leading-[1.08] tracking-tight mb-6 text-neutral-900 dark:text-neutral-100">
              Build, Deploy &{' '}
              <br className="hidden lg:block" />
              <span className="gradient-text-warm">Operate with</span>{' '}
              {/* Gradient goes on the typewriter's own box — a gradient on a parent doesn't paint a
                  phrase that wraps onto a second line inside it */}
              <Typewriter className="gradient-text-warm"
                words={['AI Agents', 'Cloud Systems', 'Software & SaaS Products', 'Intelligent Solutions', 'AI-Powered Cloud Operations', 'Any Stack']}
              />
            </h1>
            <p className="text-[0.95rem] sm:text-[1.05rem] text-neutral-600 dark:text-neutral-400 leading-relaxed mb-8 max-w-xl">
              SudoOps AI transforms ideas into scalable software products, SaaS platforms, and enterprise solutions across e-commerce, healthcare, pharmacy, finance, and education. We combine modern software engineering, autonomous AI agents, cloud infrastructure, and DevOps automation to empower engineering teams to plan, build, test, deploy, and monitor applications end-to-end — automating the entire technology lifecycle with minimal manual intervention, from architecture and development to deployment, monitoring, and continuous scaling.
            </p>
            <div className="flex flex-wrap gap-3 mb-8">
              <Link to="/services" className="btn-primary">Get Started <ArrowRight size={14} /></Link>
              <Link to="/platform" className="btn-ghost"><Play size={12} /> Explore Platform</Link>
            </div>
            <div className="flex flex-wrap gap-3">
              {['SOC 2 Type II', 'ISO 27001', 'GDPR Ready', 'HIPAA Compliant'].map((b) => (
                <span key={b} className="text-xs text-neutral-500 px-3 py-1.5 rounded-full bg-white dark:bg-neutral-900 dark:bg-neutral-900"
                  style={{ border: '1px solid var(--border)' }}>✓ {b}</span>
              ))}
            </div>
          </div>
          <div className="relative flex flex-col items-center gap-5 min-w-0">
            <div className="absolute -inset-10 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(99,102,241,0.1)' }} />
            <InfinityLoop />
            <div className="grid grid-cols-2 w-full max-w-xs gap-3 sm:flex sm:flex-wrap sm:justify-center sm:w-auto sm:max-w-none">
              {[{ v: '10x', l: 'Faster' }, { v: '99.9%', l: 'Uptime' }, { v: '500+', l: 'Enterprises' }, { v: '0', l: 'Toil' }].map((s) => (
                <div key={s.l} className="px-5 py-3 rounded-2xl text-center min-w-[80px] bg-white dark:bg-neutral-900"
                  style={{ border: '1px solid var(--border)', boxShadow: '0 2px 12px rgba(15,23,42,0.04)' }}>
                  <p className="text-xl font-extrabold gradient-text">{s.v}</p>
                  <p className="text-[10px] text-neutral-500 mt-0.5 uppercase tracking-wider">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── STORY SLIDER — our story · product delivered · happy clients ── */}
      <StorySlider />

      {/* ── PLATFORM OVERVIEW ── */}
      <section className="py-16 bg-white dark:bg-neutral-900 dark:bg-neutral-900" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-center text-xs text-neutral-500 uppercase tracking-[0.18em] font-semibold mb-8">Platform capabilities</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {platformAreas.map((a) => (
              <Link to="/services" key={a.label} title={`${a.label} — see it on our Services page`}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl cursor-pointer transition-all"
                style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}
                onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = `${a.color}55`; (e.currentTarget as HTMLAnchorElement).style.boxShadow = `0 8px 24px ${a.color}18` }}
                onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLAnchorElement).style.boxShadow = 'none' }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: `${a.color}15`, border: `1px solid ${a.color}30` }}>
                  <a.icon size={16} style={{ color: a.color }} />
                </div>
                <span className="text-[11px] text-neutral-600 dark:text-neutral-400 font-semibold text-center leading-tight">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI AGENTS ── */}
      <section className="py-24 bg-neutral-50 dark:bg-neutral-950 dark:bg-neutral-950" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <SectionLabel>AI Agents</SectionLabel>
            <SectionHeading>Autonomous agents for <span className="gradient-text">every engineering task</span></SectionHeading>
            <p className="text-neutral-600 dark:text-neutral-400 text-sm mt-3 max-w-xl mx-auto">Each agent is purpose-built, context-aware, and continuously learning from your organisation's engineering patterns.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((a) => (
              <div key={a.name} className="glass-hover rounded-2xl p-6 group">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
                  style={{ background: `${a.color}15`, border: `1px solid ${a.color}35` }}>
                  <a.icon size={19} style={{ color: a.color }} />
                </div>
                <h3 className="font-bold text-neutral-900 dark:text-neutral-100 mb-2">{a.name}</h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-4">{a.desc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {a.tags.map((t) => (
                    <span key={t} className="text-[11px] px-2.5 py-0.5 rounded-full font-medium"
                      style={{ background: `${a.color}15`, color: a.color, border: `1px solid ${a.color}28` }}>{t}</span>
                  ))}
                </div>
                <Link to="/agents" className="inline-flex items-center gap-1 text-xs mt-5 transition-colors font-semibold" style={{ color: a.color }}>
                  Learn more <ChevronRight size={11} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS — SDLC 360° ── */}
      <section className="py-24 bg-white dark:bg-neutral-900 relative overflow-hidden" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 60% 40% at 50% 50%, rgba(99,102,241,0.07), transparent 60%)' }} />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <SectionLabel>How It Works</SectionLabel>
            <SectionHeading>The 360° <span className="gradient-text">Agentic SDLC</span></SectionHeading>
            <p className="text-neutral-600 dark:text-neutral-400 text-sm mt-3 max-w-xl mx-auto">
              A continuous, AI-driven software delivery loop. Every phase feeds the next — planning to optimisation and back again.
            </p>
          </div>

          <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 items-center">
            <div className="relative pb-8">
              <SDLCDiagram />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-5">The 8 Phases</p>
              <div className="space-y-2">
                {howItWorks.map((h, i) => (
                  <div key={h.step}
                    className="flex items-start gap-4 px-4 py-3.5 rounded-2xl transition-all cursor-default bg-white dark:bg-neutral-900 dark:bg-neutral-900"
                    style={{ border: '1px solid var(--border)', boxShadow: '0 1px 3px rgba(15,23,42,0.03)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = `${h.color}08`; (e.currentTarget as HTMLDivElement).style.borderColor = `${h.color}35` }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = '#fff'; (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)' }}>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-extrabold text-xs"
                      style={{ background: `${h.color}15`, border: `1px solid ${h.color}45`, color: h.color }}>
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100 mb-0.5">{h.step}</p>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">{h.desc}</p>
                    </div>
                    <div className="w-1 h-8 rounded-full self-center" style={{ background: h.color, opacity: 0.7 }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SOLUTIONS ── */}
      <section className="py-24 bg-neutral-50 dark:bg-neutral-950 dark:bg-neutral-950" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <SectionLabel>Solutions</SectionLabel>
              <SectionHeading>Built for every <span className="gradient-text">industry</span></SectionHeading>
              <p className="text-neutral-600 dark:text-neutral-400 text-sm mt-4 mb-8 leading-relaxed max-w-md">From e-commerce to healthcare and finance, SudoOps AI builds and ships software tailored to how your industry works.</p>
              <Link to="/solutions" className="btn-primary">Explore All Solutions <ArrowRight size={14} /></Link>
            </div>
            <div className="space-y-3">
              {solutions.map((s) => (
                <div key={s.title} className="glass-hover rounded-2xl p-5 flex items-start gap-4 group cursor-pointer">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${s.color}15`, border: `1px solid ${s.color}30` }}>
                    <s.icon size={17} style={{ color: s.color }} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm mb-1">{s.title}</h3>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">{s.desc}</p>
                  </div>
                  <ChevronRight size={14} className="ml-auto text-neutral-400 group-hover:text-neutral-600 dark:text-neutral-400 flex-shrink-0 mt-1 transition-colors" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section className="py-24 bg-white dark:bg-neutral-900 dark:bg-neutral-900" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <SectionLabel>Services</SectionLabel>
            <SectionHeading>Expert-led services, <span className="gradient-text">agent-accelerated</span></SectionHeading>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {services.map((s, i) => (
              <div key={s.title} className={`glass-hover rounded-2xl p-5 group cursor-pointer ${i === services.length - 1 ? 'col-span-2' : ''}`}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${s.color}15`, border: `1px solid ${s.color}30` }}>
                  <s.icon size={17} style={{ color: s.color }} />
                </div>
                <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm">{s.title}</h3>
                <Link to="/services" className="inline-flex items-center gap-1 text-xs mt-3 text-neutral-500 hover:text-neutral-700 dark:text-neutral-300 transition-colors font-medium">
                  Learn more <ArrowRight size={10} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ARCHITECTURE ── */}
      <section className="py-24 bg-neutral-50 dark:bg-neutral-950 dark:bg-neutral-950" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <SectionLabel>Architecture</SectionLabel>
            <SectionHeading>AI-designed systems, <span className="gradient-text">production-ready</span></SectionHeading>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {archItems.map((a) => (
              <div key={a.title} className="glass-hover rounded-2xl p-6 group">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)' }}>
                  <a.icon size={17} style={{ color: '#6366f1' }} />
                </div>
                <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm mb-2">{a.title}</h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">{a.desc}</p>
              </div>
            ))}
          </div>
          {/* Architecture visual */}
          <div className="mt-10 rounded-2xl p-8 relative overflow-hidden bg-white dark:bg-neutral-900 dark:bg-neutral-900"
            style={{ border: '1px solid rgba(99,102,241,0.18)', boxShadow: '0 4px 24px rgba(99,102,241,0.06)' }}>
            <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, rgba(99,102,241,0.06), transparent 70%)' }} />
            <div className="relative flex flex-wrap justify-center items-center gap-4 text-sm">
              {['API Gateway', 'Auth Service', 'Agent Runtime', 'Pipeline Engine', 'Observability', 'Data Layer', 'AI Gateway', 'Security Proxy'].map((node, i) => (
                <div key={node} className="px-4 py-2 rounded-xl font-medium text-xs"
                  style={{
                    background: i % 2 === 0 ? 'rgba(99,102,241,0.1)' : 'rgba(6,182,212,0.1)',
                    border: `1px solid ${i % 2 === 0 ? 'rgba(99,102,241,0.28)' : 'rgba(6,182,212,0.28)'}`,
                    color: i % 2 === 0 ? '#4f46e5' : '#0891b2',
                  }}>
                  {node}
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-neutral-500 mt-6">Conceptual reference architecture — auto-generated by the Architecture Agent</p>
          </div>
        </div>
      </section>

      {/* ── ACADEMY & LABS ── */}
      <section className="py-24 bg-white dark:bg-neutral-900 dark:bg-neutral-900" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <SectionLabel>Academy & Labs</SectionLabel>
              <SectionHeading>Learn, practice, and <span className="gradient-text">get certified</span></SectionHeading>
              <p className="text-neutral-600 dark:text-neutral-400 text-sm mt-4 mb-8 leading-relaxed max-w-md">
                Structured learning paths, AI-personalised tutoring, and sandboxed labs covering AI engineering, DevOps, cloud, and security.
              </p>
              <Link to="/academy" className="btn-primary">Explore Academy <ArrowRight size={14} /></Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {academyItems.map((a) => (
                <div key={a.label} className="glass-hover rounded-2xl p-5 group cursor-pointer">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)' }}>
                    <a.icon size={16} style={{ color: '#6366f1' }} />
                  </div>
                  <p className="text-lg font-extrabold gradient-text mb-0.5">{a.count}</p>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mb-1">{a.label}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-500">{a.desc}</p>
                </div>
              ))}
            </div>
          </div>
          {/* Newest courses still open for enrollment, with a live countdown */}
          <JustLaunched />
        </div>
      </section>

      {/* ── RESEARCH ── */}
      <section className="py-24 bg-neutral-50 dark:bg-neutral-950 dark:bg-neutral-950" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <SectionLabel>Research</SectionLabel>
            <SectionHeading>Frontier engineering <span className="gradient-text">knowledge</span></SectionHeading>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {researchItems.map((r) => (
              <div key={r.title} className="glass-hover rounded-2xl p-6 group">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${r.color}15`, border: `1px solid ${r.color}30` }}>
                  <r.icon size={16} style={{ color: r.color }} />
                </div>
                <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm mb-2">{r.title}</h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECURITY & RELIABILITY ── */}
      <section className="py-24 bg-white dark:bg-neutral-900 dark:bg-neutral-900" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <SectionLabel>Security & Reliability</SectionLabel>
            <SectionHeading>Enterprise-grade <span className="gradient-text">trust by default</span></SectionHeading>
            <p className="text-neutral-600 dark:text-neutral-400 text-sm mt-3 max-w-xl mx-auto">Security, compliance, and reliability are built into the platform foundation — not bolted on after the fact.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {securityItems.map((s) => (
              <div key={s.label} className="glass-hover rounded-2xl p-6 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.22)' }}>
                  <s.icon size={17} style={{ color: '#ef4444' }} />
                </div>
                <div>
                  <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm mb-1">{s.label}</h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 dark:text-neutral-400 dark:text-neutral-600">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            {['SOC 2 Type II', 'ISO 27001', 'GDPR', 'HIPAA', 'PCI DSS', 'FedRAMP Ready'].map((b) => (
              <span key={b} className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-700 dark:text-neutral-300 bg-white dark:bg-neutral-900 dark:bg-neutral-900"
                style={{ border: '1px solid var(--border)' }}>✓ {b}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── CUSTOMER USE CASES ── */}
      <section className="py-24 bg-neutral-50 dark:bg-neutral-950 dark:bg-neutral-950" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <SectionLabel>Customer Use Cases</SectionLabel>
            <SectionHeading>Real results from <span className="gradient-text">real engineering teams</span></SectionHeading>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {useCases.map((u, i) => (
              <div key={i} className="glass-hover rounded-2xl p-6 lg:p-7 group relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[3px]"
                  style={{ background: 'linear-gradient(90deg,#6366f1,#06b6d4)' }} />
                <span className="text-[11px] px-2.5 py-1 rounded-full font-semibold mb-5 inline-block"
                  style={{ background: 'rgba(99,102,241,0.1)', color: '#4f46e5', border: '1px solid rgba(99,102,241,0.25)' }}>{u.tag}</span>
                <p className="text-2xl md:text-xl lg:text-2xl font-extrabold gradient-text mb-2">{u.outcome}</p>
                <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mb-3">{u.company}</p>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">{u.detail}</p>
                <Link to="/platform" className="inline-flex items-center gap-1 text-xs mt-5 text-indigo-600 hover:text-indigo-700 transition-colors font-semibold">
                  Read case study <ArrowRight size={11} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-24 bg-white dark:bg-neutral-900 dark:bg-neutral-900" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="max-w-4xl mx-auto px-6">
          <div className="relative p-8 sm:p-14 rounded-3xl overflow-hidden text-center"
            style={{ background: 'linear-gradient(135deg,rgba(99,102,241,0.12),rgba(6,182,212,0.08))', border: '1px solid rgba(99,102,241,0.25)' }}>
            <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center,rgba(99,102,241,0.08),transparent 70%)' }} />
            <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full blur-3xl" style={{ background: 'rgba(99,102,241,0.15)' }} />
            <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full blur-3xl" style={{ background: 'rgba(6,182,212,0.12)' }} />
            <div className="relative">
              <p className="section-label mb-4">Get Started Today</p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold mb-4 leading-tight text-neutral-900 dark:text-neutral-100 dark:text-neutral-100">
                Start Building with<br />
                <span className="gradient-text-warm">Agentic Engineering</span>
              </h2>
              <p className="text-neutral-600 dark:text-neutral-400 mb-10 max-w-xl mx-auto">
                Join 50+ engineering teams shipping 10x faster with autonomous AI agents. No credit card required.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link to={getStarted} className="btn-primary !px-8 !py-3.5 !text-base">Get Started <ArrowRight size={16} /></Link>
                <Link to="/contact#contact-form" className="btn-ghost !px-8 !py-3.5">Book a Consultation</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer is rendered globally from App.tsx */}
    </div>
  )
}
