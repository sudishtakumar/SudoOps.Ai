import { useState, useEffect } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { Menu, X, Zap } from 'lucide-react'
import clsx from 'clsx'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { useTheme } from '@/hooks/useTheme'
import { useAuth } from '@/hooks/useAuth'

const navGroups = [
  { label: 'Platform', to: '/platform' },
  { label: 'Solutions', to: '/solutions' },
  { label: 'Services', to: '/services' },
  { label: 'Academy', to: '/academy' },
  { label: 'Research', to: '/research' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Docs', to: '/docs' },
  { label: 'Contact', to: '/contact' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const { theme } = useTheme()
  const { user, logout } = useAuth()

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 16)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => setMobileOpen(false), [location])

  const bg = theme === 'dark'
    ? (scrolled ? 'rgba(9,9,11,0.9)' : 'rgba(9,9,11,0.7)')
    : (scrolled ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.75)')

  return (
    <nav
      className={clsx('fixed top-0 inset-x-0 z-50 transition-all duration-300', scrolled ? 'shadow-sm' : '')}
      style={{
        background: bg,
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      {/* Gradient top accent */}
      <div className="h-[2px] w-full" style={{ background: 'linear-gradient(90deg,#6366f1,#06b6d4,#8b5cf6)' }} />

      <div className="max-w-7xl mx-auto px-5 h-[60px] flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-8 h-8 rounded-[10px] flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#6366f1,#06b6d4)', boxShadow: '0 4px 14px rgba(99,102,241,0.4)' }}>
            <Zap size={14} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="font-bold text-[15px] tracking-tight gradient-text">SudoOps AI</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-0.5 flex-1 justify-center">
          <NavLink to="/" end
            className={({ isActive }) => clsx('px-2 xl:px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors nav-link', isActive && 'nav-link-active')}
            style={({ isActive }: any) => ({
              color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
              background: isActive ? 'var(--surface-2)' : 'transparent',
            }) as any}>
            Home
          </NavLink>
          {navGroups.map((n) => (
            <NavLink key={n.label} to={n.to}
              className={({ isActive }) => clsx('px-2 xl:px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors', isActive && 'nav-link-active')}
              style={({ isActive }: any) => ({
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: isActive ? 'var(--surface-2)' : 'transparent',
              }) as any}>
              {n.label}
            </NavLink>
          ))}
        </div>

        {/* CTA + Theme */}
        <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
          <ThemeToggle />
          {user ? (
            <>
              <Link to="/account" className="flex items-center gap-2 px-2 py-1 rounded-lg transition-colors"
                style={{ color: 'var(--text-primary)' }}>
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold"
                  style={{ background: 'linear-gradient(135deg,#6366f1,#06b6d4)' }}>
                  {user.avatar}
                </div>
                <span className="text-[13px] font-medium">{user.name.split(' ')[0]}</span>
              </Link>
              <button onClick={logout} className="text-[13px] transition-colors" style={{ color: 'var(--text-secondary)' }}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/auth/login" className="text-[13px] transition-colors" style={{ color: 'var(--text-secondary)' }}>Login</Link>
              <Link to="/auth/signup" className="btn-primary !py-2 !px-4 !text-[13px]">Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="lg:hidden flex items-center gap-2">
          <ThemeToggle />
          <button className="w-10 h-10 -mr-2 rounded-lg flex items-center justify-center" style={{ color: 'var(--text-secondary)' }}
            onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden px-5 py-4 space-y-1 max-h-[calc(100dvh-62px)] overflow-y-auto overscroll-contain"
          style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)' }}>
          {[{ label: 'Home', to: '/' }, ...navGroups].map((item) => (
            <NavLink key={item.label} to={item.to} end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
              style={({ isActive }: any) => ({
                background: isActive ? 'var(--surface-2)' : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
              }) as any}>
              {item.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <Link to="/account" onClick={() => setMobileOpen(false)}
                className="block mt-3 px-3 py-2.5 rounded-xl text-sm font-medium"
                style={{ background: 'var(--surface-2)', color: 'var(--text-primary)' }}>
                {user.avatar} · {user.name}
              </Link>
              <button onClick={() => { logout(); setMobileOpen(false) }}
                className="w-full text-left mt-1 px-3 py-2.5 rounded-xl text-sm font-medium"
                style={{ color: '#ef4444' }}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/auth/login" onClick={() => setMobileOpen(false)}
                className="block mt-3 px-3 py-2.5 rounded-xl text-sm font-medium text-center"
                style={{ background: 'var(--surface-2)', color: 'var(--text-primary)' }}>Login</Link>
              <Link to="/auth/signup" onClick={() => setMobileOpen(false)} className="block mt-2 btn-primary text-center justify-center">Get Started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
