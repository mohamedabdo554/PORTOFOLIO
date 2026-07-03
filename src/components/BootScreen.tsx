import { useEffect, useState, useRef, useCallback } from 'react'

const bootMessages = [
  'BIOS: POST complete — 0x4F8A verified',
  'KERNEL: loading core modules from /lib/modules/...',
  'KERNEL: decompressing initramfs... [OK]',
  'INIT: starting rc.sysinit — mounting filesystems',
  'INIT: /etc/fstab — all 6 partitions clean',
  'NET: eth0 — link up, 1000Mb/s full duplex',
  'NET: IPv6 SLAAC — address acquired',
  'DE: initializing graphics pipeline (MOHAMMED_WM)',
  'DE: compositor started — 1920x1080 @ 144Hz',
  'AUDIO: ALSA — HDA Intel PCH detected',
  'SYS: Mohammed_Core_OS kernel 6.8.0-MOS ready',
  'READY: entering userspace — boot sequence complete',
]

export default function BootScreen({ onComplete }: { onComplete: () => void }) {
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete
  const [phase, setPhase] = useState<'prompt' | 'messages' | 'progress' | 'flash' | 'done'>('prompt')
  const skipBoot = useCallback(() => {
    setPhase('done')
    onCompleteRef.current()
  }, [])
  const [promptText, setPromptText] = useState('')
  const [visibleMessages, setVisibleMessages] = useState<string[]>([])
  const [progress, setProgress] = useState(0)
  const msgIdx = useRef(0)
  const fullPrompt = 'BOOTING_MOHAMMED_CORE_OS... [OK]'

  // Stage 1: Retro prompt typing
  useEffect(() => {
    let idx = 0
    const t = setInterval(() => {
      idx++
      setPromptText(fullPrompt.slice(0, idx))
      if (idx >= fullPrompt.length) {
        clearInterval(t)
        setTimeout(() => setPhase('messages'), 200)
      }
    }, 40)
    return () => clearInterval(t)
  }, [])

  // Stage 1.5: Scrolling kernel boot messages
  useEffect(() => {
    if (phase !== 'messages') return
    const t = setInterval(() => {
      if (msgIdx.current < bootMessages.length) {
        setVisibleMessages(prev => [...prev, bootMessages[msgIdx.current]])
        msgIdx.current++
      } else {
        clearInterval(t)
        setTimeout(() => setPhase('progress'), 400)
      }
    }, 120)
    return () => clearInterval(t)
  }, [phase])

  // Stage 2: Neon-orange progress bar
  useEffect(() => {
    if (phase !== 'progress') return
    const start = performance.now()
    const duration = 1500
    let frame: number
    const tick = () => {
      const elapsed = performance.now() - start
      const pct = Math.min(100, (elapsed / duration) * 100)
      setProgress(pct)
      if (pct < 100) {
        frame = requestAnimationFrame(tick)
      } else {
        setPhase('flash')
        setTimeout(() => setPhase('done'), 500)
        setTimeout(() => onCompleteRef.current(), 900)
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [phase])

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#02040a] font-mono overflow-hidden">
      {/* CRT aperture grille overlay */}
      <div className="absolute inset-0 pointer-events-none z-30 opacity-[0.04]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
          backgroundSize: '100% 4px',
        }}
      />
      {/* CRT vignette */}
      <div className="absolute inset-0 pointer-events-none z-30"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.6) 100%)',
        }}
      />

      {/* Stage 3: Glitch flash overlay */}
      {phase === 'flash' && (
        <div className="absolute inset-0 z-20 pointer-events-none">
          <div className="absolute inset-0 bg-white animate-ping" style={{ animationDuration: '0.12s' }} />
          <div className="absolute inset-0 opacity-40" style={{
            background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.9) 0px, transparent 2px, transparent 4px)',
            animation: 'scanline 0.08s linear infinite',
            backgroundSize: '100% 4px',
          }} />
          {/* Chromatic aberration */}
          <div className="absolute inset-0 mix-blend-screen opacity-30"
            style={{
              background: 'rgba(255,0,0,0.15)',
              transform: 'translateX(3px)',
              animation: 'glitch 0.15s ease-in-out 4',
            }}
          />
          <div className="absolute inset-0 mix-blend-screen opacity-30"
            style={{
              background: 'rgba(0,255,255,0.15)',
              transform: 'translateX(-3px)',
              animation: 'glitch 0.15s ease-in-out 4',
            }}
          />
          {/* Screen crack lines */}
          <div className="absolute inset-0" style={{
            backgroundImage:
              'linear-gradient(45deg, transparent 40%, rgba(255,255,255,0.1) 42%, transparent 44%), ' +
              'linear-gradient(-45deg, transparent 40%, rgba(255,255,255,0.08) 42%, transparent 44%)',
            backgroundSize: '100% 100%, 100% 100%',
          }} />
        </div>
      )}

      {/* Stage 4: Fade out to desktop */}
      {phase === 'done' && (
        <div className="absolute inset-0 z-20 bg-[#02040a] animate-crt" style={{ animation: 'fadeOut 0.5s ease-out forwards' }} />
      )}

      {/* Skip button — always visible until flash */}
      {phase !== 'flash' && phase !== 'done' && (
        <button
          onClick={skipBoot}
          className="absolute bottom-6 right-6 z-40 px-4 py-1.5 text-[10px] font-mono tracking-widest uppercase
                     border border-zinc-700/50 text-zinc-500 hover:text-cyan-400 hover:border-cyan-500/30
                     bg-zinc-900/40 hover:bg-zinc-900/80
                     transition-all duration-300 rounded-sm"
        >
          Skip &gt;&gt;
        </button>
      )}

      {/* Content */}
      <div className={`relative z-10 w-full max-w-lg mx-auto px-6 transition-opacity duration-300 ${phase === 'flash' || phase === 'done' ? 'opacity-0' : 'opacity-100'}`}>
        {/* Stage 1: Typing prompt */}
        {(phase === 'prompt') && (
          <div className="text-center">
            <p className="text-lg sm:text-xl font-mono text-zinc-300 tracking-wider">
              {promptText}
              <span className="inline-block w-2 h-5 bg-zinc-300 animate-pulse ml-1 align-middle" />
            </p>
          </div>
        )}

        {/* Stage 1.5: Kernel messages */}
        {phase === 'messages' && (
          <div className="space-y-1 max-h-48 overflow-hidden">
            <p className="text-[10px] font-mono text-cyan-500/60 tracking-wider mb-2">⟫ INIT: bootstrap sequence engaged</p>
            {visibleMessages.map((msg, i) => (
              <p key={i} className="text-[10px] font-mono text-green-500/70 leading-relaxed animate-fade-in">
                {'>'} {msg}
              </p>
            ))}
            <span className="inline-block w-1.5 h-3 bg-cyan-400/70 animate-pulse ml-1" />
          </div>
        )}

        {/* Stage 2: Progress bar */}
        {phase === 'progress' && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <p className="text-[10px] font-mono text-cyan-500/60 tracking-widest uppercase">⟫ Initializing Core Systems</p>
              <span className="text-[10px] font-mono text-orange-400/80 tabular-nums">{Math.floor(progress)}%</span>
            </div>
            <div className="h-2 rounded-full bg-zinc-900 overflow-hidden border border-orange-500/20 shadow-[0_0_20px_rgba(249,115,22,0.08)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-600 via-orange-500 to-amber-300 transition-none relative"
                style={{
                  width: `${progress}%`,
                  boxShadow: '0 0 12px rgba(249,115,22,0.5), 0 0 30px rgba(249,115,22,0.2)',
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-data-stream" style={{ backgroundSize: '200% 100%' }} />
              </div>
            </div>
            <p className="text-[10px] font-mono text-orange-500/60 text-center">
              {progress < 30 ? 'Loading Kernel Modules...' :
               progress < 60 ? 'Initializing Device Drivers...' :
               progress < 90 ? 'Starting Desktop Environment...' :
               'Finalizing Boot Sequence...'}
            </p>
            {/* Decorative terminal lines */}
            <div className="mt-4 space-y-0.5 opacity-40">
              {['syscall 0x1337 — mmap', 'syscall 0x42 — fork', 'syscall 0x7e — preadv'].map((line, i) => (
                <p key={i} className="text-[8px] font-mono text-zinc-600 tracking-wider animate-fade-in" style={{ animationDelay: `${i * 200}ms` }}>
                  {line}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeOut {
          from { opacity: 1; transform: scale(1); }
          to { opacity: 0; transform: scale(1.02); filter: brightness(2); }
        }
        .animate-fade-in { animation: fadeIn 0.2s ease-out both; }
      `}</style>
    </div>
  )
}
