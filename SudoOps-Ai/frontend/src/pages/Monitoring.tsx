import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Activity, AlertTriangle, CheckCircle2, Server, Gauge, BellRing, Loader2, Plus, X } from 'lucide-react'
import { api, apiError, getList } from '@/lib/api'

type SvcStatus = 'healthy' | 'degraded' | 'down'
type Severity = 'info' | 'warning' | 'critical'

type Service = { id: string; name: string; endpoint: string; status: SvcStatus; latency_ms: number; uptime_pct: number; rpm: number }
type Alert = { id: string; service_name: string; severity: Severity; status: 'firing' | 'acknowledged' | 'resolved'; message: string; fired_at: string }
type Summary = {
  services: { total: number; healthy: number; degraded: number; down: number; avg_latency: number }
  alerts: { firing: number; critical: number; acknowledged: number }
}

const severityStyle: Record<Severity, { color: string; bg: string; border: string }> = {
  critical: { color: '#f43f5e', bg: 'rgba(244,63,94,0.08)', border: 'rgba(244,63,94,0.2)' },
  warning: { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
  info: { color: '#818cf8', bg: 'rgba(129,140,248,0.08)', border: 'rgba(129,140,248,0.2)' },
}

const statusDot: Record<SvcStatus, string> = { healthy: '#10b981', degraded: '#f59e0b', down: '#f43f5e' }

// Inline column label shown only on phones, where the Service Health header row is hidden
const metricLabel = 'sm:hidden mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-600'

const panel = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }

const ago = (iso: string) => {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  return hrs < 24 ? `${hrs} hr ago` : `${Math.floor(hrs / 24)}d ago`
}

export default function Monitoring() {
  const qc = useQueryClient()
  const [showNew, setShowNew] = useState(false)
  const refresh = () => qc.invalidateQueries({ queryKey: ['monitoring'] })

  const summary = useQuery({ queryKey: ['monitoring', 'summary'], queryFn: () => api.get<Summary>('/monitoring/summary/').then((r) => r.data) })
  const services = useQuery({ queryKey: ['monitoring', 'services'], queryFn: () => getList<Service>('/monitoring/services/') })
  const alerts = useQuery({
    queryKey: ['monitoring', 'alerts'],
    queryFn: async () => (await getList<Alert>('/monitoring/alerts/')).filter((a) => a.status !== 'resolved'),
  })

  const ackAll = useMutation({ mutationFn: () => api.post('/monitoring/alerts/acknowledge_all/'), onSuccess: refresh })
  const resolve = useMutation({ mutationFn: (id: string) => api.post(`/monitoring/alerts/${id}/resolve/`), onSuccess: refresh })

  const s = summary.data
  const firing = s?.alerts.firing ?? 0
  const tiles = [
    { label: 'Avg Latency', value: s ? `${Math.round(s.services.avg_latency)}ms` : '—', sub: 'across all services', icon: Gauge, color: '#818cf8' },
    { label: 'Services', value: s ? String(s.services.total) : '—', sub: s ? `${s.services.healthy} healthy · ${s.services.degraded} degraded · ${s.services.down} down` : '', icon: Server, color: '#10b981' },
    { label: 'Firing Alerts', value: s ? String(firing) : '—', sub: s ? `${s.alerts.critical} critical` : '', icon: BellRing, color: '#f43f5e' },
    { label: 'Acknowledged', value: s ? String(s.alerts.acknowledged) : '—', sub: 'awaiting resolution', icon: CheckCircle2, color: '#f59e0b' },
  ]

  return (
    <div className="pt-[62px] min-h-screen" style={{ background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(16,185,129,0.07), transparent 55%), #05050f' }}>
      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Monitoring</h1>
            <p className="text-sm text-slate-500 mt-1">Real-time observability across all services</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {s && (firing > 0 ? (
              <span className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-full"
                style={{ color: '#f59e0b', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <AlertTriangle size={12} /> {firing} active alert{firing === 1 ? '' : 's'}
              </span>
            ) : (
              <span className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-full"
                style={{ color: '#10b981', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <CheckCircle2 size={12} /> All clear
              </span>
            ))}
            <button className="btn-primary" onClick={() => setShowNew((v) => !v)}>
              {showNew ? <><X size={14} /> Cancel</> : <><Plus size={14} /> Add Service</>}
            </button>
          </div>
        </div>

        {showNew && <NewServiceForm onDone={() => { setShowNew(false); refresh() }} />}
        {summary.error && <p className="mb-6 text-sm" style={{ color: '#f43f5e' }}>{apiError(summary.error)}</p>}

        {/* Metric tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-8">
          {tiles.map((m) => (
            <div key={m.label} className="p-4 sm:p-5 rounded-2xl" style={panel}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-slate-500">{m.label}</span>
                <m.icon size={13} style={{ color: m.color }} />
              </div>
              <p className="text-2xl font-extrabold text-white">{m.value}</p>
              <p className="text-xs mt-1 text-slate-500">{m.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Service health */}
          <div className="lg:col-span-2 rounded-2xl p-4 sm:p-6" style={panel}>
            <div className="flex items-center gap-2 mb-5">
              <Server size={14} style={{ color: '#818cf8' }} />
              <h2 className="font-semibold text-white">Service Health</h2>
            </div>
            {/* Header row */}
            <div className="hidden sm:grid grid-cols-5 text-[11px] font-semibold text-slate-600 uppercase tracking-wider px-3 pb-3"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <span className="col-span-2">Service</span>
              <span>Latency</span><span>Uptime</span><span>RPM</span>
            </div>
            {services.isLoading && <Loading label="Loading services…" />}
            {services.error && <p className="text-sm py-6 text-center" style={{ color: '#f43f5e' }}>{apiError(services.error)}</p>}
            {services.data?.length === 0 && (
              <p className="text-sm text-slate-500 py-6 text-center">No services yet — click <b>Add Service</b> to start monitoring one.</p>
            )}
            {services.data?.map((svc) => (
              <div key={svc.id} className="flex flex-col gap-1.5 sm:grid sm:grid-cols-5 sm:items-center sm:gap-0 px-3 py-3.5 rounded-xl transition-colors"
                onMouseEnter={e => ((e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.025)')}
                onMouseLeave={e => ((e.currentTarget as HTMLDivElement).style.background = 'transparent')}>
                <div className="col-span-2 flex items-center gap-2.5 min-w-0">
                  <span className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: statusDot[svc.status], boxShadow: svc.status !== 'healthy' ? `0 0 6px ${statusDot[svc.status]}` : undefined }} />
                  <span className="text-sm text-slate-200 font-mono truncate" title={svc.name}>{svc.name}</span>
                </div>
                {/* Phones: metrics on one labelled line under the name; sm+: the wrapper dissolves into grid cells */}
                <div className="flex flex-wrap gap-x-4 gap-y-1 pl-[18px] sm:contents">
                  <span className="text-sm text-slate-400"><span className={metricLabel}>Latency</span>{svc.status === 'down' ? '—' : `${Math.round(svc.latency_ms)}ms`}</span>
                  <span className="text-sm font-semibold" style={{ color: statusDot[svc.status] }}><span className={metricLabel}>Uptime</span>{svc.uptime_pct}%</span>
                  <span className="text-sm text-slate-500"><span className={metricLabel}>RPM</span>{svc.rpm.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Alerts */}
          <div className="rounded-2xl p-5" style={panel}>
            <div className="flex items-center gap-2 mb-5">
              <Activity size={14} style={{ color: '#818cf8' }} />
              <h2 className="font-semibold text-white">Alerts</h2>
            </div>
            {alerts.isLoading && <Loading label="Loading alerts…" />}
            {alerts.error && <p className="text-xs" style={{ color: '#f43f5e' }}>{apiError(alerts.error)}</p>}
            {alerts.data?.length === 0 && <p className="text-xs text-slate-500 py-4 text-center">No open alerts.</p>}
            <div className="space-y-3">
              {alerts.data?.map((a) => {
                const st = severityStyle[a.severity]
                return (
                  <div key={a.id} className="p-3.5 rounded-xl text-xs"
                    style={{ background: st.bg, border: `1px solid ${st.border}` }}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-bold capitalize" style={{ color: st.color }}>[{a.severity}]</p>
                      {a.status === 'acknowledged' && <span className="text-slate-500">acknowledged</span>}
                    </div>
                    <p className="text-slate-300 leading-relaxed mb-1.5 break-words">
                      {a.service_name && <span className="font-mono text-slate-400">{a.service_name}: </span>}{a.message}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-slate-600">{ago(a.fired_at)}</p>
                      <button onClick={() => resolve.mutate(a.id)} disabled={resolve.isPending}
                        className="font-semibold text-slate-500 hover:text-slate-300 disabled:opacity-50 px-3 py-2 -my-2 -mr-3">
                        Resolve
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
            {(ackAll.error || resolve.error) && (
              <p className="mt-3 text-xs" style={{ color: '#f43f5e' }}>{apiError(ackAll.error || resolve.error)}</p>
            )}
            <button onClick={() => ackAll.mutate()} disabled={ackAll.isPending || firing === 0}
              className="mt-4 w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-40"
              style={{ border: '1px solid rgba(255,255,255,0.07)', color: '#64748b', background: 'transparent' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'; (e.currentTarget as HTMLButtonElement).style.color = '#94a3b8' }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; (e.currentTarget as HTMLButtonElement).style.color = '#64748b' }}>
              {ackAll.isPending ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />} Acknowledge All
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Loading({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-2 text-sm text-slate-500 py-6">
      <Loader2 size={14} className="animate-spin" /> {label}
    </div>
  )
}

function NewServiceForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('')
  const [endpoint, setEndpoint] = useState('')
  const inputStyle = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }

  const create = useMutation({
    mutationFn: () => api.post('/monitoring/services/', { name, endpoint }),
    onSuccess: onDone,
  })

  return (
    <form onSubmit={(e) => { e.preventDefault(); create.mutate() }}
      className="mb-8 p-4 sm:p-5 rounded-2xl grid md:grid-cols-[1fr_1.5fr_auto] gap-3 items-end"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(16,185,129,0.3)' }}>
      <label className="text-xs text-slate-500">
        Service name
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="api-gateway"
          className="mt-1.5 w-full px-3 py-2 rounded-xl text-sm text-white outline-none" style={inputStyle} />
      </label>
      <label className="text-xs text-slate-500">
        Endpoint URL
        <input type="url" value={endpoint} onChange={(e) => setEndpoint(e.target.value)} placeholder="https://api.example.com/health (optional)"
          className="mt-1.5 w-full px-3 py-2 rounded-xl text-sm text-white outline-none" style={inputStyle} />
      </label>
      <button type="submit" disabled={create.isPending} className="btn-primary justify-center disabled:opacity-50">
        {create.isPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Add
      </button>
      {create.error && <p className="md:col-span-3 text-xs" style={{ color: '#f43f5e' }}>{apiError(create.error)}</p>}
    </form>
  )
}
