import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { GitBranch, Play, CheckCircle2, XCircle, Clock, Plus, Filter, Loader2, Ban, RotateCcw, X } from 'lucide-react'
import clsx from 'clsx'
import { api, apiError, getList } from '@/lib/api'

type PipeStatus = 'success' | 'running' | 'failed' | 'pending' | 'cancelled'
type StageStatus = 'pending' | 'running' | 'success' | 'failed' | 'skipped'

type PipelineRun = {
  id: string
  status: PipeStatus
  duration_ms: number
  created_at: string
  stage_runs: { name: string; index: number; status: StageStatus }[]
}

type Pipeline = {
  id: string
  project: string
  branch: string
  stages: string[]
  latest_run: PipelineRun | null
}

const statusConfig: Record<PipeStatus, { icon: typeof CheckCircle2; color: string; label: string }> = {
  success: { icon: CheckCircle2, color: 'text-emerald-400', label: 'Passed' },
  running: { icon: Clock, color: 'text-cyan-400', label: 'Running' },
  failed: { icon: XCircle, color: 'text-rose-400', label: 'Failed' },
  pending: { icon: Clock, color: 'text-gray-500', label: 'Pending' },
  cancelled: { icon: Ban, color: 'text-gray-500', label: 'Cancelled' },
}

const stageColor: Record<StageStatus, string> = {
  success: 'bg-emerald-500',
  running: 'bg-cyan-400 animate-pulse',
  failed: 'bg-rose-500',
  pending: 'bg-gray-700',
  skipped: 'bg-gray-700',
}

const ago = (iso: string) => {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  return hrs < 24 ? `${hrs} hr ago` : `${Math.floor(hrs / 24)}d ago`
}

const duration = (ms: number) => {
  if (!ms) return '—'
  const s = Math.round(ms / 1000)
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`
}

const inFlight = (p: Pipeline) => !!p.latest_run && ['pending', 'running'].includes(p.latest_run.status)

export default function Pipelines() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState<'all' | PipeStatus>('all')
  const [showNew, setShowNew] = useState(false)

  const { data: pipelines = [], isLoading, error } = useQuery({
    queryKey: ['pipelines'],
    queryFn: () => getList<Pipeline>('/pipelines/'),
    // Poll while a run is in progress (async Celery); idle otherwise
    refetchInterval: (q) => (q.state.data?.some(inFlight) ? 2000 : false),
  })

  const trigger = useMutation({
    mutationFn: (id: string) => api.post(`/pipelines/${id}/trigger/`, { commit_message: 'Manual run from dashboard' }),
    onSettled: () => qc.invalidateQueries({ queryKey: ['pipelines'] }),
  })

  const retry = useMutation({
    mutationFn: (runId: string) => api.post(`/pipelines/runs/${runId}/retry/`),
    onSettled: () => qc.invalidateQueries({ queryKey: ['pipelines'] }),
  })

  const statusOf = (p: Pipeline): PipeStatus => p.latest_run?.status ?? 'pending'
  const filtered = pipelines.filter((p) => filter === 'all' || statusOf(p) === filter)
  const mutationError = trigger.error || retry.error

  return (
    <div className="pt-16 min-h-screen bg-gray-950 bg-gradient-to-br from-gray-950 via-violet-950/10 to-gray-950">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Pipelines</h1>
            <p className="text-sm text-gray-500 mt-1">CI/CD pipeline runs across all projects</p>
          </div>
          <button onClick={() => setShowNew((v) => !v)}
            className="flex items-center gap-2 px-4 py-2.5 sm:py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-sm font-semibold hover:opacity-90 transition-opacity">
            {showNew ? <><X size={15} /> Cancel</> : <><Plus size={15} /> New Pipeline</>}
          </button>
        </div>

        {showNew && <NewPipelineForm onDone={() => setShowNew(false)} />}
        {mutationError && <p className="mb-4 text-sm text-rose-400">{apiError(mutationError)}</p>}

        {/* Filter tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <Filter size={14} className="text-gray-500" />
          {(['all', 'running', 'success', 'failed', 'pending'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                'px-3 py-2 sm:py-1.5 rounded-lg text-xs font-medium capitalize transition-colors',
                filter === f
                  ? 'bg-violet-600 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
              )}
            >
              {f}
            </button>
          ))}
        </div>

        {isLoading && (
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500 py-10">
            <Loader2 size={16} className="animate-spin" /> Loading pipelines…
          </div>
        )}
        {error && <p className="text-sm text-rose-400 text-center py-10">{apiError(error)}</p>}
        {!isLoading && !error && pipelines.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-10">No pipelines yet — click <b>New Pipeline</b> to add one.</p>
        )}

        {/* Pipeline list */}
        <div className="space-y-3">
          {filtered.map((pipe) => {
            const run = pipe.latest_run
            const status = statusOf(pipe)
            const cfg = statusConfig[status]
            const Icon = cfg.icon
            const triggering = trigger.isPending && trigger.variables === pipe.id
            const retrying = retry.isPending && retry.variables === run?.id
            return (
              <div
                key={pipe.id}
                className="p-4 sm:p-5 rounded-2xl border border-white/10 bg-white/5 hover:border-violet-500/30 transition-all"
              >
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-3">
                  <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                    <GitBranch size={16} className="text-violet-400" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 min-w-0">
                      <span className="font-semibold text-white text-sm truncate min-w-0" title={`${pipe.project} / ${pipe.branch}`}>{pipe.project} / {pipe.branch}</span>
                      <span className="hidden sm:inline-block flex-shrink-0 max-w-[12rem] truncate text-xs text-gray-600 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full">
                        {pipe.branch}
                      </span>
                    </div>

                    {/* Stage progress */}
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 mb-2">
                      {pipe.stages.map((stage, i) => {
                        const st = run?.stage_runs.find((s) => s.index === i)?.status ?? 'pending'
                        return (
                          <div key={stage} title={`${stage}: ${st}`} className="flex items-center gap-1 flex-1 min-w-[1.5rem] sm:flex-none">
                            <div className={clsx('h-1.5 w-full sm:w-12 rounded-full', stageColor[st])} />
                            <span className="text-xs text-gray-600 hidden lg:block">{stage}</span>
                          </div>
                        )
                      })}
                    </div>

                    <p className="text-xs text-gray-500">
                      {run ? `${ago(run.created_at)} · ${duration(run.duration_ms)}` : 'Never run'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-start gap-3 flex-shrink-0 w-full sm:w-auto pl-[52px] sm:pl-0">
                    {run && (
                      <div className={clsx('flex items-center gap-1.5 text-xs font-medium', cfg.color)}>
                        <Icon size={14} />
                        {cfg.label}
                      </div>
                    )}
                    {run && status === 'failed' ? (
                      <button onClick={() => retry.mutate(run.id)} disabled={retrying}
                        className="ml-auto sm:ml-0 flex items-center gap-1.5 px-3.5 sm:px-3 py-2 sm:py-1.5 rounded-lg text-xs font-medium bg-violet-500/10 text-violet-400 hover:bg-violet-500/20 border border-violet-500/20 transition-colors disabled:opacity-50">
                        {retrying ? <Loader2 size={11} className="animate-spin" /> : <RotateCcw size={11} />} Retry
                      </button>
                    ) : (
                      <button onClick={() => trigger.mutate(pipe.id)} disabled={triggering || inFlight(pipe)}
                        className="ml-auto sm:ml-0 flex items-center gap-1.5 px-3.5 sm:px-3 py-2 sm:py-1.5 rounded-lg text-xs font-medium bg-violet-500/10 text-violet-400 hover:bg-violet-500/20 border border-violet-500/20 transition-colors disabled:opacity-50">
                        {triggering ? <Loader2 size={11} className="animate-spin" /> : <Play size={11} />} Run
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function NewPipelineForm({ onDone }: { onDone: () => void }) {
  const qc = useQueryClient()
  const [project, setProject] = useState('')
  const [branch, setBranch] = useState('main')

  const create = useMutation({
    mutationFn: () => api.post('/pipelines/', { project, branch }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['pipelines'] }); onDone() },
  })

  return (
    <form onSubmit={(e) => { e.preventDefault(); create.mutate() }}
      className="mb-8 p-4 sm:p-5 rounded-2xl border border-violet-500/30 bg-white/5 grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
      <label className="text-xs text-gray-500">
        Project
        <input required value={project} onChange={(e) => setProject(e.target.value)} placeholder="api-gateway"
          className="mt-1.5 w-full px-3 py-2 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-violet-500/50" />
      </label>
      <label className="text-xs text-gray-500">
        Branch
        <input required value={branch} onChange={(e) => setBranch(e.target.value)}
          className="mt-1.5 w-full px-3 py-2 rounded-xl text-sm text-white bg-white/5 border border-white/10 outline-none focus:border-violet-500/50" />
      </label>
      <button type="submit" disabled={create.isPending}
        className="flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50">
        {create.isPending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Create
      </button>
      <p className="sm:col-span-3 text-xs text-gray-600">Stages default to Build → Test → Security → Deploy.</p>
      {create.error && <p className="sm:col-span-3 text-xs text-rose-400">{apiError(create.error)}</p>}
    </form>
  )
}
