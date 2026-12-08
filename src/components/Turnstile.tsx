import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: Record<string, unknown>) => string
      remove: (id: string) => void
    }
  }
}

type Props = { onToken: (token: string) => void }
const SITE_KEY = '0x4AAAAAAF0CXjc8jL8djc4l'

export default function Turnstile({ onToken }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const callbackRef = useRef(onToken)
  callbackRef.current = onToken

  useEffect(() => {
    let disposed = false
    let widgetId: string | null = null
    const mount = mountRef.current
    if (!mount) return
    const render = () => {
      if (disposed || !window.turnstile) return
      mount.replaceChildren()
      widgetId = window.turnstile.render(mount, {
        sitekey: SITE_KEY, theme: 'auto', appearance: 'always', execution: 'render',
        retry: 'auto', 'refresh-expired': 'auto',
        callback: (token: string) => callbackRef.current(token || ''),
        'expired-callback': () => callbackRef.current(''),
        'timeout-callback': () => callbackRef.current(''),
        'error-callback': () => callbackRef.current(''),
      })
    }
    const existing = document.querySelector<HTMLScriptElement>('script[data-mj-turnstile]')
    if (window.turnstile) render()
    else if (existing) existing.addEventListener('load', render, { once: true })
    else {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.defer = true
      script.dataset.mjTurnstile = 'true'
      script.addEventListener('load', render, { once: true })
      document.head.appendChild(script)
    }
    return () => {
      disposed = true
      if (widgetId && window.turnstile) {
        try { window.turnstile.remove(widgetId) } catch { /* already removed */ }
      }
    }
  }, [])
  return <div className="turnstile-slot" ref={mountRef} aria-label="Security verification" />
}
