import { useEffect, useRef, useState } from 'react'

/**
 * Typewriter — types each phrase FULLY (character by character),
 * holds it on screen for `holdMs`, then swaps to the next phrase.
 * No delete animation — the word stays fully visible while on screen.
 *
 * Layout stability: every phrase is also rendered invisibly in the same
 * grid cell, so the box always takes the size of the biggest phrase at the
 * current screen width. Long phrases wrap onto more lines instead of running
 * off the edge, and nothing below jumps as words swap.
 */
export default function Typewriter({
  words,
  typeSpeed = 180,   // slower "slow-motion" typing (ms per char)
  holdMs = 3000,     // hold the fully-typed word longer
  className = '',
}: {
  words: string[]
  typeSpeed?: number
  holdMs?: number
  className?: string
}) {
  const [wordIndex, setWordIndex] = useState(0)
  const [text, setText] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current)
    const current = words[wordIndex]

    if (text === current) {
      timer.current = setTimeout(() => {
        setText('')
        setWordIndex((i) => (i + 1) % words.length)
      }, holdMs)
      return
    }

    timer.current = setTimeout(
      () => setText(current.slice(0, text.length + 1)),
      typeSpeed,
    )

    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [text, wordIndex, words, typeSpeed, holdMs])

  const cursor = (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        width: '0.08em',
        height: '0.85em',
        background: 'currentColor',
        marginLeft: '0.05em',
        verticalAlign: 'text-bottom',
        borderRadius: 2,
        animation: 'tw-blink 1s steps(2) infinite',
      }}
    />
  )
  // Keep the cursor glued to the last word, so a wrapping phrase never leaves it alone on a new line
  const withCursor = (s: string) => {
    const cut = s.lastIndexOf(' ') + 1
    return <>{s.slice(0, cut)}<span style={{ whiteSpace: 'nowrap' }}>{s.slice(cut)}{cursor}</span></>
  }

  return (
    <span
      className={`typewriter ${className}`}
      aria-live="polite"
      style={{ display: 'inline-grid', maxWidth: '100%', verticalAlign: 'baseline' }}
    >
      {/* Invisible copies of every phrase (cursor included) reserve the space */}
      {words.map((w) => (
        <span key={w} aria-hidden="true" style={{ gridArea: '1 / 1', visibility: 'hidden' }}>
          {withCursor(w)}
        </span>
      ))}
      <span style={{ gridArea: '1 / 1' }}>
        {withCursor(text)}
      </span>
      <style>{`@keyframes tw-blink { 50% { opacity: 0 } }`}</style>
    </span>
  )
}
