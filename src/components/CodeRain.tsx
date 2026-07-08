import { useRef, useEffect, memo } from 'react'
import { useStoreSelector } from '../lib/store'
import { EVENT_TERMINAL_INPUT } from '../lib/constants'

const glyphs = '0123456789ABCDEF<>/{}[]|&^%#$@!?+-=*~'
const COLORS = ['rgba(34,211,238,0.5)', 'rgba(249,115,22,0.4)', 'rgba(74,222,128,0.3)']

interface Drop {
  x: number
  y: number
  baseSpeed: number
  length: number
  chars: string[]
  color: string
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  phase: number
  alpha: number
  size: number
  speed: number
}

const CodeRain = memo(function CodeRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const speedRef = useRef(1)
  const matrixRef = useRef(false)
  const idleRef = useRef(false)
  const dropsRef = useRef<Drop[]>([])
  const denseRef = useRef(false)
  const typeBoostRef = useRef(false)
  const particlesRef = useRef<Particle[]>([])
  const boostTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const codeRainSpeed = useStoreSelector(s => s.codeRainSpeed)
  const matrixMode = useStoreSelector(s => s.matrixMode)
  const idleMode = useStoreSelector(s => s.idleMode)

  useEffect(() => { speedRef.current = codeRainSpeed }, [codeRainSpeed])

  useEffect(() => {
    const handler = () => {
      typeBoostRef.current = true
      if (boostTimerRef.current) clearTimeout(boostTimerRef.current)
      boostTimerRef.current = setTimeout(() => { typeBoostRef.current = false }, 800)
    }
    window.addEventListener(EVENT_TERMINAL_INPUT, handler)
    return () => {
      window.removeEventListener(EVENT_TERMINAL_INPUT, handler)
      if (boostTimerRef.current) clearTimeout(boostTimerRef.current)
    }
  }, [])
  useEffect(() => { matrixRef.current = matrixMode }, [matrixMode])
  useEffect(() => { idleRef.current = idleMode }, [idleMode])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const isLowEnd = navigator.hardwareConcurrency < 4
    const spacing = isLowEnd ? 24 : 18
    const maxParticles = isLowEnd ? 6 : 15

    const initDrops = (dense: boolean) => {
      const cols = Math.floor(canvas.width / spacing)
      const arr: Drop[] = []
      for (let i = 0; i < cols; i++) {
        if (!dense && Math.random() > 0.4) continue
        const len = Math.floor(Math.random() * 14) + 4
        const chars: string[] = []
        for (let j = 0; j < len; j++) chars.push(glyphs[Math.floor(Math.random() * glyphs.length)])
        arr.push({
          x: i * spacing,
          y: Math.random() * canvas.height * -1,
          baseSpeed: Math.random() * 1.2 + 0.4,
          length: len,
          chars,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        })
      }
      return arr
    }

    let resizeTimer: ReturnType<typeof setTimeout> | null = null
    const resize = () => {
      if (resizeTimer) return
      resizeTimer = setTimeout(() => {
        resizeTimer = null
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight
        dropsRef.current = initDrops(denseRef.current)
      }, 150)
    }
    resize()
    window.addEventListener('resize', resize)

    dropsRef.current = initDrops(false)

    const initParticles = () => {
      const arr: Particle[] = []
      for (let i = 0; i < maxParticles; i++) {
        arr.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3 - 0.15,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.08 + Math.random() * 0.15,
          size: 1 + Math.random() * 1.5,
          speed: 0.3 + Math.random() * 0.5,
        })
      }
      return arr
    }
    particlesRef.current = initParticles()

    let frame: number
    let skip = false
    const draw = () => {
      if (document.hidden) { frame = requestAnimationFrame(draw); return }
      skip = !skip
      if (skip) { frame = requestAnimationFrame(draw); return }

      const isMatrix = matrixRef.current

      if (isMatrix !== denseRef.current) {
        denseRef.current = isMatrix
        dropsRef.current = initDrops(isMatrix)
      }

      const boosted = typeBoostRef.current
      canvas.style.opacity = isMatrix ? '0.85' : boosted ? '0.35' : '0.12'
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const speed = speedRef.current * (boosted ? 2.5 : 1)

      for (const drop of dropsRef.current) {
        drop.y += drop.baseSpeed * speed

        if (Math.random() > 0.97) {
          for (let i = 0; i < drop.length; i++)
            drop.chars[i] = glyphs[Math.floor(Math.random() * glyphs.length)]
        }

        for (let i = 0; i < drop.length; i++) {
          const y = drop.y - i * 18
          if (y < 0 || y > canvas.height) continue
          const alpha = 1 - i / drop.length

          if (isMatrix) {
            ctx.fillStyle = i === 0
              ? 'rgba(0,255,65,0.95)'
              : `rgba(0,255,65,${alpha * 0.55})`
            ctx.shadowColor = 'rgba(0,255,65,0.4)'
            ctx.shadowBlur = i === 0 ? 12 * speed : 0
          } else {
            if (i === 0) {
              ctx.fillStyle = drop.color.replace('0.5','0.9').replace('0.4','0.9').replace('0.3','0.9')
              ctx.shadowColor = drop.color
              ctx.shadowBlur = 6 * speed
            } else {
              ctx.fillStyle = `rgba(255,255,255,${alpha * 0.15})`
              ctx.shadowBlur = 0
            }
          }

          ctx.fillText(drop.chars[i], drop.x, y)
        }

        if (drop.y > canvas.height + drop.length * 18) {
          drop.y = -drop.length * 18
          drop.baseSpeed = Math.random() * 1.2 + 0.4
          drop.color = COLORS[Math.floor(Math.random() * COLORS.length)]
        }
      }

      ctx.shadowBlur = 0

      // Ambient floating particles (sinusoidal drift)
      const now = Date.now()
      const isIdle = idleRef.current
      for (const p of particlesRef.current) {
        p.x += p.vx + Math.sin(now * 0.0003 + p.phase) * 0.15
        p.y += p.vy
        if (p.x < -10) p.x = canvas.width + 10
        if (p.x > canvas.width + 10) p.x = -10
        if (p.y < -10) p.y = canvas.height + 10
        if (p.y > canvas.height + 10) p.y = -10
        const a = isIdle ? Math.min(1, p.alpha * 2.5) : p.alpha
        const s = isIdle ? p.size * 1.8 : p.size
        ctx.fillStyle = `rgba(34,211,238,${a})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, s, 0, Math.PI * 2)
        ctx.fill()
      }
      // Extra idle-only floating orbs
      if (isIdle) {
        for (let i = 0; i < 12; i++) {
          const px = (Math.sin(now * 0.0005 + i * 1.7) * 0.5 + 0.5) * canvas.width
          const py = (Math.cos(now * 0.0004 + i * 2.3) * 0.5 + 0.5) * canvas.height
          const r = 4 + Math.sin(now * 0.001 + i * 0.7) * 2
          ctx.fillStyle = `rgba(34,211,238,${0.04 + Math.sin(now * 0.002 + i) * 0.02})`
          ctx.beginPath()
          ctx.arc(px, py, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      frame = requestAnimationFrame(draw)
    }

    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      if (resizeTimer) clearTimeout(resizeTimer)
    }
  }, [])

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[2] will-change-transform" />
})

export default CodeRain
