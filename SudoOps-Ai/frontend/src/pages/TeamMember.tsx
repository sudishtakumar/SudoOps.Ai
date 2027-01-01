import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { ArrowLeft, Building2, CheckCircle2, Loader2, Mail, MessageCircle, MessageSquare, Phone, Send, Target } from 'lucide-react'
import { api, apiError, getList } from '@/lib/api'
import { findMember } from '@/lib/team'
import { useAuth } from '@/hooks/useAuth'

/* ═════════════════════════════════════════════
   TEAM MEMBER — /team/:slug profile page, opened
   from a card in the About page's "The team".
   ═════════════════════════════════════════════ */

export default function TeamMember() {
  const { slug } = useParams()
  const m = findMember(slug)

  return (
    <div className="pt-[62px] min-h-screen" style={{ background: 'var(--bg)' }}>
      <div className="max-w-3xl mx-auto px-6 py-14">
        <Link to="/about#team" className="inline-flex items-center gap-1.5 text-sm font-medium mb-8 hover:underline"
          style={{ color: 'var(--text-secondary)' }}>
          <ArrowLeft size={14}/> Back to the team
        </Link>

        {!m ? (
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Team member not found</h1>
        ) : (
          <div className="rounded-2xl p-5 sm:p-8" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            {/* Header */}
            <div className="flex items-center gap-4 sm:gap-5 mb-6 sm:mb-8">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex-shrink-0 bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-2xl sm:text-3xl font-bold text-white shadow-lg shadow-violet-500/20">
                {m.avatar}
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold break-words" style={{ color: 'var(--text-primary)' }}>{m.name}</h1>
                <p className="text-sm font-medium text-violet-500 mt-0.5">{m.role}</p>
                <p className="text-sm mt-1 flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                  <Building2 size={13}/> {m.org}
                </p>
              </div>
            </div>

            {/* Responsible for */}
            <section className="py-5" style={{ borderTop: '1px solid var(--border)' }}>
              <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--text-muted)' }}>
                <Target size={13} style={{ color: '#6366f1' }}/> Responsible for
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>{m.responsible}</p>
            </section>

            {/* Contact */}
            <section className="pt-5" style={{ borderTop: '1px solid var(--border)' }}>
              <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
                <Mail size={13} style={{ color: '#6366f1' }}/> Contact
              </h2>
              <div className="flex flex-wrap gap-3">
                {m.email && (
                  <a href={`mailto:${m.email}`} className="btn-ghost !py-2 !px-4 !text-sm max-w-full">
                    <Mail size={14} className="flex-shrink-0"/> <span className="min-w-0 break-all">{m.email}</span>
                  </a>
                )}
                {m.phone && (
                  <a href={`tel:${m.phone.replace(/\s/g, '')}`} className="btn-ghost !py-2 !px-4 !text-sm">
                    <Phone size={14}/> {m.phone}
                  </a>
                )}
                {!m.email && !m.phone && (
                  <Link to="/contact#contact-form" className="btn-primary !py-2 !px-4 !text-sm">
                    <MessageSquare size={14}/> Message {m.name}
                  </Link>
                )}
              </div>
            </section>
          </div>
        )}

        {m && <Comments slug={m.slug} memberName={m.name} />}
      </div>
    </div>
  )
}

// ═════ Public comments (new ones wait for approval in Django admin) ═════

type Comment = { id: string; name: string; body: string; created_at: string }

const MAX_BODY = 1000
const field = 'w-full px-4 py-2.5 rounded-xl text-base sm:text-sm outline-none'
const fieldStyle = { background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }

const ago = (iso: string) => {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  return hrs < 24 ? `${hrs} hr ago` : `${Math.floor(hrs / 24)}d ago`
}

function Comments({ slug, memberName }: { slug: string; memberName: string }) {
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [body, setBody] = useState('')
  const [website, setWebsite] = useState('')   // honeypot — real visitors never see it
  const [sent, setSent] = useState(false)

  // Signed-in visitors don't have to retype who they are
  useEffect(() => {
    if (user) { setName((n) => n || user.name); setEmail((e) => e || user.email) }
  }, [user])

  const { data: comments = [], isLoading, error } = useQuery({
    queryKey: ['comments', slug],
    queryFn: () => getList<Comment>('/comments/', { member: slug }),
  })

  const post = useMutation({
    mutationFn: () => api.post('/comments/', { member: slug, name, email, body, website }),
    onSuccess: () => { setBody(''); setSent(true) },
  })

  return (
    <section className="rounded-2xl p-5 sm:p-8 mt-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <h2 className="flex items-center gap-2 font-bold mb-5" style={{ color: 'var(--text-primary)' }}>
        <MessageCircle size={16} style={{ color: '#6366f1' }}/> Comments {comments.length > 0 && `(${comments.length})`}
      </h2>

      {/* Approved comments */}
      {isLoading && (
        <p className="flex items-center gap-2 text-sm py-2" style={{ color: 'var(--text-muted)' }}>
          <Loader2 size={14} className="animate-spin"/> Loading comments…
        </p>
      )}
      {error && <p className="text-sm py-2" style={{ color: '#ef4444' }}>{apiError(error)}</p>}
      {!isLoading && !error && comments.length === 0 && (
        <p className="text-sm py-2" style={{ color: 'var(--text-muted)' }}>No comments yet — be the first to say something to {memberName}.</p>
      )}
      <ul className="space-y-4 mb-8">
        {comments.map((c) => (
          <li key={c.id} className="flex gap-3">
            <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold"
              style={{ background: 'rgba(99,102,241,.12)', color: '#6366f1' }}>
              {c.name.trim()[0]?.toUpperCase() || '?'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm">
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{c.name}</span>
                <span className="text-xs ml-2" style={{ color: 'var(--text-muted)' }}>{ago(c.created_at)}</span>
              </p>
              <p className="text-sm mt-1 whitespace-pre-wrap break-words" style={{ color: 'var(--text-secondary)' }}>{c.body}</p>
            </div>
          </li>
        ))}
      </ul>

      {/* Write a comment */}
      {sent ? (
        <div className="p-4 rounded-xl text-sm flex items-start gap-2"
          style={{ background: 'rgba(16,185,129,.08)', border: '1px solid rgba(16,185,129,.25)', color: '#10b981' }}>
          <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5"/>
          <span>
            Thanks! Your comment will appear here once it's approved.{' '}
            <button onClick={() => setSent(false)} className="underline font-semibold">Write another</button>
          </span>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); post.mutate() }} className="relative">
          <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>Leave a comment</p>
          <div className="grid sm:grid-cols-2 gap-3 mb-3">
            <input required value={name} onChange={(e) => setName(e.target.value)} maxLength={80}
              placeholder="Your name" autoComplete="name" className={field} style={fieldStyle}/>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email (not shown)" autoComplete="email" className={field} style={fieldStyle}/>
          </div>
          <textarea required value={body} onChange={(e) => setBody(e.target.value.slice(0, MAX_BODY))} rows={4}
            placeholder={`Write something to ${memberName}…`} className={`${field} resize-y`} style={fieldStyle}/>
          {/* Honeypot: off-screen and skipped by keyboard + autofill, so only bots fill it */}
          <input value={website} onChange={(e) => setWebsite(e.target.value)} name="website" tabIndex={-1}
            autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0"/>
          {post.error && <p className="text-xs mt-2" style={{ color: '#ef4444' }}>{apiError(post.error)}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {body.length}/{MAX_BODY} · Your email stays private. Comments appear after review.
            </p>
            <button type="submit" disabled={post.isPending} className="btn-primary !py-2.5 !px-4 !text-sm flex-shrink-0 ml-auto disabled:opacity-50">
              {post.isPending ? <Loader2 size={14} className="animate-spin"/> : <Send size={14}/>} Post
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
