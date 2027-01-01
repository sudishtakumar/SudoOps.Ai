import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { getList } from '@/lib/api'
import { EnrollCountdown, launchedAgo } from '@/components/academy/EnrollCountdown'

/* ═════════════════════════════════════════════
   JUST LAUNCHED — the newest Academy courses still
   open for enrollment, each with a live countdown to
   its deadline. Set the dates in Django admin →
   Courses. Hidden when there's nothing to show (or
   the API is unreachable) — it's a bonus row.
   ═════════════════════════════════════════════ */

type RecentCourse = {
  id: string; title: string; level: string; color: string; hours: number
  lessons_count: number; launched_at: string; enrollment_closes_at: string | null
}

export default function JustLaunched() {
  const { data: courses = [] } = useQuery({
    queryKey: ['academy', 'recent'],
    queryFn: () => getList<RecentCourse>('/academy/courses/recent/'),
    staleTime: 60_000,
  })
  if (courses.length === 0) return null

  return (
    <div className="mt-16">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="section-label">Just launched</p>
          <h3 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            New courses — enroll before the timer runs out
          </h3>
        </div>
        <Link to="/academy?view=courses" className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
          All courses <ArrowRight size={14} />
        </Link>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map((c) => (
          <article key={c.id} className="glass-hover rounded-2xl overflow-hidden flex flex-col">
            <div className="h-1.5" style={{ background: c.color }} />
            <div className="p-5 flex flex-col flex-1">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                  <Sparkles size={10} /> New
                </span>
                <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{launchedAgo(c.launched_at)}</span>
              </div>
              <h4 className="font-bold leading-snug mb-1 text-neutral-900 dark:text-neutral-100">{c.title}</h4>
              <p className="text-xs mb-5" style={{ color: 'var(--text-secondary)' }}>
                {c.level} · {c.hours}h · {c.lessons_count} lessons
              </p>
              <div className="mt-auto">
                <EnrollCountdown closesAt={c.enrollment_closes_at} color={c.color} />
                <Link to="/academy?view=courses" className="btn-primary w-full justify-center mt-4 !py-2.5 !text-sm">
                  Enroll now <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
