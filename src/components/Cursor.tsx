import { useEffect, useRef } from 'react'

const isTouch = typeof window !== 'undefined' && matchMedia('(hover: none) and (pointer: coarse)').matches

export default function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null)
  const pos = useRef({ x: 0, y: 0 })
  const mag = useRef<{ cx: number; cy: number; dist: number } | null>(null)
  const mounted = useRef(false)
  const trailRef = useRef<{ x: number; y: number; alpha: number }[]>([])

  useEffect(() => {
    if (isTouch) return
    mounted.current = true
    document.body.style.cursor = 'none'

    // Only track position on mousemove (lightweight)
    const onMove = (e: MouseEvent) => {
      if (!mounted.current) return
      pos.current = { x: e.clientX, y: e.clientY }
    }

    document.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      mounted.current = false
      document.removeEventListener('mousemove', onMove)
      document.body.style.cursor = ''
    }
  }, [])

  useEffect(() => {
    if (isTouch) return
    const el = rootRef.current
    if (!el) return
    const dot = el.querySelector<HTMLDivElement>('[data-part="dot"]')!
    const ring = el.querySelector<HTMLDivElement>('[data-part="ring"]')!
    const trailDots = el.querySelectorAll<HTMLDivElement>('[data-part="trail"]')

    let raf: number
    let frameCount = 0
    const tick = () => {
      const { x, y } = pos.current

      // Throttled magnet scan: every 10 frames (~167ms at 60fps)
      frameCount++
      if (frameCount % 10 === 0) {
        const targets = document.querySelectorAll<HTMLElement>(
          'button, a, [role="button"], .cursor-magnet'
        )
        let closest: { cx: number; cy: number; dist: number } | null = null
        for (const el of targets) {
          const rect = el.getBoundingClientRect()
          const cx = rect.left + rect.width / 2
          const cy = rect.top + rect.height / 2
          const dist = Math.hypot(x - cx, y - cy)
          if (dist < 48 && (!closest || dist < closest.dist)) {
            closest = { cx, cy, dist }
          }
        }
        mag.current = closest
      }
      const nx = Math.round(((x / window.innerWidth) * 2 - 1) * 100) / 100
      const ny = Math.round(((y / window.innerHeight) * 2 - 1) * 100) / 100
      document.documentElement.style.setProperty('--cursor-nx', String(nx))
      document.documentElement.style.setProperty('--cursor-ny', String(ny))
      let dx = x
      let dy = y
      let attracted = false

      if (mag.current) {
        const t = mag.current
        const pull = Math.max(0, 1 - t.dist / 48) * 0.35
        dx += (t.cx - dx) * pull
        dy += (t.cy - dy) * pull
        attracted = true
      }

      dot.style.transform = `translate3d(${dx}px, ${dy}px, 0)`
      ring.style.transform = `translate3d(${dx}px, ${dy}px, 0)`

      if (attracted) {
        ring.style.width = '32px'
        ring.style.height = '32px'
        ring.style.borderColor = 'rgba(34,211,238,0.7)'
        ring.style.boxShadow = '0 0 12px rgba(34,211,238,0.3)'
        ring.style.transition = 'width 0.15s ease, height 0.15s ease, border-color 0.15s, box-shadow 0.15s'
      } else {
        ring.style.width = '22px'
        ring.style.height = '22px'
        ring.style.borderColor = 'rgba(34,211,238,0.35)'
        ring.style.boxShadow = 'none'
        ring.style.transition = 'width 0.3s ease, height 0.3s ease, border-color 0.3s, box-shadow 0.3s'
      }

      // Mouse trail — 8 fading dots
      const trail = trailRef.current
      trail.unshift({ x: dx, y: dy, alpha: 0.45 })
      if (trail.length > 8) trail.pop()
      for (let i = 0; i < trailDots.length; i++) {
        const t = trail[i + 1]
        if (t) {
          const td = trailDots[i] as HTMLDivElement
          td.style.transform = `translate3d(${t.x}px, ${t.y}px, 0)`
          td.style.opacity = String(t.alpha * (1 - (i + 1) / trailDots.length))
        }
      }

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  if (isTouch) return null

  return (
    <div
      ref={rootRef}
      className="cursor-reticle fixed top-0 left-0 w-0 h-0 pointer-events-none z-[9999]"
      aria-hidden="true"
    >
      <div
        data-part="dot"
        className="absolute top-0 left-0 -ml-[3px] -mt-[3px] w-[6px] h-[6px] rounded-full bg-cyan-400"
        style={{
          boxShadow: '0 0 6px rgba(34,211,238,0.9), 0 0 14px rgba(34,211,238,0.4)',
          transform: 'translate3d(0, 0, 0)',
        }}
      />
      <div
        data-part="ring"
        className="absolute top-0 left-0 -ml-[11px] -mt-[11px] w-[22px] h-[22px] rounded-full border"
        style={{
          borderColor: 'rgba(34,211,238,0.35)',
          transform: 'translate3d(0, 0, 0)',
          transition: 'width 0.3s ease, height 0.3s ease, border-color 0.3s, box-shadow 0.3s',
        }}
      />
      {/* Mouse trail — 7 fading dots */}
      {[...Array(7)].map((_, i) => (
        <div key={i} data-part="trail"
          className="absolute top-0 left-0 -ml-[2px] -mt-[2px] w-[4px] h-[4px] rounded-full bg-cyan-400/40"
          style={{ transform: 'translate3d(0, 0, 0)' }}
        />
      ))}
    </div>
  )
}
