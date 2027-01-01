import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bot, Play, Pause, RotateCcw, Plus, Search, ChevronRight, ChevronDown, Loader2, Send, X } from 'lucide-react'
import { api, apiError, getList } from '@/lib/api'

type Status = 'running' | 'idle' | 'error'
type Kind = 'cicd' | 'security' | 'sre' | 'finops' | 'data' | 'research' | 'cloud' | 'k8s'

type AgentTask = {
  id: string
  prompt: string
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled'
  result: { response?: string; model?: string }
  error: string
  duration_ms: number | null
  created_at: string
}

type Agent = {
  id: string
  name: string
  kind: Kind
  kind_display: string
  description: string
  status: Status
  tasks_completed: number
  last_started: string | null
  last_error: string
  recent_tasks: AgentTask[]
}

const KINDS: { value: Kind; label: string }[] = [
  { value: 'cicd', label: 'CI/CD' }, { value: 'security', label: 'Security' },
  { value: 'sre', label: 'SRE' }, { value: 'finops', label: 'FinOps' },
  { value: 'data', label: 'Data' }, { value: 'research', label: 'Research' },
  { value: 'cloud', label: 'Cloud' }, { value: 'k8s', label: 'Kubernetes' },
]

const statusCfg: Record<Status, { dot: string; badge: string; text: string }> = {
  running: { dot: '#10b981', badge: 'rgba(16,185,129,0.1)', text: '#10b981' },
  idle: { dot: '#64748b', badge: 'rgba(100,116,139,0.1)', text: '#64748b' },
  error: { dot: '#f43f5e', badge: 'rgba(244,63,94,0.1)', text: '#f43f5e' },
}

const typeColor: Record<string, string> = {
  'CI/CD': '#818cf8', Security: '#f59e0b', SRE: '#22d3ee', FinOps: '#10b981', Data: '#a78bfa',
  Research: '#f472b6', Cloud: '#38bdf8', Kubernetes: '#6366f1',
}

const taskColor: Record<AgentTask['status'], string> = {
  queued: '#64748b', running: '#22d3ee', succeeded: '#10b981', failed: '#f43f5e', cancelled: '#64748b',
}

const inputStyle = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }

const uptime = (a: Agent) => {
  if (a.status !== 'running' || !a.last_started) return '—'
  const mins = Math.max(0, Math.floor((Date.now() - new Date(a.last_started).getTime()) / 60000))
  const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`
}

export default function Agents() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)

  const { data: agents = [], isLoading, error } = useQuery({
    queryKey: ['agents'],
    queryFn: () => getList<Agent>('/agents/'),
  })

  const act = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'start' | 'stop' | 'restart' }) =>
      api.post(`/agents/${id}/${action}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['agents'] }),
  })

  const filtered = agents.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) || a.kind_display.toLowerCase().includes(search.toLowerCase())
  )

  const running = agents.filter((a) => a.status === 'running').length
  const idle = agents.filter((a) => a.status === 'idle').length
  const errored = agents.filter((a) => a.status === 'error').length

  return (
    <div className="pt-[62px] min-h-screen" style={{ background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(129,140,248,0.09), transparent 55%), #05050f' }}>
      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">AI Agents</h1>
            <p className="text-sm text-slate-500 mt-1">Manage autonomous agents across your platform</p>
          </div>
          <button className="btn-primary" onClick={() => setShowNew((v) => !v)}>
            {showNew ? <><X size={14} /> Cancel</> : <><Plus size={14} /> Deploy Agent</>}
          </button>
        </div>

        {showNew && <NewAgentForm onDone={() => setShowNew(false)} />}

        {act.error && (
          <p className="mb-4 text-sm" style={{ color: '#f43f5e' }}>{apiError(act.error)}</p>
        )}

        {/* Summary pills */}
        <div className="flex flex-wrap gap-2 sm:gap-3 mb-6">
          {[
            { label: 'Total', count: agents.length, color: '#e2e8f0' },
            { label: 'Running', count: running, color: '#10b981' },
            { label: 'Idle', count: idle, color: '#64748b' },
            { label: 'Error', count: errored, color: '#f43f5e' },
          ].map((s) => (
            <div key={s.label} className="px-3 sm:px-4 py-2 rounded-xl text-sm"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <span className="text-slate-500">{s.label}: </span>
              <span className="font-bold" style={{ color: s.color }}>{s.count}</span>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-6 max-w-sm">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search agents…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-600 outline-none"
            style={inputStyle}
            onFocus={e => (e.target.style.borderColor = 'rgba(99,102,241,0.5)')}
            onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
          />
        </div>

        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-slate-500 py-10 justify-center">
            <Loader2 size={16} className="animate-spin" /> Loading agents…
          </div>
        )}
        {error && <p className="text-sm py-10 text-center" style={{ color: '#f43f5e' }}>{apiError(error)}</p>}
        {!isLoading && !error && agents.length === 0 && (
          <p className="text-sm text-slate-500 py-10 text-center">No agents yet — click <b>Deploy Agent</b> to create your first one.</p>
        )}

        {/* Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((agent) => {
            const cfg = statusCfg[agent.status]
            const tc = typeColor[agent.kind_display] ?? '#818cf8'
            const busy = act.isPending && act.variables?.id === agent.id
            const open = openId === agent.id
            return (
              <div key={agent.id} className="p-4 sm:p-5 rounded-2xl group transition-all duration-200 min-w-0"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(99,102,241,0.35)'; (e.currentTarget as HTMLDivElement).style.background = 'rgba(99,102,241,0.05)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)'; (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.03)' }}>

                <div className="flex items-start justify-between mb-5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${tc}15`, border: `1px solid ${tc}30` }}>
                    <Bot size={17} style={{ color: tc }} />
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full font-semibold"
                    style={{ background: cfg.badge, color: cfg.text, border: `1px solid ${cfg.dot}30` }}>
                    <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle"
                      style={{ background: cfg.dot }} />
                    {agent.status}
                  </span>
                </div>

                <h3 className="font-semibold text-white mb-1 break-words">{agent.name}</h3>
                <p className="text-xs text-slate-500 mb-5">
                  <span className="font-medium" style={{ color: tc }}>{agent.kind_display}</span>
                  {' · '}{agent.tasks_completed} tasks · up {uptime(agent)}
                </p>
                {agent.status === 'error' && agent.last_error && (
                  <p className="text-xs mb-4 line-clamp-2" style={{ color: '#f43f5e' }}>{agent.last_error}</p>
                )}

                <div className="flex items-center gap-2">
                  <button
                    disabled={busy}
                    onClick={() => act.mutate({ id: agent.id, action: agent.status === 'running' ? 'stop' : 'start' })}
                    className="flex items-center gap-1.5 px-3.5 sm:px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-50"
                    style={
                      agent.status === 'running'
                        ? { background: 'rgba(244,63,94,0.1)', color: '#f43f5e', border: '1px solid rgba(244,63,94,0.2)' }
                        : { background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)' }
                    }
                  >
                    {agent.status === 'running' ? <><Pause size={11} /> Pause</> : <><Play size={11} /> Start</>}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => act.mutate({ id: agent.id, action: 'restart' })}
                    className="flex items-center gap-1.5 px-3.5 sm:px-3 py-2 sm:py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
                    style={{ background: 'rgba(255,255,255,0.04)', color: '#64748b', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <RotateCcw size={11} /> Restart
                  </button>
                  <button onClick={() => setOpenId(open ? null : agent.id)} title="Tasks"
                    className="ml-auto p-2.5 -m-2.5 text-slate-700 hover:text-slate-400 transition-colors">
                    {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  </button>
                </div>

                {open && <AgentTasks agent={agent} />}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function NewAgentForm({ onDone }: { onDone: () => void }) {
  const qc = useQueryClient()
  const [name, setName] = useState('')
  const [kind, setKind] = useState<Kind>('cicd')
  const [description, setDescription] = useState('')

  const create = useMutation({
    mutationFn: () => api.post('/agents/', { name, kind, description }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['agents'] }); onDone() },
  })

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); create.mutate() }}
      className="mb-8 p-4 sm:p-5 rounded-2xl grid sm:grid-cols-2 md:grid-cols-[1fr_1fr_1.5fr_auto] gap-3 items-end"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(99,102,241,0.3)' }}>
      <label className="text-xs text-slate-500">
        Name
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Deploy Orchestrator"
          className="mt-1.5 w-full px-3 py-2 rounded-xl text-sm text-white outline-none" style={inputStyle} />
      </label>
      <label className="text-xs text-slate-500">
        Type
        <select value={kind} onChange={(e) => setKind(e.target.value as Kind)}
          className="mt-1.5 w-full px-3 py-2 rounded-xl text-sm text-white outline-none" style={inputStyle}>
          {KINDS.map((k) => <option key={k.value} value={k.value} style={{ background: '#05050f' }}>{k.label}</option>)}
        </select>
      </label>
      <label className="text-xs text-slate-500">
        Description
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional"
          className="mt-1.5 w-full px-3 py-2 rounded-xl text-sm text-white outline-none" style={inputStyle} />
      </label>
      <button type="submit" disabled={create.isPending} className="btn-primary justify-center disabled:opacity-50">
        {create.isPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Create
      </button>
      {create.error && <p className="sm:col-span-2 md:col-span-4 text-xs" style={{ color: '#f43f5e' }}>{apiError(create.error)}</p>}
    </form>
  )
}

/** Recent tasks + a prompt box that invokes the agent (Django → agent_runner → ai_gateway). */
function AgentTasks({ agent }: { agent: Agent }) {
  const qc = useQueryClient()
  const [prompt, setPrompt] = useState('')

  const invoke = useMutation({
    mutationFn: () => api.post(`/agents/${agent.id}/invoke/`, { prompt }),
    onSuccess: () => { setPrompt(''); qc.invalidateQueries({ queryKey: ['agents'] }) },
  })

  return (
    <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
      <form onSubmit={(e) => { e.preventDefault(); invoke.mutate() }} className="flex gap-2 mb-3">
        <input required value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Give this agent a task…"
          className="flex-1 px-3 py-2 rounded-xl text-xs text-white placeholder-slate-600 outline-none" style={inputStyle} />
        <button type="submit" disabled={invoke.isPending}
          className="px-3.5 sm:px-3 rounded-xl text-xs font-semibold disabled:opacity-50"
          style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)' }}>
          {invoke.isPending ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
        </button>
      </form>
      {invoke.error && <p className="text-xs mb-2" style={{ color: '#f43f5e' }}>{apiError(invoke.error)}</p>}

      {agent.recent_tasks.length === 0 ? (
        <p className="text-xs text-slate-600">No tasks run yet.</p>
      ) : (
        <ul className="space-y-2">
          {agent.recent_tasks.map((t) => (
            <li key={t.id} className="text-xs p-2.5 rounded-lg" style={{ background: 'rgba(255,255,255,0.025)' }}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-300 truncate min-w-0">{t.prompt || '(no prompt)'}</span>
                <span className="font-semibold ml-2 flex-shrink-0" style={{ color: taskColor[t.status] }}>{t.status}</span>
              </div>
              {t.result?.response && <p className="text-slate-500 line-clamp-3 whitespace-pre-wrap">{t.result.response}</p>}
              {t.error && <p className="line-clamp-2" style={{ color: '#f43f5e' }}>{t.error}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
