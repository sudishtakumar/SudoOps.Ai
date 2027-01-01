import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export function Input({
  label, error, ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="block mb-4">
      <span className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <input {...props}
        className="w-full px-4 py-2.5 rounded-xl text-base sm:text-sm outline-none transition-all"
        style={{
          background: 'var(--surface)',
          border: `1px solid ${error ? '#ef4444' : 'var(--border)'}`,
          color: 'var(--text-primary)',
        }}
        onFocus={(e) => (e.target.style.borderColor = error ? '#ef4444' : 'rgba(99,102,241,0.5)')}
        onBlur={(e) => (e.target.style.borderColor = error ? '#ef4444' : 'var(--border)')}/>
      {error && <span className="text-xs mt-1 block" style={{ color: '#ef4444' }}>{error}</span>}
    </label>
  )
}

// Keep only the 10 national digits — a pasted "+91 98765 43210" or "098765 43210" works too.
// Returns null for a keystroke that would go past 10 digits, so the field just ignores it.
function tenDigits(raw: string): string | null {
  let d = raw.replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return d.length <= 10 ? d : null
}

/** Indian mobile number: a fixed +91 prefix and exactly 10 digits (starting 6–9).
 *  `value` / `onChange` carry only the 10 digits — send `+91${value}` to the API. */
export function PhoneInput({
  label, value, onChange, required,
}: {
  label: string; value: string; onChange: (digits: string) => void; required?: boolean
}) {
  const [focused, setFocused] = useState(false)
  return (
    <label className="block mb-4">
      <span className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <div className="flex rounded-xl overflow-hidden transition-all"
        style={{ background: 'var(--surface)', border: `1px solid ${focused ? 'rgba(99,102,241,0.5)' : 'var(--border)'}` }}>
        <span className="flex items-center px-3 text-base sm:text-sm font-semibold select-none"
          style={{ color: 'var(--text-primary)', background: 'var(--surface-2)', borderRight: '1px solid var(--border)' }}>
          +91
        </span>
        <input type="tel" inputMode="numeric" autoComplete="tel-national" value={value}
          onChange={(e) => { const d = tenDigits(e.target.value); if (d !== null) onChange(d) }}
          required={required} placeholder="XXXXXXXXXX"
          pattern="[6-9][0-9]{9}" title="10-digit mobile number starting with 6, 7, 8 or 9"
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          className="flex-1 min-w-0 px-3 py-2.5 text-base sm:text-sm outline-none bg-transparent tracking-wide"
          style={{ color: 'var(--text-primary)' }}/>
      </div>
    </label>
  )
}

export function PasswordInput({
  label, value, onChange, error, autoComplete,
}: {
  label: string; value: string; onChange: (v: string) => void; error?: string; autoComplete?: string
}) {
  const [show, setShow] = useState(false)
  return (
    <label className="block mb-4">
      <span className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          className="w-full pl-4 pr-10 py-2.5 rounded-xl text-base sm:text-sm outline-none transition-all"
          style={{
            background: 'var(--surface)',
            border: `1px solid ${error ? '#ef4444' : 'var(--border)'}`,
            color: 'var(--text-primary)',
          }}
          onFocus={(e) => (e.target.style.borderColor = error ? '#ef4444' : 'rgba(99,102,241,0.5)')}
          onBlur={(e) => (e.target.style.borderColor = error ? '#ef4444' : 'var(--border)')}/>
        <button type="button"
          onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-1 top-1/2 -translate-y-1/2 p-2 rounded-lg"
          style={{ color: 'var(--text-muted)' }}>
          {show ? <EyeOff size={15}/> : <Eye size={15}/>}
        </button>
      </div>
      {error && <span className="text-xs mt-1 block" style={{ color: '#ef4444' }}>{error}</span>}
    </label>
  )
}

export function Alert({ kind, children }: { kind: 'error' | 'success' | 'info'; children: React.ReactNode }) {
  const styles: Record<string, { bg: string; color: string; border: string }> = {
    error:   { bg: 'rgba(239,68,68,0.08)',  color: '#ef4444', border: 'rgba(239,68,68,0.25)' },
    success: { bg: 'rgba(16,185,129,0.08)', color: '#10b981', border: 'rgba(16,185,129,0.25)' },
    info:    { bg: 'rgba(99,102,241,0.08)', color: '#6366f1', border: 'rgba(99,102,241,0.25)' },
  }
  const s = styles[kind]
  return (
    <div className="p-3 rounded-xl text-xs mb-4"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      {children}
    </div>
  )
}

export function SubmitButton({ loading, children }: { loading?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full py-3 rounded-xl font-semibold text-sm text-white transition-all disabled:opacity-60 disabled:cursor-not-allowed"
      style={{
        background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
        boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
      }}>
      {loading ? 'Please wait…' : children}
    </button>
  )
}

export function Divider({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 my-6">
      <span className="flex-1 h-px" style={{ background: 'var(--border)' }}/>
      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{children}</span>
      <span className="flex-1 h-px" style={{ background: 'var(--border)' }}/>
    </div>
  )
}
