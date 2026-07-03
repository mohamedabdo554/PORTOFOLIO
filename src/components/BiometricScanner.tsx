import { useState } from 'react'
import { Fingerprint, ShieldCheck } from 'lucide-react'

export default function BiometricScanner({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<'idle' | 'scanning' | 'verified'>('idle')
  const [scanPos, setScanPos] = useState(0)

  const handleInteract = () => {
    if (phase !== 'idle') return
    setPhase('scanning')
    let pos = 0
    const interval = setInterval(() => {
      pos += 2
      setScanPos(pos)
      if (pos >= 100) {
        clearInterval(interval)
        setPhase('verified')
        setTimeout(onComplete, 1200)
      }
    }, 60)
  }

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#02040a] font-mono">
      {/* Background grid dots */}
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, rgba(34,211,238,0.3) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      {/* Scanner module */}
      <div
        onClick={handleInteract}
        onMouseEnter={() => phase === 'idle' && setPhase('idle')}
        className={`relative flex flex-col items-center cursor-pointer group active:scale-95 ${phase === 'verified' ? '' : 'hover:scale-105'} transition-transform duration-500`}
      >
        {/* Outer holographic rings */}
        <div className="relative flex items-center justify-center w-56 h-56">
          {/* Glow rings */}
          <div className={`absolute inset-0 rounded-full border border-cyan-500/20 ${phase === 'idle' ? 'animate-pulse' : ''}`} style={{ animationDuration: '3s' }} />
          <div className={`absolute inset-4 rounded-full border border-orange-400/20 ${phase === 'idle' ? 'animate-pulse' : ''}`} style={{ animationDuration: '2.5s', animationDelay: '0.3s' }} />
          <div className={`absolute inset-8 rounded-full border border-fuchsia-500/20 ${phase === 'idle' ? 'animate-pulse' : ''}`} style={{ animationDuration: '2s', animationDelay: '0.6s' }} />

          {/* Scan line */}
          {phase === 'scanning' && (
            <div
              className="absolute left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#22d3ee] z-10 transition-none"
              style={{ top: `${scanPos}%` }}
            />
          )}

          {/* Corner brackets */}
          <div className="absolute -top-2 -left-2 w-6 h-6 border-t-2 border-l-2 border-cyan-400/60" />
          <div className="absolute -top-2 -right-2 w-6 h-6 border-t-2 border-r-2 border-fuchsia-400/60" />
          <div className="absolute -bottom-2 -left-2 w-6 h-6 border-b-2 border-l-2 border-fuchsia-400/60" />
          <div className="absolute -bottom-2 -right-2 w-6 h-6 border-b-2 border-r-2 border-cyan-400/60" />

          {/* Icon */}
          <div className="relative z-0 transition-all duration-500">
            {phase === 'verified' ? (
              <ShieldCheck className="w-20 h-20 text-green-400" />
            ) : (
              <Fingerprint className={`w-20 h-20 ${phase === 'idle' ? 'text-cyan-400 group-hover:text-cyan-300' : 'text-cyan-300'} transition-colors`} />
            )}
          </div>
        </div>

        {/* Label */}
        <div className="mt-8 text-center">
          {phase === 'idle' && (
            <>
              <p className="text-cyan-400/80 text-sm tracking-[0.2em] uppercase">Biometric Authentication</p>
              <p className="text-zinc-600 text-xs mt-2">Click or hover to initiate scan</p>
            </>
          )}
          {phase === 'scanning' && (
            <>
              <p className="text-cyan-300 text-sm tracking-[0.2em] uppercase animate-pulse">Scanning...</p>
              <div className="mt-3 w-48 h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-orange-400 transition-all duration-75 rounded-full" style={{ width: `${scanPos}%` }} />
              </div>
            </>
          )}
          {phase === 'verified' && (
            <>
              <p className="text-green-400 text-sm tracking-[0.2em] uppercase">Access Granted</p>
              <p className="text-green-600/60 text-xs mt-2">Identity verified · Welcome back, Mohammed</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
