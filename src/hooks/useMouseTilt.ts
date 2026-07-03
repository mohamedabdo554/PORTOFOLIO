import { useRef, useCallback, useEffect } from 'react'

export function useMouseTilt(intensity = 6) {
  const ref = useRef<HTMLDivElement>(null)
  const smoothRef = useRef({ x: 0, y: 0 })
  const targetRef = useRef({ x: 0, y: 0 })
  const rafRef = useRef(0)

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    targetRef.current = {
      x: (e.clientX - centerX) / rect.width,
      y: (e.clientY - centerY) / rect.height,
    }
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(tick)
    }
  }, [])

  const handleMouseLeave = useCallback(() => {
    targetRef.current = { x: 0, y: 0 }
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(tick)
    }
  }, [])

  const lastAngleRef = useRef(0)

  function tick() {
    // Skip when tab is hidden — saves CPU/battery
    if (document.hidden) {
      rafRef.current = requestAnimationFrame(tick)
      return
    }

    const { x: tx, y: ty } = targetRef.current
    const s = smoothRef.current
    s.x += (tx - s.x) * 0.18
    s.y += (ty - s.y) * 0.18

    const el = ref.current
    if (el) {
      const rotX = -s.y * intensity
      const rotY = s.x * intensity
      const active = Math.abs(s.x) + Math.abs(s.y) > 0.01

      el.style.setProperty('--tilt-x', `${s.x}`)
      el.style.setProperty('--tilt-y', `${s.y}`)
      el.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(${active ? 15 : 0}px)`

      // Only recalc borderImage when angle shifts > 3deg (avoids atan2 per frame)
      const deg = Math.atan2(s.y, s.x) * (180 / Math.PI) + 90
      if (Math.abs(deg - lastAngleRef.current) > 3) {
        lastAngleRef.current = deg
        el.style.borderImage = `linear-gradient(${deg}deg, rgba(34,211,238,0.20), rgba(249,115,22,0.08), transparent) 1`
      }
    }

    if (Math.abs(s.x) > 0.0005 || Math.abs(s.y) > 0.0005 || Math.abs(tx) > 0.0005 || Math.abs(ty) > 0.0005) {
      rafRef.current = requestAnimationFrame(tick)
    } else {
      // Snap to final
      if (el) {
        el.style.setProperty('--tilt-x', '0')
        el.style.setProperty('--tilt-y', '0')
        el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)'
        el.style.borderImage = 'linear-gradient(90deg, rgba(34,211,238,0.20), rgba(249,115,22,0.08), transparent) 1'
      }
      rafRef.current = 0
    }
  }

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.willChange = 'transform'
    el.addEventListener('mousemove', handleMouseMove)
    el.addEventListener('mouseleave', handleMouseLeave)
    return () => {
      cancelAnimationFrame(rafRef.current)
      el.removeEventListener('mousemove', handleMouseMove)
      el.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [handleMouseMove, handleMouseLeave])

  return ref
}
