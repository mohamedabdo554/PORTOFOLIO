import { memo, useRef, useCallback, useState } from 'react'
import type { LucideIcon } from 'lucide-react'

type ColorKey = 'cyan' | 'orange' | 'green' | 'fuchsia'

interface DesktopIconProps {
  iconId?: string
  icon: LucideIcon
  label: string
  color: ColorKey
  onOpen: () => void
  onDragStart?: () => void
}

const colorValues: Record<ColorKey, string> = {
  cyan:    '#22d3ee',
  orange:  '#f97316',
  green:   '#4ade80',
  fuchsia: '#d946ef',
}

const colorRgba: Record<ColorKey, string> = {
  cyan:    'rgba(34,211,238,',
  orange:  'rgba(249,115,22,',
  green:   'rgba(74,222,128,',
  fuchsia: 'rgba(217,70,239,',
}

const gradientPairs: Record<ColorKey, string> = {
  cyan:    'from-cyan-400 via-sky-500 to-cyan-300',
  orange:  'from-orange-400 via-amber-500 to-orange-300',
  green:   'from-green-400 via-emerald-500 to-green-300',
  fuchsia: 'from-fuchsia-400 via-pink-500 to-fuchsia-300',
}

const DesktopIcon = memo(function DesktopIcon({ iconId, icon: Icon, label, color = 'cyan', onOpen, onDragStart }: DesktopIconProps) {
  const clickTimer = useRef<ReturnType<typeof setTimeout>>()
  const [hovered, setHovered] = useState(false)
  const hex = colorValues[color]
  const rgb = colorRgba[color]
  const grad = gradientPairs[color]

  const [bursts, setBursts] = useState<number[]>([])

  const triggerOpen = useCallback(() => {
    onOpen()
    const id = Date.now() + Math.random()
    setBursts(prev => [...prev, id])
    setTimeout(() => setBursts(prev => prev.filter(b => b !== id)), 500)
  }, [onOpen])

  const handleClick = useCallback(() => {
    if (clickTimer.current) {
      clearTimeout(clickTimer.current)
      clickTimer.current = undefined
      triggerOpen()
      return
    }
    clickTimer.current = setTimeout(() => {
      clickTimer.current = undefined
      triggerOpen()
    }, 300)
  }, [triggerOpen])

  const handleDragStart = useCallback((e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', label)
    e.dataTransfer.effectAllowed = 'link'
    onDragStart?.()
  }, [label, onDragStart])

  return (
    <button
      data-icon-id={iconId}
      onClick={handleClick}
      onDragStart={handleDragStart}
      draggable
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTouchStart={() => setHovered(true)}
      onTouchEnd={() => setTimeout(() => setHovered(false), 1500)}
      className="relative flex flex-col items-center gap-1.5 md:gap-2 p-1.5 md:p-2.5 w-full group text-center active:scale-95"
    >
      {/* Glitch overlay on hover */}
      {hovered && (
        <style>{`
          @keyframes iconGlitch {
            0%, 85%, 100% { transform: translate(0) skew(0deg); }
            88% { transform: translate(-1.5px, 1px) skew(-1deg); }
            90% { transform: translate(1.5px, -1px) skew(1deg); }
            92% { transform: translate(-1px, 0.5px) skew(-0.5deg); }
            94% { transform: translate(0) skew(0deg); }
          }
        `}</style>
      )}

      {/* Ephemeral tooltip */}
      {hovered && (
        <div
          className="absolute left-full ml-2.5 md:ml-3 top-1/2 -translate-y-1/2 px-2.5 md:px-3 py-1.5 rounded-md whitespace-nowrap z-50 pointer-events-none"
          style={{
            background: `${rgb}0.08)`,
            backdropFilter: 'blur(16px)',
            border: `1px solid ${rgb}0.2)`,
            boxShadow: `0 0 20px ${rgb}0.1), inset 0 0 20px ${rgb}0.05)`,
            animation: 'fadeIn 0.12s ease-out',
          }}
        >
          <span
            className="text-[9px] md:text-[10px] font-mono tracking-widest"
            style={{ color: hex, textShadow: `0 0 8px ${rgb}0.6)` }}
          >
            {`> ${label.toUpperCase()}`}
          </span>
        </div>
      )}

      {/* Icon enclosure — legendary data-chip style */}
      <div
        className="relative"
        style={{
          width: 38, height: 38,
          animation: hovered && bursts.length === 0
            ? 'iconGlitch 3s ease-in-out infinite'
            : bursts.length > 0
              ? 'iconShake 0.3s ease-out'
              : 'none',
        }}
      >
        {/* Outer rotating glow ring */}
        <div
          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-700"
          style={{
            background: `conic-gradient(from 0deg, transparent, ${rgb}0.3), transparent 50%, ${rgb}0.3), transparent)`,
            filter: 'blur(8px)',
            animation: hovered ? 'spinSlow 3s linear infinite' : 'none',
          }}
        />

        {/* Primary hex-like frame with animated gradient border */}
        <div
          className="absolute inset-0 rounded-xl transition-all duration-500"
          style={{
            background: `linear-gradient(135deg, ${rgb}0.25), ${rgb}0.05) 50%, ${rgb}0.25))`,
            padding: '1px',
          }}
        >
          <div
            className="w-full h-full rounded-[11px] transition-all duration-500"
            style={{
              background: hovered
                ? `radial-gradient(circle at 30% 30%, ${rgb}0.15), ${rgb}0.05) 70%, rgba(2,4,10,0.9))`
                : `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.03), rgba(2,4,10,0.7))`,
            }}
          />
        </div>

        {/* Inner glass pane */}
        <div
          className="absolute inset-[2px] rounded-[10px] overflow-hidden transition-all duration-500"
          style={{
            background: hovered
              ? `radial-gradient(circle at 30% 30%, ${rgb}0.12), transparent 70%)`
              : 'rgba(2,4,10,0.4)',
            boxShadow: hovered
              ? `inset 0 0 20px ${rgb}0.15), 0 0 15px ${rgb}0.2)`
              : 'inset 0 0 10px rgba(0,0,0,0.3)',
          }}
        >
          {/* Corner data nodes */}
          <div className="absolute top-[3px] left-[3px] w-[3px] h-[3px] rounded-full transition-all duration-300" style={{ background: hex, boxShadow: hovered ? `0 0 6px ${hex}` : 'none', opacity: hovered ? 1 : 0.3 }} />
          <div className="absolute top-[3px] right-[3px] w-[3px] h-[3px] rounded-full transition-all duration-300" style={{ background: hex, boxShadow: hovered ? `0 0 6px ${hex}` : 'none', opacity: hovered ? 1 : 0.3 }} />
          <div className="absolute bottom-[3px] left-[3px] w-[3px] h-[3px] rounded-full transition-all duration-300" style={{ background: hex, boxShadow: hovered ? `0 0 6px ${hex}` : 'none', opacity: hovered ? 1 : 0.3 }} />
          <div className="absolute bottom-[3px] right-[3px] w-[3px] h-[3px] rounded-full transition-all duration-300" style={{ background: hex, boxShadow: hovered ? `0 0 6px ${hex}` : 'none', opacity: hovered ? 1 : 0.3 }} />

          {/* Horizontal data trace lines */}
          <div className="absolute top-1/2 left-0 right-0 h-px transition-all duration-500" style={{ background: `linear-gradient(90deg, transparent, ${rgb}0.15), transparent)`, opacity: hovered ? 0.6 : 0 }} />
          <div className="absolute top-1/3 left-0 right-0 h-px transition-all duration-500" style={{ background: `linear-gradient(90deg, transparent, ${rgb}0.08), transparent)`, opacity: hovered ? 0.3 : 0 }} />
          <div className="absolute top-2/3 left-0 right-0 h-px transition-all duration-500" style={{ background: `linear-gradient(90deg, transparent, ${rgb}0.08), transparent)`, opacity: hovered ? 0.3 : 0 }} />

          {/* Icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="p-1.5 md:p-2 rounded-lg transition-all duration-500"
              style={{
                background: hovered ? `${rgb}0.12)` : 'transparent',
                transform: hovered ? 'scale(1.15)' : 'scale(1)',
              }}
            >
              <Icon
                className="w-full h-full transition-all duration-500"
                style={{
                  color: hovered ? hex : `rgba(255,255,255,0.5)`,
                  filter: hovered ? `drop-shadow(0 0 6px ${rgb}0.6))` : 'none',
                  transform: hovered ? 'scale(1.1)' : 'scale(1)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Hover scanner sweep */}
        {hovered && (
          <div
            className="absolute inset-0 rounded-xl pointer-events-none overflow-hidden"
            style={{ animation: 'scannerSweep 1.2s ease-in-out infinite' }}
          >
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(90deg, transparent, ${rgb}0.08), transparent)`,
                transform: 'translateX(-100%)',
              }}
            />
          </div>
        )}

        {/* Orbital data pips */}
        <div
          className="absolute -top-[3px] -left-[3px] w-[calc(100%+6px)] h-[calc(100%+6px)] pointer-events-none"
          style={{ animation: hovered ? 'spinSlow 6s linear infinite' : 'none' }}
        >
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 rounded-full transition-all duration-300"
            style={{ background: hex, opacity: hovered ? 0.8 : 0, boxShadow: hovered ? `0 0 4px ${hex}` : 'none' }}
          />
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1 h-1 rounded-full transition-all duration-300"
            style={{ background: hex, opacity: hovered ? 0.4 : 0, boxShadow: hovered ? `0 0 4px ${hex}` : 'none', animationDelay: '3s' }}
          />
        </div>
        {/* Open burst particles */}
        {bursts.map(burstId => (
          <div key={burstId} className="absolute inset-0 pointer-events-none z-10">
            <style>{`@keyframes iconBurst{0%{transform:translateX(0) scale(1);opacity:1}100%{transform:translateX(30px) scale(0.3);opacity:0}}@keyframes iconShake{0%,100%{transform:translate(0)}20%{transform:translate(-2px,1px)}40%{transform:translate(2px,-1px)}60%{transform:translate(-1px)}80%{transform:translate(1px,0.5px)}}`}</style>
            {[...Array(12)].map((_, i) => (
              <div key={i} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ transform: `rotate(${i * 30}deg)` }}>
                <div className="w-[4px] h-[4px] rounded-full" style={{
                  background: hex,
                  boxShadow: `0 0 6px ${hex}`,
                  animation: `iconBurst 0.45s ease-out ${i * 0.02}s forwards`,
                }} />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Label */}
      <span
        className="text-[8px] md:text-[10px] font-mono leading-snug text-center whitespace-normal break-words flex items-center justify-center transition-all duration-300 max-w-[56px] md:max-w-[72px]"
        style={{
          color: hovered ? hex : 'rgba(161,161,170,0.6)',
          textShadow: hovered ? `0 0 10px ${rgb}0.4)` : 'none',
          letterSpacing: hovered ? '0.05em' : '0.02em',
        }}
      >
        {label}
      </span>
    </button>
  )
})

export default DesktopIcon
