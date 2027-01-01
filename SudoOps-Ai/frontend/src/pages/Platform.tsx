import { Bot, GitBranch, Activity, CheckCircle2, Clock, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const stats = [
  { label: 'Active Agents', value: '12', change: '+3 today', up: true, icon: Bot, accent: '#818cf8' },
  { label: 'Pipelines Running', value: '5', change: '+1 today', up: true, icon: GitBranch, accent: '#22d3ee' },
  { label: 'Tasks Completed', value: '348', change: '+24 today', up: true, icon: CheckCircle2, accent: '#10b981' },
  { label: 'Active Alerts', value: '2', change: '−1 today', up: false, icon: AlertTriangle, accent: '#f59e0b' },
]

const activity = [
  { event: 'Deploy pipeline completed', project: 'api-gateway', time: '2 min ago', ok: true },
  { event: 'Agent auto-remediated failure', project: 'auth-service', time: '11 min ago', ok: true },
  { event: 'Security scan failed', project: 'payment-service', time: '34 min ago', ok: false },
  { event: 'New release promoted to prod', project: 'frontend-app', time: '1 hr ago', ok: true },
  { event: 'Scheduled backup completed', project: 'db-cluster', time: '2 hr ago', ok: true },
]

const quickLinks = [
  { label: 'Manage Agents', to: '/agents', icon: Bot, color: '#818cf8' },
  { label: 'View Pipelines', to: '/pipelines', icon: GitBranch, color: '#22d3ee' },
  { label: 'Monitoring', to: '/monitoring', icon: Activity, color: '#10b981' },
]

const health = [
  { label: 'API Gateway', pct: 98, color: '#10b981' },
  { label: 'Agent Runtime', pct: 94, color: '#818cf8' },
  { label: 'Pipeline Engine', pct: 100, color: '#22d3ee' },
]

export default function Platform() {
  return (
    <div className="pt-[62px] min-h-screen" style={{ background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(99,102,241,0.1), transparent 60%), #05050f' }}>
      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Platform Dashboard</h1>
            <p className="text-sm text-slate-500 mt-1">Org Intelligence™ — everything at a glance</p>
          </div>
          <span className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-full whitespace-nowrap"
            style={{ color: '#10b981', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            All systems operational
          </span>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-8">
          {stats.map((s) => (
            <div key={s.label} className="p-4 sm:p-5 rounded-2xl"
              style={{ background: `linear-gradient(135deg, ${s.accent}12, ${s.accent}05)`, border: `1px solid ${s.accent}22` }}>
              <div className="flex items-center justify-between mb-4">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: `${s.accent}18`, border: `1px solid ${s.accent}30` }}>
                  <s.icon size={16} style={{ color: s.accent }} />
                </div>
                <span className="text-xs font-semibold" style={{ color: s.up ? '#10b981' : '#f43f5e' }}>
                  {s.change}
                </span>
              </div>
              <p className="text-3xl font-extrabold text-white">{s.value}</p>
              <p className="text-xs text-slate-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-5">
          {/* Activity */}
          <div className="lg:col-span-2 rounded-2xl p-4 sm:p-6"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-white">Recent Activity</h2>
              <Clock size={14} className="text-slate-600" />
            </div>
            <div className="space-y-1">
              {activity.map((a, i) => (
                <div key={i} className="flex items-start gap-3 px-3 py-3 rounded-xl transition-colors"
                  style={{ cursor: 'default' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.03)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <span className="mt-1.5 w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: a.ok ? '#10b981' : '#f43f5e' }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-200">{a.event}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{a.project} · {a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right panel */}
          <div className="grid md:grid-cols-2 lg:grid-cols-1 gap-4 content-start">
            {/* Quick links */}
            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <h2 className="font-semibold text-white mb-4">Quick Access</h2>
              <div className="space-y-2">
                {quickLinks.map((q) => (
                  <Link key={q.label} to={q.to}
                    className="flex items-center justify-between px-4 py-3 rounded-xl transition-all group"
                    style={{ border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = `${q.color}40`; (e.currentTarget as HTMLAnchorElement).style.background = `${q.color}08` }}
                    onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(255,255,255,0.06)'; (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.02)' }}>
                    <div className="flex items-center gap-3">
                      <q.icon size={15} style={{ color: q.color }} />
                      <span className="text-sm text-slate-300">{q.label}</span>
                    </div>
                    <ArrowRight size={13} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Health */}
            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp size={14} style={{ color: '#818cf8' }} />
                <h2 className="font-semibold text-white">Platform Health</h2>
              </div>
              {health.map((h) => (
                <div key={h.label} className="mb-4 last:mb-0">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400">{h.label}</span>
                    <span className="font-semibold" style={{ color: h.color }}>{h.pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <div className="h-1.5 rounded-full transition-all" style={{ width: `${h.pct}%`, background: `linear-gradient(90deg, ${h.color}99, ${h.color})` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
