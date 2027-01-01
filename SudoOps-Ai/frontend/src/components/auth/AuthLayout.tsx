import { Link } from 'react-router-dom'
import { Zap } from 'lucide-react'

export default function AuthLayout({
  title, subtitle, children, footer,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      {/* Left form panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <Link to="/" className="inline-flex items-center gap-2.5 mb-10">
            <div className="w-9 h-9 rounded-[10px] flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#6366f1,#06b6d4)', boxShadow: '0 4px 14px rgba(99,102,241,0.4)' }}>
              <Zap size={16} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="font-bold text-base tracking-tight gradient-text">SudoOps AI</span>
          </Link>

          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{title}</h1>
          {subtitle && <p className="text-sm mb-8 break-words" style={{ color: 'var(--text-secondary)' }}>{subtitle}</p>}

          {children}

          {footer && <div className="mt-8">{footer}</div>}
        </div>
      </div>

      {/* Right brand panel (hidden on small screens) */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}>
        <div className="absolute inset-0 opacity-30"
          style={{ backgroundImage: 'radial-gradient(circle at 30% 20%,rgba(255,255,255,.3),transparent 50%), radial-gradient(circle at 70% 80%,rgba(255,255,255,.2),transparent 50%)' }}/>
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)', backgroundSize: '48px 48px' }}/>
        <div className="relative text-center px-12 max-w-md text-white">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center bg-white/20 backdrop-blur">
            <Zap size={28} strokeWidth={2}/>
          </div>
          <h2 className="text-3xl font-extrabold mb-4 leading-tight">
            One platform,<br/>trusted delivery.
          </h2>
          <p className="text-white/80 leading-relaxed">
            Join 50+ engineering teams already shipping 10x faster with SudoOps AI's autonomous agents.
          </p>
          <div className="grid grid-cols-3 gap-4 mt-10 pt-8 border-t border-white/20">
            {[
              { v: '10x', l: 'Faster' },
              { v: '99.9%', l: 'Uptime' },
              { v: '500+', l: 'Teams' },
            ].map((s) => (
              <div key={s.l}>
                <p className="text-2xl font-extrabold">{s.v}</p>
                <p className="text-[11px] uppercase tracking-wider opacity-80">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
