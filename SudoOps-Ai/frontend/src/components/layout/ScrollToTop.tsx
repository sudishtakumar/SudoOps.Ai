import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/* ═════════════════════════════════════════════
   SCROLL TO TOP — client-side navigation keeps the
   old scroll position, so a footer link would change
   the page while you're still looking at the footer.
   On every link click: jump to #hash if given, else
   to the top. Back/forward (POP) keeps the browser's
   own scroll restoration.
   ═════════════════════════════════════════════ */

export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation()
  const navType = useNavigationType()

  useEffect(() => {
    if (navType === 'POP') return
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash, key, navType])

  return null
}
