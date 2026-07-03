import { useEffect, useRef, memo } from 'react'

const isTouch = typeof window !== 'undefined' && matchMedia('(hover: none) and (pointer: coarse)').matches

const Cursor = memo(function Cursor() {
  const pos = useRef({ x: -100, y: -100 })
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isTouch) return
    document.body.style.cursor = 'none'

    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY }
    }
    document.addEventListener('mousemove', onMove, { passive: true })

    let raf: number
    const tick = () => {
      if (!document.hidden) {
        const { x, y } = pos.current
        const xy = `${x}px, ${y}px, 0`
        if (dotRef.current) dotRef.current.style.transform = `translate3d(${xy})`
        if (ringRef.current) ringRef.current.style.transform = `translate3d(${xy})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      document.removeEventListener('mousemove', onMove)
      document.body.style.cursor = ''
      cancelAnimationFrame(raf)
    }
  }, [])

  if (isTouch) return null

  return (
    <div className="fixed top-0 left-0 w-0 h-0 pointer-events-none z-[9999]" aria-hidden="true">
      <div ref={dotRef} className="absolute top-0 left-0 -ml-[3px] -mt-[3px] w-[6px] h-[6px] rounded-full bg-cyan-400" style={{ boxShadow: '0 0 6px rgba(34,211,238,0.9), 0 0 14px rgba(34,211,238,0.4)', transform: 'translate3d(0, 0, 0)' }} />
      <div ref={ringRef} className="absolute top-0 left-0 -ml-[11px] -mt-[11px] w-[22px] h-[22px] rounded-full border border-cyan-400/35" style={{ transform: 'translate3d(0, 0, 0)' }} />
    </div>
  )
})

export default Cursor
