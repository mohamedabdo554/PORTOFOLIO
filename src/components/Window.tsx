import { memo, useState, useRef, useCallback, useEffect } from 'react'
import { Minus, X, Maximize2, Minimize2 } from 'lucide-react'
import { useMouseTilt } from '../hooks/useMouseTilt'

interface WindowProps {
  id: string
  title: string
  initialX?: number
  initialY?: number
  width?: number
  height?: number
  zIndex: number
  originOffsetX?: number
  originOffsetY?: number
  onFocus: (id: string) => void
  onClose: (id: string) => void
  onMinimize?: (id: string) => void
  onUpdatePos?: (x: number, y: number) => void
  onUpdateSize?: (w: number, h: number) => void
  children: React.ReactNode
}

const Window = memo(function Window({
  id, title, initialX = 100, initialY = 80,
  width = 520, height = 400, zIndex,
  originOffsetX, originOffsetY,
  onFocus, onClose, onMinimize, onUpdatePos, onUpdateSize,
  children,
}: WindowProps) {
  const [pos, setPos] = useState({ x: initialX, y: initialY })
  const [size, setSize] = useState({ w: width, h: height })
  const [dragging, setDragging] = useState(false)
  const [resizing, setResizing] = useState(false)
  const [maximized, setMaximized] = useState(false)
  const [entering, setEntering] = useState(true)
  const [closing, setClosing] = useState(false)
  const [shatterParticles, setShatterParticles] = useState<{id: number; px: number; py: number; size: number; delay: number}[]>([])
  const prevRef = useRef({ x: initialX, y: initialY, w: width, h: height })
  const dragRef = useRef({ startX: 0, startY: 0, origX: 0, origY: 0 })
  const resizeRef = useRef({ startX: 0, startY: 0, origW: 0, origH: 0 })
  const posRef = useRef(pos)
  const sizeRef = useRef(size)
  posRef.current = pos
  sizeRef.current = size
  const updatePosRef = useRef(onUpdatePos)
  const updateSizeRef = useRef(onUpdateSize)
  updatePosRef.current = onUpdatePos
  updateSizeRef.current = onUpdateSize
  const tiltRef = useMouseTilt(6)

  const ox = originOffsetX ?? 0
  const oy = originOffsetY ?? 0

  // Spring entrance: mark done after animation completes
  useEffect(() => {
    const t = setTimeout(() => setEntering(false), 520)
    return () => clearTimeout(t)
  }, [])

  // Responsive constraints: mobile gets stacked view
  const stackedIndex = useRef(0)
  useEffect(() => {
    stackedIndex.current = Math.floor(Math.random() * 4)
  }, [])

  useEffect(() => {
    if (window.innerWidth < 768) {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const stackOffset = stackedIndex.current * 12
      const newW = Math.min(width, vw - 16)
      const newH = Math.min(height, vh - 160)
      const newX = Math.max(4, 4 + stackOffset * 0.3)
      const newY = Math.max(50, 50 + stackOffset)
      setPos({ x: newX, y: newY })
      setSize({ w: newW, h: newH })
      prevRef.current = { x: newX, y: newY, w: newW, h: newH }
    }
  }, [width, height])

  // Re-stack on mobile orientation change, keep offset
  useEffect(() => {
    if (window.innerWidth >= 768) return
    const onResize = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const so = stackedIndex.current * 12
      const newW = Math.min(sizeRef.current.w, vw - 16)
      const newH = Math.min(sizeRef.current.h, vh - 160)
      setPos(p => ({ x: Math.max(4, 4 + so * 0.3), y: Math.max(50, 50 + so) }))
      setSize(s => ({ w: Math.min(s.w, vw - 16), h: Math.min(s.h, vh - 160) }))
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Closing with shatter burst
  const handleClose = useCallback(() => {
    const particles = Array.from({ length: 40 }, (_, i) => {
      const angle = (i / 40) * Math.PI * 2 + (Math.random() - 0.5) * 0.5
      const dist = 60 + Math.random() * 120
      return {
        id: i,
        px: Math.cos(angle) * dist,
        py: Math.sin(angle) * dist,
        size: 2 + Math.random() * 4,
        delay: Math.random() * 0.08,
      }
    })
    setShatterParticles(particles)
    // Keep window visible during shatter, then hide after particles finish
    setTimeout(() => setClosing(true), 350)
    setTimeout(() => onClose(id), 410)
  }, [id, onClose])

  const toggleMaximize = useCallback(() => {
    if (maximized) {
      const { x, y, w, h } = prevRef.current
      setPos({ x, y })
      setSize({ w, h })
      setMaximized(false)
      onUpdatePos?.(x, y)
      onUpdateSize?.(w, h)
    } else {
      prevRef.current = { x: pos.x, y: pos.y, w: size.w, h: size.h }
      const nx = 0, ny = 0, nw = window.innerWidth - 60, nh = window.innerHeight - 60
      setPos({ x: nx, y: ny })
      setSize({ w: nw, h: nh })
      setMaximized(true)
      onUpdatePos?.(nx, ny)
      onUpdateSize?.(nw, nh)
    }
  }, [maximized, pos.x, pos.y, size.w, size.h, onUpdatePos, onUpdateSize])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (maximized || entering) return
    e.preventDefault()
    onFocus(id)
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pos.x, origY: pos.y }
    setDragging(true)
  }, [id, onFocus, pos.x, pos.y, maximized, entering])

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    if (maximized || entering) return
    e.preventDefault()
    e.stopPropagation()
    resizeRef.current = { startX: e.clientX, startY: e.clientY, origW: size.w, origH: size.h }
    setResizing(true)
  }, [size.w, size.h, maximized, entering])

  useEffect(() => {
    if (!dragging && !resizing) return
    const handleMouseMove = (e: MouseEvent) => {
      if (dragging) {
        const nx = dragRef.current.origX + (e.clientX - dragRef.current.startX)
        const ny = dragRef.current.origY + (e.clientY - dragRef.current.startY)
        setPos({ x: nx, y: ny })
      }
      if (resizing) {
        const nw = Math.max(300, resizeRef.current.origW + (e.clientX - resizeRef.current.startX))
        const nh = Math.max(200, resizeRef.current.origH + (e.clientY - resizeRef.current.startY))
        setSize({ w: nw, h: nh })
      }
    }
    const handleMouseUp = () => {
      const p = posRef.current
      const s = sizeRef.current
      if (dragging) {
        const snapThreshold = 20
        const snapW = window.innerWidth
        const snapH = window.innerHeight
        let sx = p.x, sy = p.y

        if (p.x < snapThreshold) sx = 0
        else if (p.x + s.w > snapW - snapThreshold) sx = snapW - s.w
        if (p.y < snapThreshold) sy = 0
        else if (p.y + s.h > snapH - snapThreshold) sy = snapH - s.h

        if (sx !== p.x || sy !== p.y) {
          const nw = sx === 0 && p.x < snapThreshold ? Math.floor(snapW / 2) : s.w
          sx = sx === 0 && p.x < snapThreshold ? 0 : sx
          if (sx === 0 && p.x < snapThreshold) {
            setSize(prev => ({ ...prev, w: nw }))
            updateSizeRef.current?.(nw, s.h)
          }
          setPos({ x: sx, y: sy })
          updatePosRef.current?.(sx, sy)
          return
        }
        updatePosRef.current?.(p.x, p.y)
      }
      if (resizing) updateSizeRef.current?.(s.w, s.h)
      setDragging(false)
      setResizing(false)
    }
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [dragging, resizing])

  const edgeStyle = maximized ? 'rounded-none border-x-0 border-t-0' : 'rounded-lg'

  const containerRef = useCallback(
    (el: HTMLDivElement | null) => {
      (tiltRef as React.MutableRefObject<HTMLDivElement | null>).current = el
    },
    [tiltRef]
  )

  return (
    <>
      <style>{`
        @keyframes throwEntrance {
          0% {
            transform: translate3d(var(--ox,0), var(--oy,0), 0) scale(0.2) rotate(-15deg);
            opacity: 0;
            -webkit-backdrop-filter: blur(50px);
            backdrop-filter: blur(50px);
            box-shadow: 0 0 0px rgba(34,211,238,0);
          }
          12% {
            -webkit-backdrop-filter: blur(50px);
            backdrop-filter: blur(50px);
          }
          18% {
            -webkit-backdrop-filter: blur(15px);
            backdrop-filter: blur(15px);
          }
          50% {
            transform: translate3d(0,0,0) scale(1.08) rotate(1.5deg);
            opacity: 1;
            -webkit-backdrop-filter: blur(15px);
            backdrop-filter: blur(15px);
            box-shadow: 0 0 100px rgba(34,211,238,0.22), 0 0 200px rgba(0,0,0,0.5);
          }
          72% {
            transform: translate3d(0,0,0) scale(0.97) rotate(-0.4deg);
            box-shadow: 0 0 40px rgba(34,211,238,0.08), 0 0 80px rgba(0,0,0,0.55);
          }
          88% {
            transform: translate3d(0,0,0) scale(1.01) rotate(0.15deg);
          }
          100% {
            transform: translate3d(0,0,0) scale(1) rotate(0deg);
            opacity: 1;
            -webkit-backdrop-filter: blur(15px);
            backdrop-filter: blur(15px);
            box-shadow: 0 0 60px rgba(0,0,0,0.6);
          }
        }
        @keyframes suckBack {
          0% {
            transform: translate3d(0,0,0) scale(1) rotate(0deg);
            opacity: 1;
            -webkit-backdrop-filter: blur(15px);
            backdrop-filter: blur(15px);
            box-shadow: 0 0 60px rgba(0,0,0,0.6);
          }
          100% {
            transform: translate3d(var(--ox,0), var(--oy,0), 0) scale(0.2) rotate(15deg);
            opacity: 0;
            -webkit-backdrop-filter: blur(5px);
            backdrop-filter: blur(5px);
            box-shadow: 0 0 0px rgba(34,211,238,0);
          }
        }
        @keyframes slideDown {
          0% { opacity: 0; transform: translateY(-6px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes riseUp {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes shatterFly {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(var(--px), var(--py)) scale(0.2); opacity: 0; }
        }
        @keyframes fadeOut {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
      <div
        ref={containerRef}
        className={`absolute shadow-2xl overflow-hidden ${edgeStyle} transform-gpu will-change-transform ${closing ? 'pointer-events-none' : ''}`}
        style={{
          left: pos.x, top: pos.y,
          width: size.w, height: size.h,
          zIndex,
          '--ox': `${ox}px`,
          '--oy': `${oy}px`,
          borderImage: 'linear-gradient(135deg, rgba(34,211,238,0.15), rgba(249,115,22,0.08), transparent) 1',
          borderWidth: '1px',
          borderStyle: 'solid',
          animation: closing
            ? 'fadeOut 0.05s ease-out forwards'
            : entering
              ? 'throwEntrance 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
              : 'none',
          backdropFilter: 'blur(15px)',
          WebkitBackdropFilter: 'blur(15px)',
          background: 'rgba(2,4,10,0.6)',
        }}
        onMouseDown={() => onFocus(id)}
      >
        {/* Glow projection — visible behind translucent glass */}
        <div className="absolute pointer-events-none" style={{
          left: '-100px', top: '-100px',
          width: size.w + 200, height: size.h + 200,
          background: 'radial-gradient(ellipse at 50% 50%, rgba(34,211,238,0.05), transparent 60%)',
          zIndex: -1,
        }} />

        {/* Shatter particles on close */}
        {shatterParticles.map(p => (
          <div key={p.id} className="absolute pointer-events-none" style={{
            left: '50%', top: '50%',
            zIndex: 999,
            animation: `shatterFly 0.35s ease-out ${p.delay}s forwards`,
            '--px': `${p.px}px`,
            '--py': `${p.py}px`,
          } as React.CSSProperties}>
            <div className="rounded-full bg-cyan-400" style={{
              width: p.size, height: p.size,
              boxShadow: `0 0 ${p.size * 2}px rgba(34,211,238,0.6)`,
            }} />
          </div>
        ))}

        {/* Explosive-reveal glowing point origin */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: entering
              ? 'radial-gradient(circle at 50% 50%, rgba(34,211,238,0.08) 0%, transparent 70%)'
              : 'none',
            transition: 'background 0.3s ease-out',
          }}
        />

        {/* Floating orbs */}
        <div className="absolute -top-20 -left-20 w-40 h-40 rounded-full bg-cyan-500/5 blur-[80px] pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-40 h-40 rounded-full bg-fuchsia-500/5 blur-[80px] pointer-events-none" />

        {/* Dot-grid background */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, rgba(34,211,238,0.5) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

        {/* Glassmorphism separator line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent pointer-events-none" />

        {/* Unified dark-glass header */}
        <div
          className={`flex items-center justify-between px-3 py-2 bg-[#0a0a14]/90 border-b border-white/[0.06] cursor-grab active:cursor-grabbing select-none transition-opacity duration-300`}
          style={{
            animation: entering ? 'slideDown 0.2s ease-out 0.15s forwards' : 'none',
            opacity: entering ? 0 : 1,
          }}
          onMouseDown={handleMouseDown}
        >
          <span className="text-[10px] font-mono text-zinc-400 tracking-wider truncate pr-2">{title}</span>
          <div className="flex items-center gap-2 shrink-0">
            {onMinimize && (
              <button
                onClick={(e) => { e.stopPropagation(); onMinimize(id) }}
                className="w-4 h-4 rounded-full bg-yellow-500/80 hover:bg-yellow-400 transition-all duration-300 hover:shadow-[0_0_10px_rgba(250,204,21,0.6)] flex items-center justify-center"
                title="Minimize"
              >
                <Minus className="w-2 h-2 text-black opacity-100" />
              </button>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); toggleMaximize() }}
              className="w-4 h-4 rounded-full bg-green-500/80 hover:bg-green-400 transition-all duration-300 hover:shadow-[0_0_10px_rgba(74,222,128,0.6)] flex items-center justify-center"
              title={maximized ? 'Restore' : 'Maximize'}
            >
              {maximized
                ? <Minimize2 className="w-2 h-2 text-black opacity-100" />
                : <Maximize2 className="w-2 h-2 text-black opacity-100" />
              }
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleClose() }}
              className="w-4 h-4 rounded-full bg-red-500/80 hover:bg-red-400 transition-all duration-300 hover:shadow-[0_0_10px_rgba(239,68,68,0.6)] flex items-center justify-center"
              title="Close"
            >
              <X className="w-2 h-2 text-black opacity-100" />
            </button>
          </div>
        </div>

        {/* Content with staggered reveal */}
        <div
          className="overflow-auto scrollbar-cyber"
          style={{
            height: 'calc(100% - 34px)',
            animation: entering ? 'riseUp 0.25s ease-out 0.28s forwards' : 'none',
            opacity: entering ? 0 : 1,
            background: 'rgba(2,4,10,0.6)',
          }}
        >
          {children}
        </div>

        {!maximized && (
          <div
            className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
            onMouseDown={handleResizeStart}
          >
            <div className="absolute bottom-1 right-1 w-2 h-2 border-r border-b border-white/[0.15] rounded-sm" />
          </div>
        )}
      </div>
    </>
  )
})

export default Window
