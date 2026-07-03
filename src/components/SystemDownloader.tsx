import { useState, useEffect, useRef } from 'react'
import { Lock, Download, Shield, CheckCircle } from 'lucide-react'

const steps = [
  'Securing connection...',
  'Decrypting CV.pdf...',
  'Download Complete!',
]

function triggerDownload() {
  const a = document.createElement('a')
  a.href = '/CV.pdf'
  a.download = 'CV.pdf'
  a.click()
}

export default function SystemDownloader({ onLog }: { onLog?: (msg: string) => void }) {
  const [progress, setProgress] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const [done, setDone] = useState(false)
  const started = useRef(false)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (started.current) return
    started.current = true
    onLog?.('Initiating secure CV download from Mohammed\'s CDN')

    let cancelled = false
    const start = performance.now()
    const duration = 1500

    const tick = () => {
      if (cancelled) return
      const elapsed = performance.now() - start
      const pct = Math.min(100, (elapsed / duration) * 100)
      setProgress(pct)

      if (pct < 33) setStepIndex(0)
      else if (pct < 75) setStepIndex(1)
      else {
        setStepIndex(2)
        if (pct >= 100 && !done) {
          setDone(true)
          onLog?.('CV downloaded successfully — CV.pdf')
          triggerDownload()
          return
        }
      }

      if (pct < 100) rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => { cancelled = true; cancelAnimationFrame(rafRef.current) }
  }, [onLog, done])

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center gap-2 border-b border-white/[0.04] pb-3">
        <Download className="w-4 h-4 text-cyan-400" />
        <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">System Downloader</span>
        <span className="ml-auto text-[9px] font-mono text-zinc-700">v1.0</span>
      </div>

      {/* Progress ring + percentage */}
      <div className="flex flex-col items-center gap-3 py-3">
        <div className="relative w-20 h-20">
          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
            <circle
              cx="40" cy="40" r="34" fill="none"
              stroke="url(#progressGrad)" strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${(progress / 100) * 213.6} 213.6`}
              className="transition-all duration-75"
            />
            <defs>
              <linearGradient id="progressGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            {done ? (
              <CheckCircle className="w-7 h-7 text-green-400" />
            ) : (
              <span className="text-sm font-mono font-bold text-cyan-300">{Math.floor(progress)}%</span>
            )}
          </div>
        </div>
      </div>

      {/* Status steps */}
      <div className="space-y-2">
        {steps.map((step, i) => (
          <div
            key={step}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-[10px] font-mono transition-all duration-300 ${
              i === stepIndex
                ? 'border-cyan-500/20 bg-cyan-500/[0.04] text-cyan-300'
                : i < stepIndex
                  ? 'border-green-500/20 bg-green-500/[0.04] text-green-400'
                  : 'border-white/[0.04] text-zinc-700'
            }`}
          >
            {i < stepIndex ? (
              <CheckCircle className="w-3.5 h-3.5 shrink-0 text-green-500" />
            ) : i === stepIndex ? (
              <Lock className="w-3.5 h-3.5 shrink-0 text-cyan-400 animate-pulse" />
            ) : (
              <Shield className="w-3.5 h-3.5 shrink-0 text-zinc-700" />
            )}
            <span>{step}</span>
            {i === stepIndex && !done && (
              <span className="ml-auto text-[9px] text-zinc-600">
                {i === 0 ? 'TLS 1.3' : i === 1 ? 'AES-256' : ''}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Bottom status */}
      <div className="text-[9px] font-mono text-zinc-700 text-center pt-2 border-t border-white/[0.04]">
        {done
          ? 'Resume delivered. Check your downloads folder.'
          : 'Establishing encrypted tunnel on port 443...'}
      </div>
    </div>
  )
}
