import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query'
import {
  LayoutDashboard, Route, BookOpen, PlayCircle, FileText, HelpCircle,
  ClipboardList, FolderKanban, Award, TrendingUp, Search, ChevronRight,
  Clock, CheckCircle2, Circle, Download, Video,
  User, Zap, GraduationCap, Trophy, Target, AlertCircle,
  Terminal, Copy, Check, Loader2, ShieldCheck,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { api, apiError, getList } from '@/lib/api'
import { EnrollCountdown, timeLeft } from '@/components/academy/EnrollCountdown'

/* ═════════════════════════════════════════════
   ACADEMY — full learning-management dashboard
   Sidebar nav switches between 12 views.
   Catalog + per-user progress come from the
   Django API (/api/v1/academy/*); the CLI cheat
   sheet is static reference content.
   All views are dark-mode aware (CSS variables).
   ═════════════════════════════════════════════ */

type View = 'dashboard' | 'paths' | 'courses' | 'lessons' | 'videos' | 'documents'
          | 'quizzes' | 'assignments' | 'projects' | 'certificates' | 'progress' | 'cli'

type ViewProps = { go: (view: View, courseId?: string) => void; courseId: string | null }

const navItems: { key: View; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'dashboard',    label: 'Dashboard',      icon: LayoutDashboard },
  { key: 'paths',        label: 'Learning Paths', icon: Route },
  { key: 'courses',      label: 'Courses',        icon: BookOpen },
  { key: 'lessons',      label: 'Lessons',        icon: PlayCircle },
  { key: 'videos',       label: 'Videos',         icon: Video },
  { key: 'documents',    label: 'Documents',      icon: FileText },
  { key: 'cli',          label: 'CLI Cheat Sheet',icon: Terminal },
  { key: 'quizzes',      label: 'Quizzes',        icon: HelpCircle },
  { key: 'assignments',  label: 'Assignments',    icon: ClipboardList },
  { key: 'projects',     label: 'Projects',       icon: FolderKanban },
  { key: 'certificates', label: 'Certificates',   icon: Award },
  { key: 'progress',     label: 'Progress',       icon: TrendingUp },
]

// ═════════ API types (mirror apps/academy/serializers.py) ═════════

type ApiPath = { id: string; title: string; color: string; level: string; courses_count: number; hours: number }
type ApiCourse = {
  id: string; path: string | null; title: string; description: string
  level: string; color: string; hours: number; lessons_count: number
  launched_at: string | null; enrollment_closes_at: string | null; enrollment_open: boolean
}
type LessonKind = 'video' | 'doc' | 'quiz' | 'assignment' | 'project'
type ApiLesson = { id: string; course: string; title: string; kind: LessonKind; duration_seconds: number; order: number }
type ApiVideo = { id: string; title: string; url: string; duration_seconds: number; thumbnail_url: string; instructor: string }
type ApiDocument = { id: string; title: string; file_url: string; file_type: string; pages: number; size_bytes: number }
type ApiQuiz = {
  id: string; title: string; time_limit_minutes: number; passing_score: number
  difficulty: 'Easy' | 'Medium' | 'Hard'; questions: { id: number }[]
}
type ApiAssignment = { id: string; course: string; title: string; instructions: string; due_days: number }
type ApiProject = { id: string; title: string; description: string; tech_stack: string[]; hours: number; color: string }
type ApiEnrollment = { id: string; course: string; enrolled_at: string; completed_at: string | null }
type ProgressStatus = 'not_started' | 'in_progress' | 'completed'
type ApiProgress = { id: number; lesson: string; status: ProgressStatus; seconds_watched: number }
type ApiCertificate = {
  id: string; title: string; course_title: string; path_title: string; hours: number
  instructor: string; verification_code: string; issued_at: string
}
type ApiGoal = { id: number; title: string; target_pct: number; current_pct: number; color: string }
type ApiDashboard = { enrolled_courses: number; learning_hours: number; certificates: number }

// ═════════ Data hooks ═════════

const useList = <T,>(key: string, url: string, params: Record<string, unknown> = {}, enabled = true) =>
  useQuery({ queryKey: ['academy', key, params], queryFn: () => getList<T>(url, params), enabled })

const usePaths = () => useList<ApiPath>('paths', '/academy/paths/')
const useCourses = () => useList<ApiCourse>('courses', '/academy/courses/')

const useDashboard = () =>
  useQuery({
    queryKey: ['academy', 'dashboard'],
    queryFn: async () => (await api.get<ApiDashboard>('/academy/dashboard/')).data,
  })

/** Enrollments + lesson progress, with per-course completion derived from them. */
function useLearning() {
  const enrollments = useList<ApiEnrollment>('enrollments', '/academy/enrollments/')
  const progress = useList<ApiProgress>('progress', '/academy/progress/')
  const lessons = useList<ApiLesson>('lessons', '/academy/lessons/')

  const enrollmentFor = (courseId: string) => enrollments.data?.find((e) => e.course === courseId)
  const doneLessons = new Set((progress.data ?? []).filter((p) => p.status === 'completed').map((p) => p.lesson))
  const pctFor = (c: ApiCourse) => {
    if (enrollmentFor(c.id)?.completed_at) return 100
    if (!c.lessons_count) return 0
    const done = (lessons.data ?? []).filter((l) => l.course === c.id && doneLessons.has(l.id)).length
    return Math.min(100, Math.round((done / c.lessons_count) * 100))
  }
  return { enrollments, progress, lessons, enrollmentFor, pctFor }
}

function useEnroll() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (courseId: string) => api.post(`/academy/courses/${courseId}/enroll/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['academy', 'enrollments'] })
      qc.invalidateQueries({ queryKey: ['academy', 'dashboard'] })
    },
  })
}

function useSetLessonStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ lesson, existing, status }: { lesson: ApiLesson; existing?: ApiProgress; status: ProgressStatus }) => {
      const body = status === 'completed'
        ? { lesson: lesson.id, status, seconds_watched: lesson.duration_seconds, completed_at: new Date().toISOString() }
        : { lesson: lesson.id, status }
      return existing ? api.patch(`/academy/progress/${existing.id}/`, body) : api.post('/academy/progress/', body)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['academy', 'progress'] })
      qc.invalidateQueries({ queryKey: ['academy', 'dashboard'] })
    },
  })
}

// ═════════ Formatting ═════════

const palette = ['#6366f1', '#06b6d4', '#10b981', '#818cf8', '#f59e0b', '#ef4444']

const mmss = (s: number) => (s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '—')

const fileSize = (b: number) =>
  b >= 1_048_576 ? `${(b / 1_048_576).toFixed(1)} MB` : b >= 1024 ? `${Math.round(b / 1024)} KB` : `${b} B`

const kindLabel: Record<LessonKind, string> = {
  video: '▶ Video', doc: '📄 Document', quiz: '❓ Quiz', assignment: '📝 Assignment', project: '🛠 Project',
}

const docColor = (t: string) => (t === 'pdf' ? '#ef4444' : t === 'md' ? '#06b6d4' : '#818cf8')

/** Days until an assignment is due, counted from the enrollment date. */
const daysLeft = (enrolledAt: string, dueDays: number) =>
  Math.ceil((new Date(enrolledAt).getTime() + dueDays * 86_400_000 - Date.now()) / 86_400_000)

const dueLabel = (days: number) => (days < 0 ? 'Overdue' : days === 0 ? 'Today' : `${days} day${days === 1 ? '' : 's'}`)

// ═════════ Reusable UI ═════════

function Card({ children, className = '', style = {}, id }: { children: React.ReactNode; className?: string; style?: React.CSSProperties; id?: string }) {
  return (
    <div id={id} className={`rounded-2xl ${className}`}
      style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 1px 3px rgba(0,0,0,.03), 0 4px 12px rgba(0,0,0,.03)', ...style }}>
      {children}
    </div>
  )
}

function Pill({ children, color = '#6366f1' }: { children: React.ReactNode; color?: string }) {
  return (
    <span className="text-[11px] px-2.5 py-0.5 rounded-full font-semibold"
      style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}>
      {children}
    </span>
  )
}

function ProgressBar({ pct, color = '#6366f1' }: { pct: number; color?: string }) {
  return (
    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}cc)` }}/>
    </div>
  )
}

function Heading({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h1>
        {subtitle && <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}

function Placeholder({ icon: Icon, text, color = 'var(--text-muted)', spin = false, action, className = 'p-10' }: {
  icon: typeof LayoutDashboard; text: string; color?: string; spin?: boolean; action?: React.ReactNode; className?: string
}) {
  return (
    <Card className={`${className} text-center`}>
      <Icon size={22} className={`mx-auto mb-3 ${spin ? 'animate-spin' : ''}`} style={{ color }}/>
      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </Card>
  )
}

/** Loading / error / empty states for a list query; renders children once rows exist. */
function Async<T>({ query, emptyIcon, emptyText, emptyAction, children }: {
  query: UseQueryResult<T[]>; emptyIcon: typeof LayoutDashboard; emptyText: string
  emptyAction?: React.ReactNode; children: (rows: T[]) => React.ReactNode
}) {
  if (query.isPending) return <Placeholder icon={Loader2} spin text="Loading…"/>
  if (query.isError) return <Placeholder icon={AlertCircle} color="#ef4444" text={apiError(query.error)}/>
  if (query.data.length === 0) return <Placeholder icon={emptyIcon} text={emptyText} action={emptyAction}/>
  return <>{children(query.data)}</>
}

function InlineError({ error }: { error: unknown }) {
  return (
    <div className="mb-4 px-4 py-3 rounded-xl text-sm flex items-center gap-2"
      style={{ background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)', color: '#ef4444' }}>
      <AlertCircle size={14}/> {apiError(error)}
    </div>
  )
}

// ═════════ Views ═════════

function DashboardView({ go }: ViewProps) {
  const dash = useDashboard()
  const courses = useCourses()
  const paths = usePaths()
  const assignments = useList<ApiAssignment>('assignments', '/academy/assignments/')
  const { enrollments, progress, enrollmentFor, pctFor } = useLearning()

  const completedLessons = progress.data?.filter((p) => p.status === 'completed').length
  const show = (v: number | undefined) => (v === undefined ? '—' : String(v))
  const stats = [
    { label: 'Enrolled Courses',    value: show(dash.data?.enrolled_courses), color: '#6366f1', icon: BookOpen },
    { label: 'Learning Hours',      value: show(dash.data?.learning_hours),   color: '#06b6d4', icon: Clock },
    { label: 'Certificates Earned', value: show(dash.data?.certificates),     color: '#10b981', icon: Award },
    { label: 'Lessons Completed',   value: show(completedLessons),            color: '#f59e0b', icon: CheckCircle2 },
  ]

  const pathTitle = (id: string | null) => paths.data?.find((p) => p.id === id)?.title ?? ''
  const active = (courses.data ?? []).filter((c) => {
    const e = enrollmentFor(c.id)
    return e && !e.completed_at && pctFor(c) < 100
  }).slice(0, 3)

  const courseTitle = (id: string) => courses.data?.find((c) => c.id === id)?.title ?? ''
  const dueSoon = (assignments.data ?? [])
    .flatMap((a) => {
      const e = enrollmentFor(a.course)
      return e ? [{ ...a, days: daysLeft(e.enrolled_at, a.due_days) }] : []
    })
    .sort((a, b) => a.days - b.days)
    .slice(0, 3)

  const browse = (
    <button onClick={() => go('courses')} className="btn-primary !py-2 !px-4 !text-xs">Browse courses</button>
  )

  return (
    <div>
      <Heading title="Academy Dashboard" subtitle="Your personal learning cockpit"/>
      {dash.isError && <InlineError error={dash.error}/>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {stats.map((s) => (
          <Card key={s.label} className="p-4 sm:p-5" style={{ background: `linear-gradient(135deg, ${s.color}12, transparent)` }}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${s.color}18`, border: `1px solid ${s.color}30` }}>
                <s.icon size={16} style={{ color: s.color }}/>
              </div>
            </div>
            <p className="text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>{s.value}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {/* Continue learning */}
        <Card className="md:col-span-2 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Continue learning</h2>
            <button onClick={() => go('courses')} aria-label="All courses" className="p-2.5 -m-2.5">
              <ChevronRight size={15} style={{ color: 'var(--text-muted)' }}/>
            </button>
          </div>
          {courses.isPending || enrollments.isPending ? (
            <p className="text-sm flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
              <Loader2 size={14} className="animate-spin"/> Loading…
            </p>
          ) : courses.isError || enrollments.isError ? (
            <p className="text-sm" style={{ color: '#ef4444' }}>{apiError(courses.error ?? enrollments.error)}</p>
          ) : active.length === 0 ? (
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              <p className="mb-4">No courses in progress. Enroll in a course to start learning.</p>
              {browse}
            </div>
          ) : active.map((c) => {
            const pct = pctFor(c)
            return (
              <div key={c.id} className="mb-5 last:mb-0 cursor-pointer" onClick={() => go('lessons', c.id)}>
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl flex-shrink-0 flex items-center justify-center"
                    style={{ background: `${c.color}18`, border: `1px solid ${c.color}30` }}>
                    <BookOpen size={17} style={{ color: c.color }}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{c.title}</p>
                    <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
                      {[pathTitle(c.path), `${c.hours}h`, `${c.lessons_count} lessons`].filter(Boolean).join(' · ')}
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1"><ProgressBar pct={pct} color={c.color}/></div>
                      <span className="text-xs font-semibold" style={{ color: c.color }}>{pct}%</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </Card>
        {/* Upcoming */}
        <Card className="p-5 sm:p-6">
          <h2 className="font-semibold mb-5" style={{ color: 'var(--text-primary)' }}>Due soon</h2>
          {assignments.isPending ? (
            <p className="text-sm flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
              <Loader2 size={14} className="animate-spin"/> Loading…
            </p>
          ) : assignments.isError ? (
            <p className="text-sm" style={{ color: '#ef4444' }}>{apiError(assignments.error)}</p>
          ) : dueSoon.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Nothing due. Assignments for your enrolled courses show up here.
            </p>
          ) : dueSoon.map((a) => (
            <div key={a.id} className="mb-4 last:mb-0">
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{a.title}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{courseTitle(a.course)}</p>
              <p className="text-xs mt-1 font-semibold" style={{ color: a.days < 0 ? '#ef4444' : '#f59e0b' }}>
                {a.days < 0 ? 'Overdue' : `Due in ${dueLabel(a.days)}`}
              </p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}

function PathsView({ go }: ViewProps) {
  const paths = usePaths()
  const courses = useCourses()
  const { pctFor } = useLearning()
  return (
    <div>
      <Heading title="Learning Paths" subtitle="Structured, role-based tracks to guide your learning journey"/>
      <Async query={paths} emptyIcon={Route} emptyText="No learning paths published yet.">
        {(rows) => (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rows.map((p) => {
              const done = (courses.data ?? []).filter((c) => c.path === p.id && pctFor(c) === 100).length
              const pct = p.courses_count ? Math.round((done / p.courses_count) * 100) : 0
              return (
                <Card key={p.id} className="p-6 group cursor-pointer transition-all hover:shadow-lg">
                  <div onClick={() => go('courses')}>
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
                      style={{ background: `${p.color}18`, border: `1px solid ${p.color}35` }}>
                      <Route size={18} style={{ color: p.color }}/>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{p.title}</h3>
                    </div>
                    <div className="flex items-center gap-2 mb-4">
                      <Pill color={p.color}>{p.level}</Pill>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {p.courses_count} course{p.courses_count === 1 ? '' : 's'} · {p.hours}h
                      </span>
                    </div>
                    <ProgressBar pct={pct} color={p.color}/>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{done}/{p.courses_count} completed</span>
                      <span className="text-xs font-bold" style={{ color: p.color }}>{pct}%</span>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </Async>
    </div>
  )
}

function CoursesView({ go }: ViewProps) {
  const [search, setSearch] = useState('')
  const courses = useCourses()
  const paths = usePaths()
  const { enrollmentFor, pctFor } = useLearning()
  const enroll = useEnroll()

  const pathTitle = (id: string | null) => paths.data?.find((p) => p.id === id)?.title ?? ''
  const filtered = {
    ...courses,
    data: courses.data?.filter((c) => c.title.toLowerCase().includes(search.toLowerCase())),
  } as UseQueryResult<ApiCourse[]>

  return (
    <div>
      <Heading title="Courses"
        subtitle={courses.data ? `${courses.data.length} course${courses.data.length === 1 ? '' : 's'} spanning AI, DevOps, cloud, and security` : 'Courses spanning AI, DevOps, cloud, and security'}/>
      <div className="relative max-w-sm mb-6">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}/>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search courses…"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}/>
      </div>
      {enroll.isError && <InlineError error={enroll.error}/>}
      <Async query={filtered} emptyIcon={BookOpen}
        emptyText={search ? `No courses match "${search}".` : 'No courses published yet.'}>
        {(rows) => (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rows.map((c) => {
              const enrolled = !!enrollmentFor(c.id)
              const pct = enrolled ? pctFor(c) : 0
              const enrolling = enroll.isPending && enroll.variables === c.id
              const closed = !enrolled && !!c.enrollment_closes_at && !timeLeft(c.enrollment_closes_at)
              return (
                <Card key={c.id} className="overflow-hidden group transition-all hover:shadow-lg">
                  <div className="h-1.5" style={{ background: c.color }}/>
                  <div className="p-6">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
                        style={{ background: `${c.color}18`, border: `1px solid ${c.color}30` }}>
                        <BookOpen size={16} style={{ color: c.color }}/>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm leading-tight mb-1" style={{ color: 'var(--text-primary)' }}>{c.title}</h3>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{pathTitle(c.path)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mb-4 flex-wrap">
                      <Pill color={c.color}>{c.level}</Pill>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>· {c.hours}h · {c.lessons_count} lessons</span>
                    </div>
                    {/* Live time left to enroll — only for courses with a deadline you haven't joined yet */}
                    {!enrolled && c.enrollment_closes_at && (
                      <div className="-mt-2 mb-3"><EnrollCountdown closesAt={c.enrollment_closes_at} compact/></div>
                    )}
                    <ProgressBar pct={pct} color={c.color}/>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        {!enrolled ? 'Not enrolled' : pct === 100 ? '✓ Completed' : pct === 0 ? 'Enrolled' : `${pct}% complete`}
                      </span>
                      <button
                        onClick={() => (enrolled ? go('lessons', c.id) : enroll.mutate(c.id))}
                        disabled={enrolling || closed}
                        className="text-[11px] font-semibold flex items-center gap-1 py-2 pl-3 -my-2 -mr-1 transition-opacity hover:opacity-70 disabled:opacity-50"
                        style={{ color: c.color }}>
                        {enrolling ? 'Enrolling…' : closed ? 'Enrollment closed' : !enrolled ? 'Enroll' : pct === 100 ? 'Review' : 'Continue'} <ChevronRight size={11}/>
                      </button>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </Async>
    </div>
  )
}

function LessonsView({ go, courseId }: ViewProps) {
  const courses = useCourses()
  const { progress, enrollments } = useLearning()
  const setStatus = useSetLessonStatus()

  // Explicit selection → first enrolled course → first course in the catalog
  const course =
    courses.data?.find((c) => c.id === courseId) ??
    courses.data?.find((c) => enrollments.data?.some((e) => e.course === c.id)) ??
    courses.data?.[0]
  const lessons = useList<ApiLesson>('lessons', '/academy/lessons/', { course: course?.id }, !!course)

  const progressFor = (lessonId: string) => progress.data?.find((p) => p.lesson === lessonId)
  const statusOf = (lessonId: string): ProgressStatus => progressFor(lessonId)?.status ?? 'not_started'

  const statusIcon = (s: ProgressStatus) => {
    if (s === 'completed') return <CheckCircle2 size={16} style={{ color: '#10b981' }}/>
    if (s === 'in_progress') return <Circle size={16} className="animate-pulse" style={{ color: '#06b6d4' }}/>
    return <Circle size={16} style={{ color: 'var(--text-muted)' }}/>
  }

  if (courses.isPending) return <><Heading title="Lessons"/><Placeholder icon={Loader2} spin text="Loading…"/></>
  if (courses.isError) return <><Heading title="Lessons"/><Placeholder icon={AlertCircle} color="#ef4444" text={apiError(courses.error)}/></>
  if (!course) return <><Heading title="Lessons"/><Placeholder icon={PlayCircle} text="No courses published yet."/></>

  const rows = [...(lessons.data ?? [])].sort((a, b) => a.order - b.order)
  const done = rows.filter((l) => statusOf(l.id) === 'completed').length
  const pct = rows.length ? Math.round((done / rows.length) * 100) : 0

  return (
    <div>
      <Heading title="Lessons" subtitle={`${course.title} · ${course.lessons_count} lessons`} right={
        <select value={course.id} onChange={(e) => go('lessons', e.target.value)}
          className="text-sm px-3 py-2.5 sm:py-2 rounded-xl outline-none w-full sm:w-auto sm:max-w-[16rem]"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
          {courses.data.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      }/>
      {setStatus.isError && <InlineError error={setStatus.error}/>}
      <Async query={lessons} emptyIcon={PlayCircle} emptyText="This course has no lessons yet.">
        {() => (
          <Card className="p-4">
            <div className="mb-4 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Course progress</span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{done}/{rows.length} complete</span>
              </div>
              <ProgressBar pct={pct} color={course.color}/>
            </div>
            <ul className="space-y-1">
              {rows.map((l) => {
                const s = statusOf(l.id)
                const busy = setStatus.isPending && setStatus.variables?.lesson.id === l.id
                return (
                  <li key={l.id} className="flex items-center gap-3 px-3 py-3 rounded-xl transition-colors"
                    style={{ background: s === 'in_progress' ? 'rgba(6,182,212,.06)' : 'transparent' }}>
                    <div className="flex-shrink-0">{statusIcon(s)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{l.title}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {kindLabel[l.kind] ?? l.kind} · {mmss(l.duration_seconds)}
                      </p>
                    </div>
                    {s === 'completed' ? (
                      <span className="text-xs font-semibold flex-shrink-0" style={{ color: '#10b981' }}>Done</span>
                    ) : (
                      <button disabled={busy}
                        onClick={() => setStatus.mutate({ lesson: l, existing: progressFor(l.id), status: s === 'in_progress' ? 'completed' : 'in_progress' })}
                        className="flex-shrink-0 whitespace-nowrap text-xs font-semibold px-3 py-2 sm:py-1.5 rounded-lg transition-opacity hover:opacity-80 disabled:opacity-50"
                        style={{ background: '#6366f118', color: '#6366f1', border: '1px solid #6366f130' }}>
                        {busy ? 'Saving…' : s === 'in_progress' ? 'Mark complete' : 'Start'}
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </Card>
        )}
      </Async>
    </div>
  )
}

function VideosView() {
  const videos = useList<ApiVideo>('videos', '/academy/videos/')
  return (
    <div>
      <Heading title="Videos" subtitle="Curated video library from expert instructors"/>
      <Async query={videos} emptyIcon={Video} emptyText="No videos published yet.">
        {(rows) => (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rows.map((v, i) => {
              const color = palette[i % palette.length]
              return (
                <a key={v.id} href={v.url} target="_blank" rel="noreferrer">
                  <Card className="overflow-hidden group cursor-pointer transition-all hover:shadow-lg">
                    {/* Thumbnail */}
                    <div className="aspect-video relative flex items-center justify-center"
                      style={{ background: v.thumbnail_url ? `center / cover url("${v.thumbnail_url}")` : `linear-gradient(135deg, ${color}, ${color}88)` }}>
                      <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur flex items-center justify-center group-hover:scale-110 transition-transform">
                        <PlayCircle size={26} className="text-white" strokeWidth={2.5}/>
                      </div>
                      <span className="absolute bottom-2 right-2 text-[11px] font-semibold bg-black/60 text-white px-2 py-0.5 rounded">
                        {mmss(v.duration_seconds)}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-semibold mb-1.5 leading-snug" style={{ color: 'var(--text-primary)' }}>{v.title}</h3>
                      {v.instructor && (
                        <div className="flex items-center text-xs" style={{ color: 'var(--text-muted)' }}>
                          <span className="flex items-center gap-1"><User size={11}/>{v.instructor}</span>
                        </div>
                      )}
                    </div>
                  </Card>
                </a>
              )
            })}
          </div>
        )}
      </Async>
    </div>
  )
}

function DocumentsView() {
  const documents = useList<ApiDocument>('documents', '/academy/documents/')
  return (
    <div>
      <Heading title="Documents" subtitle="Reference materials, guides, and cheat sheets"/>
      <Async query={documents} emptyIcon={FileText} emptyText="No documents published yet.">
        {(rows) => (
          <Card className="overflow-hidden">
            {rows.map((d, i) => {
              const color = docColor(d.file_type)
              return (
                <div key={d.id}
                  className={`flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-4 transition-colors ${i > 0 ? 'border-t' : ''}`}
                  style={{ borderColor: 'var(--border)' }}
                  onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.background = 'var(--surface-2)'}
                  onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.background = 'transparent'}>
                  <div className="w-11 h-11 rounded-xl flex-shrink-0 flex items-center justify-center"
                    style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                    <FileText size={17} style={{ color }}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold break-words" style={{ color: 'var(--text-primary)' }}>{d.title}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {d.file_type.toUpperCase()} · {d.pages} pages · {fileSize(d.size_bytes)}
                    </p>
                  </div>
                  <a href={d.file_url} target="_blank" rel="noreferrer" aria-label={`Download ${d.title}`}
                    className="flex-shrink-0 flex items-center gap-1.5 text-xs font-semibold px-3 py-2.5 sm:py-1.5 rounded-lg"
                    style={{ background: 'var(--surface-2)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                    <Download size={12}/> <span className="hidden sm:inline">Download</span>
                  </a>
                </div>
              )
            })}
          </Card>
        )}
      </Async>
    </div>
  )
}

function QuizzesView() {
  const quizzes = useList<ApiQuiz>('quizzes', '/academy/quizzes/')
  return (
    <div>
      <Heading title="Quizzes" subtitle="Test your understanding and track improvement"/>
      <Async query={quizzes} emptyIcon={HelpCircle} emptyText="No quizzes published yet.">
        {(rows) => (
          <div className="grid md:grid-cols-2 gap-4">
            {rows.map((q) => (
              <Card key={q.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: 'rgba(139,92,246,.15)', border: '1px solid rgba(139,92,246,.3)' }}>
                    <HelpCircle size={17} style={{ color: '#8b5cf6' }}/>
                  </div>
                  <Pill color={q.difficulty === 'Easy' ? '#10b981' : q.difficulty === 'Medium' ? '#f59e0b' : '#ef4444'}>
                    {q.difficulty}
                  </Pill>
                </div>
                <h3 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>{q.title}</h3>
                <div className="text-xs flex flex-wrap items-center gap-x-3 gap-y-1" style={{ color: 'var(--text-muted)' }}>
                  <span>{q.questions.length} questions</span>
                  <span>·</span>
                  <span>{q.time_limit_minutes} min</span>
                  <span>·</span>
                  <span>Pass mark {q.passing_score}%</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Async>
    </div>
  )
}

function AssignmentsView() {
  const assignments = useList<ApiAssignment>('assignments', '/academy/assignments/')
  const courses = useCourses()
  const { enrollmentFor } = useLearning()
  const courseTitle = (id: string) => courses.data?.find((c) => c.id === id)?.title ?? ''
  return (
    <div>
      <Heading title="Assignments" subtitle="Hands-on tasks to apply what you've learned"/>
      <Async query={assignments} emptyIcon={ClipboardList} emptyText="No assignments published yet.">
        {(rows) => (
          <Card className="overflow-hidden">
            <div className="hidden sm:grid grid-cols-12 px-5 py-3 text-[11px] font-bold uppercase tracking-wider"
              style={{ background: 'var(--surface-2)', color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>
              <span className="col-span-7">Assignment</span>
              <span className="col-span-3">Due</span>
              <span className="col-span-2">Status</span>
            </div>
            {rows.map((a, i) => {
              const e = enrollmentFor(a.course)
              const days = e ? daysLeft(e.enrolled_at, a.due_days) : null
              const overdue = days !== null && days < 0
              return (
                <div key={a.id} className={`flex flex-col gap-2 sm:grid sm:grid-cols-12 sm:items-center sm:gap-0 px-4 sm:px-5 py-4 transition-colors ${i > 0 ? 'border-t' : ''}`}
                  style={{ borderColor: 'var(--border)' }}
                  onMouseEnter={ev => (ev.currentTarget as HTMLDivElement).style.background = 'var(--surface-2)'}
                  onMouseLeave={ev => (ev.currentTarget as HTMLDivElement).style.background = 'transparent'}>
                  <div className="col-span-7 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{a.title}</p>
                    <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>{courseTitle(a.course)}</p>
                  </div>
                  {/* Phones: due + status share one line under the title; sm+: wrapper dissolves into grid cells */}
                  <div className="flex items-center justify-between gap-3 sm:contents">
                  <span className="col-span-3 text-xs font-medium" style={{ color: overdue ? '#ef4444' : 'var(--text-secondary)' }}>
                    {overdue && <AlertCircle size={12} className="inline mr-1 align-text-bottom"/>}
                    <span className="sm:hidden" style={{ color: 'var(--text-muted)' }}>Due: </span>
                    {days === null ? `${a.due_days} days after enrolling` : dueLabel(days)}
                  </span>
                  <span className="col-span-2 flex-shrink-0">
                    <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap"
                      style={e ? { background: 'rgba(6,182,212,.1)', color: '#06b6d4' } : { background: 'rgba(100,116,139,.1)', color: '#64748b' }}>
                      {e ? 'Open' : 'Not enrolled'}
                    </span>
                  </span>
                  </div>
                </div>
              )
            })}
          </Card>
        )}
      </Async>
    </div>
  )
}

function ProjectsView() {
  const projects = useList<ApiProject>('projects', '/academy/projects/')
  return (
    <div>
      <Heading title="Projects" subtitle="Real-world capstone projects to build your portfolio"/>
      <Async query={projects} emptyIcon={FolderKanban} emptyText="No projects published yet.">
        {(rows) => (
          <div className="grid md:grid-cols-2 gap-5">
            {rows.map((p) => (
              <Card key={p.id} className="p-6 group transition-all hover:shadow-lg">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{ background: `${p.color}18`, border: `1px solid ${p.color}35` }}>
                    <FolderKanban size={18} style={{ color: p.color }}/>
                  </div>
                  <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <Clock size={11}/> {p.hours}h
                  </span>
                </div>
                <h3 className="font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{p.title}</h3>
                <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>{p.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.tech_stack.map((t) => <Pill key={t} color={p.color}>{t}</Pill>)}
                </div>
              </Card>
            ))}
          </div>
        )}
      </Async>
    </div>
  )
}

function CertificatesView() {
  const certificates = useList<ApiCertificate>('certificates', '/academy/certificates/')
  return (
    <div>
      <Heading title="Certificates" subtitle="Verifiable credentials for every completion"/>
      <Async query={certificates} emptyIcon={Award} emptyText="No certificates yet. Complete a course to earn one.">
        {(rows) => (
          <div className="grid md:grid-cols-2 gap-5">
            {rows.map((c, i) => {
              const color = palette[i % palette.length]
              return (
                <Card key={c.id} className="overflow-hidden relative">
                  <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
                    style={{ background: `radial-gradient(circle at top right, ${color}, transparent 70%)` }}/>
                  <div className="p-5 sm:p-7 relative">
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                        style={{ background: `linear-gradient(135deg, ${color}, ${color}88)`, boxShadow: `0 6px 24px ${color}44` }}>
                        <Trophy size={20} className="text-white"/>
                      </div>
                      <span className="flex items-center gap-1 text-[11px] font-bold" style={{ color: '#10b981' }}>
                        <CheckCircle2 size={12}/> Verified
                      </span>
                    </div>
                    <p className="text-[11px] font-bold uppercase tracking-widest mb-1" style={{ color }}>Certificate of Completion</p>
                    <h3 className="font-bold text-lg mb-3" style={{ color: 'var(--text-primary)' }}>{c.title}</h3>
                    <div className="text-xs space-y-1" style={{ color: 'var(--text-muted)' }}>
                      <p>Issued: <span style={{ color: 'var(--text-secondary)' }}>{new Date(c.issued_at).toLocaleDateString()}</span></p>
                      {c.instructor && <p>Instructor: <span style={{ color: 'var(--text-secondary)' }}>{c.instructor}</span></p>}
                      <p>Course duration: <span style={{ color: 'var(--text-secondary)' }}>{c.hours} hours</span></p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 text-xs" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                      <ShieldCheck size={13} style={{ color }}/>
                      Verification code <code className="font-mono font-semibold break-all" style={{ color: 'var(--text-secondary)' }}>{c.verification_code}</code>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </Async>
    </div>
  )
}

function ProgressView({ go }: ViewProps) {
  const dash = useDashboard()
  const courses = useCourses()
  const goals = useList<ApiGoal>('goals', '/academy/goals/')
  const { enrollments, progress, lessons, enrollmentFor, pctFor } = useLearning()

  const enrolled = (courses.data ?? []).filter((c) => enrollmentFor(c.id))
  const overall = enrolled.length ? Math.round(enrolled.reduce((n, c) => n + pctFor(c), 0) / enrolled.length) : null
  const enrolledIds = new Set(enrolled.map((c) => c.id))
  const lessonTotal = (lessons.data ?? []).filter((l) => enrolledIds.has(l.course)).length
  const completedIds = new Set((progress.data ?? []).filter((p) => p.status === 'completed').map((p) => p.lesson))
  const lessonDone = (lessons.data ?? []).filter((l) => enrolledIds.has(l.course) && completedIds.has(l.id)).length
  const loading = courses.isPending || enrollments.isPending

  return (
    <div>
      <Heading title="Progress" subtitle="Your learning progress across enrolled courses"/>
      {(courses.isError || enrollments.isError) && <InlineError error={courses.error ?? enrollments.error}/>}

      {/* Overall progress */}
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <Card className="p-6">
          <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#6366f1' }}>Overall</p>
          <p className="text-4xl font-extrabold mb-1 gradient-text">{loading || overall === null ? '—' : `${overall}%`}</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {enrolled.length ? `Across ${enrolled.length} enrolled course${enrolled.length === 1 ? '' : 's'}` : 'Enroll in a course to start tracking'}
          </p>
          <div className="mt-4"><ProgressBar pct={overall ?? 0} color="#6366f1"/></div>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#06b6d4' }}>Lessons</p>
          <p className="text-4xl font-extrabold mb-1" style={{ color: 'var(--text-primary)' }}>{loading ? '—' : `${lessonDone}/${lessonTotal}`}</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Completed in your enrolled courses</p>
          <div className="mt-4"><ProgressBar pct={lessonTotal ? Math.round((lessonDone / lessonTotal) * 100) : 0} color="#06b6d4"/></div>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#10b981' }}>Learning Hours</p>
          <p className="text-4xl font-extrabold mb-1" style={{ color: 'var(--text-primary)' }}>{dash.data ? `${dash.data.learning_hours}h` : '—'}</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Time logged on completed lessons</p>
        </Card>
      </div>

      {/* Per-course progress */}
      <Card className="p-6 mb-6">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp size={15} style={{ color: '#6366f1' }}/>
          <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Course progress</h2>
        </div>
        {loading ? (
          <p className="text-sm flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
            <Loader2 size={14} className="animate-spin"/> Loading…
          </p>
        ) : enrolled.length === 0 ? (
          <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            <p className="mb-4">You aren't enrolled in any courses yet.</p>
            <button onClick={() => go('courses')} className="btn-primary !py-2 !px-4 !text-xs">Browse courses</button>
          </div>
        ) : enrolled.map((c) => (
          <div key={c.id} className="mb-4 last:mb-0">
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <span className="text-sm min-w-0" style={{ color: 'var(--text-primary)' }}>{c.title}</span>
              <span className="text-xs font-bold" style={{ color: c.color }}>{pctFor(c)}%</span>
            </div>
            <ProgressBar pct={pctFor(c)} color={c.color}/>
          </div>
        ))}
      </Card>

      {/* Goals */}
      <div className="flex items-center gap-2 mb-4">
        <Target size={15} style={{ color: '#f59e0b' }}/>
        <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Active goals</h2>
      </div>
      <Async query={goals} emptyIcon={Target} emptyText="No study goals set yet.">
        {(rows) => (
          <Card className="p-6">
            {rows.map((g) => {
              const pct = g.target_pct ? Math.min(100, Math.round((g.current_pct / g.target_pct) * 100)) : 0
              return (
                <div key={g.id} className="mb-4 last:mb-0">
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <span className="text-sm min-w-0" style={{ color: 'var(--text-primary)' }}>{g.title}</span>
                    <span className="text-xs font-bold" style={{ color: g.color }}>{pct}%</span>
                  </div>
                  <ProgressBar pct={pct} color={g.color}/>
                </div>
              )
            })}
          </Card>
        )}
      </Async>
    </div>
  )
}

// ═════════ CLI Cheat Sheet ═════════

type CliCommand = { cmd: string; desc: string }
type CliCategory = { key: string; title: string; color: string; icon: string; commands: CliCommand[] }

const cliCategories: CliCategory[] = [
  {
    key: 'sudoops', title: 'SudoOps CLI', color: '#6366f1', icon: '⚡',
    commands: [
      { cmd: 'sudoops login',                           desc: 'Authenticate against your SudoOps workspace' },
      { cmd: 'sudoops agent list',                      desc: 'List all agents in the current workspace' },
      { cmd: 'sudoops agent create <name> --type=devops', desc: 'Deploy a new agent (types: devops|cloud|security|research)' },
      { cmd: 'sudoops agent start <id>',                desc: 'Start a paused agent' },
      { cmd: 'sudoops agent stop <id>',                 desc: 'Pause a running agent' },
      { cmd: 'sudoops agent logs <id> -f',              desc: 'Stream live agent logs' },
      { cmd: 'sudoops pipeline run <name>',             desc: 'Trigger a pipeline manually' },
      { cmd: 'sudoops pipeline status <run-id>',        desc: 'Show a pipeline run\'s current status' },
      { cmd: 'sudoops deploy --env=prod --version=1.2.3', desc: 'Deploy a specific version to an environment' },
      { cmd: 'sudoops rollback --to=<version>',         desc: 'Roll back the last deploy in the current env' },
    ],
  },
  {
    key: 'git', title: 'Git', color: '#f97316', icon: '⎇',
    commands: [
      { cmd: 'git status',                              desc: 'Show working-tree state' },
      { cmd: 'git switch -c feat/my-feature',           desc: 'Create and check out a new branch' },
      { cmd: 'git add -p',                              desc: 'Stage changes interactively (hunk by hunk)' },
      { cmd: 'git commit -m "feat: <message>"',         desc: 'Commit staged changes with a message' },
      { cmd: 'git push -u origin HEAD',                 desc: 'Push current branch and set upstream' },
      { cmd: 'git fetch --prune',                       desc: 'Fetch remote and prune deleted branches' },
      { cmd: 'git rebase -i main',                      desc: 'Interactively rebase onto main' },
      { cmd: 'git log --oneline --graph --all',         desc: 'Compact colourful log of all branches' },
      { cmd: 'git stash push -m "wip"',                 desc: 'Save uncommitted changes with a label' },
      { cmd: 'git restore --staged <file>',             desc: 'Unstage a file (safe, non-destructive)' },
    ],
  },
  {
    key: 'docker', title: 'Docker', color: '#06b6d4', icon: '🐳',
    commands: [
      { cmd: 'docker ps -a',                            desc: 'List all containers (running + stopped)' },
      { cmd: 'docker build -t <image>:<tag> .',         desc: 'Build an image from the current Dockerfile' },
      { cmd: 'docker run -d -p 8080:80 --name <n> <img>',desc: 'Run a container detached, publishing port 8080' },
      { cmd: 'docker exec -it <container> sh',          desc: 'Open an interactive shell in a running container' },
      { cmd: 'docker logs -f <container>',              desc: 'Follow container logs' },
      { cmd: 'docker compose up -d',                    desc: 'Start all services in docker-compose.yml' },
      { cmd: 'docker compose down -v',                  desc: 'Stop services and remove named volumes' },
      { cmd: 'docker image prune -a',                   desc: 'Remove all unused images (frees disk)' },
      { cmd: 'docker inspect <container>',              desc: 'Print detailed JSON info for a container' },
      { cmd: 'docker system df',                        desc: 'Show disk usage per Docker object type' },
    ],
  },
  {
    key: 'kubectl', title: 'Kubernetes', color: '#818cf8', icon: '☸️',
    commands: [
      { cmd: 'kubectl get pods -A',                     desc: 'List pods across all namespaces' },
      { cmd: 'kubectl describe pod <pod> -n <ns>',      desc: 'Show detailed info + recent events for a pod' },
      { cmd: 'kubectl logs -f <pod> -c <container>',    desc: 'Stream logs from a specific container' },
      { cmd: 'kubectl exec -it <pod> -- sh',            desc: 'Open a shell inside a running pod' },
      { cmd: 'kubectl apply -f manifest.yaml',          desc: 'Create or update resources from a manifest' },
      { cmd: 'kubectl delete -f manifest.yaml',         desc: 'Delete resources declared in a manifest' },
      { cmd: 'kubectl rollout restart deploy/<name>',   desc: 'Trigger a zero-downtime rolling restart' },
      { cmd: 'kubectl scale deploy/<name> --replicas=5', desc: 'Scale a deployment to N replicas' },
      { cmd: 'kubectl port-forward svc/<name> 8080:80', desc: 'Forward a local port to a cluster service' },
      { cmd: 'kubectl top pods --sort-by=memory',       desc: 'Show pod resource usage, sorted by memory' },
    ],
  },
  {
    key: 'terraform', title: 'Terraform', color: '#a855f7', icon: '🌍',
    commands: [
      { cmd: 'terraform init',                          desc: 'Initialise providers and backend' },
      { cmd: 'terraform fmt -recursive',                desc: 'Auto-format all .tf files in the tree' },
      { cmd: 'terraform validate',                      desc: 'Check config for syntax and internal consistency' },
      { cmd: 'terraform plan -out=tfplan',              desc: 'Compute changes and save to a plan file' },
      { cmd: 'terraform apply tfplan',                  desc: 'Apply a previously saved plan' },
      { cmd: 'terraform apply -target=<addr>',          desc: 'Apply only a specific resource (surgical)' },
      { cmd: 'terraform destroy -target=<addr>',        desc: 'Destroy a single resource without touching others' },
      { cmd: 'terraform state list',                    desc: 'List all resources tracked in state' },
      { cmd: 'terraform state mv <src> <dst>',          desc: 'Move a resource within state without destroy/create' },
      { cmd: 'terraform workspace select <name>',       desc: 'Switch to a named workspace' },
    ],
  },
  {
    key: 'aws', title: 'AWS CLI', color: '#f59e0b', icon: '☁️',
    commands: [
      { cmd: 'aws configure sso',                       desc: 'Set up SSO login (recommended over static keys)' },
      { cmd: 'aws sts get-caller-identity',             desc: 'Verify the currently authenticated identity' },
      { cmd: 'aws s3 ls',                               desc: 'List all S3 buckets in the account' },
      { cmd: 'aws s3 sync ./dist s3://<bucket>/prod',   desc: 'Sync a local dir up to an S3 bucket path' },
      { cmd: 'aws ec2 describe-instances --output=table',desc: 'Human-readable table of EC2 instances' },
      { cmd: 'aws logs tail /aws/lambda/<fn> --follow', desc: 'Stream CloudWatch logs for a Lambda' },
      { cmd: 'aws eks update-kubeconfig --name <cluster>', desc: 'Update local kubeconfig to talk to an EKS cluster' },
      { cmd: 'aws secretsmanager get-secret-value --secret-id <id>', desc: 'Fetch a secret value (JSON in payload)' },
    ],
  },
  {
    key: 'shell', title: 'Linux & Bash', color: '#10b981', icon: '🖥️',
    commands: [
      { cmd: 'grep -rin "TODO" .',                      desc: 'Recursively find TODOs, case-insensitive, with line numbers' },
      { cmd: 'find . -name "*.log" -mtime +7 -delete',  desc: 'Delete .log files older than 7 days' },
      { cmd: 'tail -f /var/log/app.log',                desc: 'Follow appended log lines in real time' },
      { cmd: 'ps aux | grep <process>',                 desc: 'List processes matching a name' },
      { cmd: 'lsof -i :3000',                           desc: 'Show what is listening on port 3000' },
      { cmd: 'du -sh */ | sort -h',                     desc: 'Size of each top-level dir, sorted human-readable' },
      { cmd: 'curl -sSL <url> | jq .',                  desc: 'Fetch a URL and pretty-print the JSON body' },
      { cmd: 'ssh -L 5432:localhost:5432 user@host',    desc: 'Open a local tunnel to a remote Postgres' },
      { cmd: 'chmod +x script.sh && ./script.sh',       desc: 'Make script executable and run it' },
      { cmd: 'history | grep <cmd>',                    desc: 'Find previous shell commands matching a keyword' },
    ],
  },
]

function CommandRow({ cmd, desc, color }: CliCommand & { color: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {}
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[1fr_1fr_auto] gap-x-4 gap-y-1 items-center px-3 sm:px-4 py-3 rounded-xl transition-colors group"
      style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}
      onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.background = 'var(--surface-2)'}
      onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.background = 'var(--surface)'}>
      <code className="text-[13px] font-mono tracking-tight break-words sm:truncate" style={{ color }}>
        <span style={{ color: 'var(--text-muted)' }}>$ </span>{cmd}
      </code>
      <span className="text-xs sm:truncate" style={{ color: 'var(--text-secondary)' }}>{desc}</span>
      <button onClick={copy}
        className="col-start-2 row-start-1 row-span-2 sm:col-start-auto sm:row-start-auto sm:row-span-1 flex items-center gap-1 text-[11px] font-semibold px-2.5 py-2 sm:py-1.5 rounded-lg transition-all opacity-70 group-hover:opacity-100"
        style={{
          background: copied ? 'rgba(16,185,129,.12)' : 'var(--surface-2)',
          color: copied ? '#10b981' : 'var(--text-secondary)',
          border: `1px solid ${copied ? 'rgba(16,185,129,.3)' : 'var(--border)'}`,
        }}>
        {copied ? <><Check size={11}/> Copied</> : <><Copy size={11}/> Copy</>}
      </button>
    </div>
  )
}

function CliSheetView() {
  const [search, setSearch] = useState('')
  const [openKey, setOpenKey] = useState<string>(cliCategories[0].key)

  const q = search.toLowerCase().trim()
  const filtered = cliCategories
    .map((cat) => ({
      ...cat,
      commands: q
        ? cat.commands.filter(c => c.cmd.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q))
        : cat.commands,
    }))
    .filter(cat => cat.commands.length > 0)

  return (
    <div>
      <Heading title="CLI Cheat Sheet"
        subtitle="Copy-paste-ready commands for the SudoOps stack — agents, git, docker, k8s, terraform, cloud, shell."
        right={
          <span className="hidden md:flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-lg"
            style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
            <Terminal size={12}/> {cliCategories.reduce((n, c) => n + c.commands.length, 0)} commands
          </span>
        }/>

      {/* Search + jump chips */}
      <div className="mb-6">
        <div className="relative mb-4">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}/>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search commands (e.g. 'branch', 'apply', 'logs')…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}/>
        </div>
        <div className="flex flex-wrap gap-2">
          {cliCategories.map((c) => (
            <button key={c.key} onClick={() => setOpenKey(c.key)}
              className="text-xs font-semibold px-3 py-2 sm:py-1.5 rounded-full transition-all"
              style={{
                background: openKey === c.key ? `${c.color}18` : 'var(--surface)',
                color: openKey === c.key ? c.color : 'var(--text-secondary)',
                border: `1px solid ${openKey === c.key ? `${c.color}55` : 'var(--border)'}`,
              }}>
              <span className="mr-1">{c.icon}</span> {c.title}
            </button>
          ))}
        </div>
      </div>

      {/* Category cards */}
      <div className="space-y-6">
        {filtered.map((cat) => (
          <Card key={cat.key} id={cat.key} className="overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-3 px-4 sm:px-6 py-4"
              style={{
                borderBottom: '1px solid var(--border)',
                background: `linear-gradient(90deg, ${cat.color}0f, transparent)`,
              }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base"
                style={{ background: `${cat.color}18`, border: `1px solid ${cat.color}35` }}>
                {cat.icon}
              </div>
              <div className="flex-1">
                <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>{cat.title}</h2>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {cat.commands.length} command{cat.commands.length === 1 ? '' : 's'}
                </p>
              </div>
              <a href={`#${cat.key}`}
                className="text-[11px] font-semibold hover:opacity-70 transition-opacity"
                style={{ color: cat.color }}>
                # {cat.key}
              </a>
            </div>
            {/* Command rows */}
            <div className="p-3 space-y-2">
              {cat.commands.map((c, i) => (
                <CommandRow key={i} cmd={c.cmd} desc={c.desc} color={cat.color}/>
              ))}
            </div>
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card className="p-10 text-center">
            <Terminal size={24} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }}/>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              No commands match <span className="font-mono">"{search}"</span>
            </p>
          </Card>
        )}
      </div>

      {/* Footer tip */}
      <div className="mt-6 p-4 rounded-xl flex items-start gap-3"
        style={{ background: 'rgba(99,102,241,.06)', border: '1px solid rgba(99,102,241,.2)' }}>
        <Zap size={16} style={{ color: '#6366f1' }} className="mt-0.5 flex-shrink-0"/>
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Tip</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Ask the <span className="font-semibold" style={{ color: '#6366f1' }}>SudoOps AI Tutor</span> to explain any command,
            generate a variation, or turn a workflow into an automation.
          </p>
        </div>
      </div>
    </div>
  )
}

// ═════════ Main page ═════════

const viewComponents: Record<View, (props: ViewProps) => JSX.Element> = {
  dashboard: DashboardView,
  paths: PathsView,
  courses: CoursesView,
  lessons: LessonsView,
  videos: VideosView,
  documents: DocumentsView,
  cli: CliSheetView,
  quizzes: QuizzesView,
  assignments: AssignmentsView,
  projects: ProjectsView,
  certificates: CertificatesView,
  progress: ProgressView,
}

export default function Academy() {
  // ?view=courses (e.g. from the Home page's "Enroll now") opens straight on that tab
  const [params] = useSearchParams()
  const [view, setView] = useState<View>(() => {
    const v = params.get('view')
    return v && v in viewComponents ? (v as View) : 'dashboard'
  })
  const [courseId, setCourseId] = useState<string | null>(null)
  const CurrentView = viewComponents[view]
  const navRef = useRef<HTMLElement>(null)

  // Below lg the nav is a horizontally scrolling tab strip — keep the active tab in view
  // (also when the view changes from inside the content, e.g. "Browse courses").
  useEffect(() => {
    const nav = navRef.current
    const btn = nav?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!nav || !btn || nav.scrollWidth <= nav.clientWidth) return
    nav.scrollTo({ left: btn.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2, behavior: 'smooth' })
  }, [view])

  const go = (next: View, nextCourseId?: string) => {
    if (nextCourseId) setCourseId(nextCourseId)
    setView(next)
  }

  return (
    <div className="pt-[62px] min-h-screen" style={{ background: 'var(--bg)' }}>
      <div className="max-w-7xl mx-auto px-6 py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 lg:gap-8">

        {/* Sidebar (lg+) / scrollable tab strip (below lg) */}
        <aside className="lg:sticky lg:top-[80px] self-start min-w-0">
          <div className="flex items-center gap-2 mb-4 lg:mb-6 px-2">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#6366f1,#06b6d4)', boxShadow: '0 4px 14px rgba(99,102,241,.35)' }}>
              <GraduationCap size={18} className="text-white"/>
            </div>
            <div>
              <p className="text-sm font-bold gradient-text">Academy</p>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Learn · Practice · Certify</p>
            </div>
          </div>
          <nav ref={navRef}
            className="relative flex gap-1.5 overflow-x-auto -mx-6 px-6 lg:block lg:space-y-0.5 lg:overflow-visible lg:mx-0 lg:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {navItems.map((n) => {
              const active = view === n.key
              return (
                <button key={n.key} onClick={() => setView(n.key)} aria-current={active ? 'page' : undefined}
                  className={`flex-shrink-0 lg:w-full flex items-center gap-2 lg:gap-3 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all text-left border lg:border-0 lg:border-l-2 ${
                    active ? 'border-indigo-500/30 lg:border-l-indigo-500 lg:pl-[10px]' : 'border-transparent'}`}
                  style={{
                    background: active ? 'linear-gradient(90deg, rgba(99,102,241,.12), rgba(6,182,212,.06))' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}>
                  <n.icon size={16} style={{ color: active ? '#6366f1' : 'currentColor' }}/>
                  {n.label}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Content */}
        <main className="min-w-0">
          <CurrentView go={go} courseId={courseId}/>
        </main>
      </div>
    </div>
  )
}
