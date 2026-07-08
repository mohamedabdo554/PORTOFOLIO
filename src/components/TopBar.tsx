import { useEffect, useState, useRef, useCallback } from 'react'
import { Volume2, VolumeX, Activity, Zap, Cpu, Radio, Gauge } from 'lucide-react'
import { useStore } from '../lib/store'
import NotificationCenter from './NotificationCenter'
import { LS_CV_DOWNLOADED } from '../lib/constants'

function useClock() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    update()
    const t = setInterval(update, 1000)
    return () => clearInterval(t)
  }, [])
  return time
}

function useDateStr() {
  const [date, setDate] = useState('')
  useEffect(() => {
    const update = () => setDate(new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))
    update()
    const t = setInterval(update, 60000)
    return () => clearInterval(t)
  }, [])
  return date
}

function useSmoothFps() {
  const [fps, setFps] = useState(60)
  const framesRef = useRef(0)
  const lastRef = useRef(performance.now())
  useEffect(() => {
    const t = setInterval(() => {
      const now = performance.now()
      const elapsed = now - lastRef.current
      lastRef.current = now
      const raw = Math.round(framesRef.current / (elapsed / 1000))
      framesRef.current = 0
      const clamped = Math.max(58, Math.min(62, raw))
      setFps(prev => Math.round(prev + (clamped - prev) * 0.15))
    }, 500)
    let id: number
    const count = () => { framesRef.current++; id = requestAnimationFrame(count) }
    id = requestAnimationFrame(count)
    return () => { cancelAnimationFrame(id); clearInterval(t) }
  }, [])
  return fps
}

function WaveBars() {
  return (
    <div className="flex items-end gap-[2px] h-5">
      {[8, 14, 10, 18, 12, 16, 9, 13].map((h, i) => (
        <div
          key={i}
          className="w-[2px] bg-cyan-400/60 rounded-full animate-waveform"
          style={{ animationDelay: `${i * 100}ms`, height: `${h * 0.12}rem`, transformOrigin: 'bottom' }}
        />
      ))}
    </div>
  )
}

function MetricRing({ value, label: _label, color, icon: _icon, stress }: { value: number; label: string; color: string; icon: React.ReactNode; stress?: boolean }) {
  const r = 8
  const circ = 2 * Math.PI * r

  const [animVal, setAnimVal] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setAnimVal(value), 50)
    return () => clearTimeout(t)
  }, [value])

  const finalOffset = circ - (animVal / 100) * circ

  return (
    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border transition-all duration-300 ${
      stress ? 'bg-orange-500/[0.06] border-orange-500/20' : 'bg-white/[0.03] border-white/[0.04]'
    }`}>
      <svg width="22" height="22" className="-rotate-90">
        <circle cx="11" cy="11" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
        <circle
          cx="11" cy="11" r={r} fill="none"
          stroke={color} strokeWidth="3" strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={finalOffset}
          className={`transition-all duration-300 ease-out ${stress ? 'drop-shadow-[0_0_4px_currentColor]' : ''}`}
        />
      </svg>
      <span className={`text-[9px] font-mono tabular-nums font-bold ${stress ? 'animate-pulse' : ''}`} style={{ color }}>
        {Math.round(value)}%
      </span>
    </div>
  )
}

export default function TopBar() {
  const { state, dispatch } = useStore()
  const time = useClock()
  const date = useDateStr()
  const fps = useSmoothFps()
  const [ping, setPing] = useState(2)
  const [hologram, setHologram] = useState(false)
  const [cvClicked, setCvClicked] = useState(() => localStorage.getItem(LS_CV_DOWNLOADED) === '1')

  const downloadCv = useCallback(() => {
    const a = document.createElement('a')
    a.href = '/CV.pdf'
    a.download = 'Mohamed_Abdelkarim_CV.pdf'
    a.click()
    localStorage.setItem(LS_CV_DOWNLOADED, '1')
    setCvClicked(true)
    dispatch({ type: 'ADD_NOTIFICATION', msg: '📄 Downloading CV... Resume transfer initiated', notificationType: 'info' })
  }, [dispatch])

  // Realistic ping
  useEffect(() => {
    const t = setInterval(() => {
      setPing(2 + Math.random() * 2)
    }, 400)
    return () => clearInterval(t)
  }, [])

  // Show holographic notification when benchmark completes
  // Tracked via state transitions in handleBenchmark

  const handleBenchmark = () => {
    dispatch({ type: 'RUN_BENCHMARK' })
    // Spam terminal via dispatch
    const logs = [
      '⚡ Benchmark initiated — stress testing core architecture...',
      '  CPU: 99% — cores saturated',
      '  RAM: 99% — memory bandwidth maxed',
      '  CACHE: L1/L2/L3 — throughput nominal',
      '  THERMAL: 72°C — within safe envelope',
      '  ⏱  Benchmark running...',
    ]
    logs.forEach((msg, i) => {
      setTimeout(() => dispatch({ type: 'PUSH_TERMINAL_LOG', msg }), i * 200)
    })

    setTimeout(() => {
      dispatch({ type: 'END_BENCHMARK' })
      dispatch({
        type: 'ADD_NOTIFICATION',
        msg: 'BENCHMARK COMPLETE: Mohammed\'s Architecture operating at 4.2GHz Core Efficiency. 100% Scalability Confirmed.',
        notificationType: 'success',
      })
      dispatch({ type: 'PUSH_TERMINAL_LOG', msg: '✅ Benchmark complete — results nominal' })
      // Show holographic overlay
      setHologram(true)
      setTimeout(() => setHologram(false), 3000)
    }, 1500)
  }

  return (
    <>
      {/* Holographic benchmark overlay */}
      {hologram && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
          <div className="relative">
            {/* Scanning rings */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-72 h-72 rounded-full border border-cyan-400/20 animate-ping" style={{ animationDuration: '2s' }} />
              <div className="w-56 h-56 rounded-full border border-orange-400/20 animate-ping" style={{ animationDuration: '1.5s', animationDelay: '0.3s' }} />
            </div>
            {/* Holographic card */}
            <div
              className="relative bg-[#02040a]/80 backdrop-blur-xl border border-cyan-400/30 rounded-xl px-8 py-6 shadow-[0_0_60px_rgba(34,211,238,0.15),0_0_120px_rgba(34,211,238,0.05)] text-center"
              style={{
                animation: 'hologramIn 0.5s ease-out forwards',
              }}
            >
              <div className="text-[8px] font-mono text-cyan-500/60 tracking-[0.3em] uppercase mb-2">════ System Diagnostic ════</div>
              <div className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-green-400/40 flex items-center justify-center shadow-[0_0_30px_rgba(74,222,128,0.2)]">
                <Activity className="w-7 h-7 text-green-400" />
              </div>
              <p className="text-xs font-mono text-green-400 font-bold mb-1 tracking-wider">✓ BENCHMARK COMPLETE</p>
              <p className="text-[10px] font-sans text-cyan-300/80 leading-relaxed max-w-xs">
                Mohammed's Architecture operating at 4.2GHz Core Efficiency.<br />
                100% Scalability Confirmed.
              </p>
              <div className="mt-3 flex items-center justify-center gap-3 text-[8px] font-mono text-zinc-600">
                <span>CPU: 99% PEAK</span>
                <span className="text-zinc-700">|</span>
                <span>RAM: 99% PEAK</span>
                <span className="text-zinc-700">|</span>
                <span className="text-green-500/50">DURATION: 1.5s</span>
              </div>
              {/* Scanning line */}
              <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
                <div className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent animate-scan-line" />
              </div>
            </div>
          </div>
        </div>
      )}

      <header className={`relative z-20 flex items-center justify-between px-3 md:px-5 py-1.5 border-b shrink-0 shadow-[0_1px_15px_rgba(0,240,255,0.08)] transition-all duration-500 ${
        state.stressActive
          ? 'bg-orange-500/[0.04] border-orange-500/20 shadow-[0_1px_30px_rgba(249,115,22,0.12)]'
          : 'bg-[#02040a]/70 border-white/[0.06] backdrop-blur-2xl'
      }`}>
        {/* Mobile: simplified status */}
        <div className="flex md:hidden items-center gap-1.5 w-full">
          <div className="flex items-center gap-1">
            <span className={`w-1.5 h-1.5 rounded-full ${state.stressActive ? 'bg-orange-500 animate-ping' : 'bg-green-500'} animate-pulse`} />
            <span className="text-[6px] font-mono text-zinc-500 tracking-wider">[ACTIVE]</span>
          </div>
          <span className="text-[8px] font-mono tabular-nums text-zinc-400">{time}</span>
          <span className="text-[7px] font-mono text-zinc-600">{date}</span>
          <div className="flex items-center gap-1 ml-auto">
            <div className="w-10 h-1.5 rounded-full bg-white/[0.06] overflow-hidden shrink-0">
              <div className="h-full rounded-full transition-all duration-300" style={{
                width: `${state.cpuLoad}%`,
                background: state.stressActive ? 'linear-gradient(90deg, #f97316, #ef4444)' : 'linear-gradient(90deg, #22d3ee, #06b6d4)',
              }} />
            </div>
            <span className="flex items-center gap-1 text-[7px] font-mono">
              <span className={`font-bold tabular-nums ${fps >= 59 ? 'text-green-400' : fps >= 55 ? 'text-orange-400' : 'text-red-400'}`}>{fps}</span>
              <span className="text-zinc-700">FPS</span>
            </span>
            <span className="flex items-center gap-1 text-[7px] font-mono">
              <span className={`font-bold tabular-nums ${state.stressActive ? 'text-orange-400 animate-pulse' : 'text-cyan-400'}`}>{ping.toFixed(1)}</span>
              <span className="text-zinc-700">ms</span>
            </span>
            {/* CV download — mobile */}
            <button
              onClick={downloadCv}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[7px] font-mono font-bold tracking-wider
                transition-all duration-300
                ${cvClicked
                  ? 'text-green-500/60 border border-green-500/15'
                  : 'text-green-400 border border-green-500/40 bg-green-500/10 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.3)] hover:shadow-[0_0_16px_rgba(74,222,128,0.5)]'
                }`}
              title="Download CV / Resume"
            >
              📄 CV
            </button>
            <NotificationCenter />
          </div>
        </div>

        {/* Desktop layout */}
        <div className="hidden md:flex items-center justify-between w-full">
          {/* Left */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500/90 to-indigo-600/90 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.3)] relative overflow-hidden">
                <Cpu className="w-4 h-4 text-white relative z-10" />
                <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_30%,rgba(255,255,255,0.15)_50%,transparent_70%)] animate-tilt-shimmer" />
              </div>
              <span className="text-xs font-mono font-bold text-zinc-200 tracking-wider">
                MOHAMMED_OS<span className="text-cyan-400 animate-pulse" style={{ animationDuration: '1.5s' }}>_</span>
              </span>
            </div>
            <span className="text-[10px] font-mono text-zinc-600">v3.0.0</span>
          </div>

          {/* Center */}
          <div className={`flex items-center gap-4 px-5 py-1.5 rounded-full border transition-all duration-500 ${
            state.stressActive
              ? 'border-orange-500/40 bg-orange-500/[0.08] shadow-[0_0_30px_rgba(249,115,22,0.15)]'
              : 'border-cyan-500/20 bg-cyan-500/[0.04] shadow-[0_0_20px_rgba(34,211,238,0.08)]'
          }`}>
            <div className="flex items-center gap-2.5">
              <Radio className={`w-4 h-4 ${state.stressActive ? 'text-orange-400 animate-pulse' : 'text-cyan-400'}`} />
              <span className={`w-2 h-2 rounded-full ${state.stressActive ? 'bg-orange-500 animate-ping' : 'bg-green-500'} animate-pulse`} />
            </div>
            <span className={`text-[11px] font-mono font-bold tracking-wider whitespace-nowrap ${
              state.stressActive ? 'text-orange-300' : 'text-zinc-100'
            }`}>
              {state.stressActive ? '⚠ SYSTEM OVERCLOCK ACTIVE' : 'SYSTEM STATUS: AT MAXIMUM EFFICIENCY'}
            </span>
            {!state.stressActive && <WaveBars />}
          </div>

          {/* Benchmark Button */}
          <button
            onClick={handleBenchmark}
            disabled={state.benchmarkActive}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-mono font-bold border transition-all duration-300 ${
              state.benchmarkActive
                ? 'border-orange-500/60 bg-orange-500/20 text-orange-300 shadow-[0_0_30px_rgba(249,115,22,0.4)] animate-pulse scale-105'
                : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300 hover:shadow-[0_0_25px_rgba(34,211,238,0.25)] hover:border-cyan-500/60 hover:scale-105 hover:bg-cyan-500/15'
            }`}
          >
            <Gauge className={`w-3 h-3 ${state.benchmarkActive ? 'animate-spin' : ''}`} />
            {state.benchmarkActive ? '⚡ BENCHMARKING...' : '[ENGAGE BENCHMARK]'}
          </button>

          {/* Right */}
          <div className="flex items-center gap-1.5 md:gap-2.5 text-[10px] font-mono text-zinc-500">
            {/* CV Download — always visible, green glow */}
            <button
              onClick={downloadCv}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-mono font-bold tracking-wider
                border transition-all duration-300
                ${cvClicked
                  ? 'border-green-500/20 bg-green-500/5 text-green-400/70'
                  : 'border-green-500/50 bg-green-500/15 text-green-300 shadow-[0_0_12px_rgba(74,222,128,0.25)] hover:shadow-[0_0_24px_rgba(74,222,128,0.5)] hover:bg-green-500/20 animate-pulse'
                }`}
              title="Download CV / Resume"
            >
              📄 <span className="hidden xl:inline">Download CV</span>
            </button>

            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/[0.03] border border-white/[0.04]">
              <Activity className="w-3 h-3 text-zinc-600" />
              <span className={`font-bold tabular-nums ${fps >= 59 ? 'text-green-400' : fps >= 55 ? 'text-orange-400' : 'text-red-400'}`}>
                {fps}
              </span>
              <span className="text-zinc-700">FPS</span>
            </span>

            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/[0.03] border border-white/[0.04]">
              <Zap className="w-3 h-3 text-zinc-600" />
              <span className={`font-bold tabular-nums ${state.stressActive ? 'text-orange-400 animate-pulse' : 'text-cyan-400'}`}>
                {ping.toFixed(1)}
              </span>
              <span className="text-zinc-700">ms</span>
            </span>

            <MetricRing value={state.cpuLoad} label="CPU" color="#22d3ee" icon={null} stress={state.stressActive} />
            <MetricRing value={state.ramUsage} label="RAM" color="#f97316" icon={null} stress={state.stressActive} />

            <NotificationCenter />

            <span className={`text-zinc-400 tabular-nums text-[11px] font-mono ${state.stressActive ? 'animate-pulse' : ''}`}>{time}</span>

            {/* Sound-reactive waveform */}
            <div className="flex items-center gap-0.5">
              {[2, 4, 3, 5, 3, 4, 2].map((h, i) => (
                <div key={i} className="w-[2px] rounded-full bg-cyan-500/40" style={{
                  height: `${h}px`,
                  transformOrigin: 'bottom',
                  animation: state.audioOn ? `barBreathe ${0.4 + i * 0.12}s ease-in-out infinite` : 'none',
                  animationDelay: `${i * 0.1}s`,
                }} />
              ))}
            </div>

            <button
              onClick={() => dispatch({ type: 'TOGGLE_AUDIO' })}
              className="p-1.5 rounded-lg hover:bg-white/[0.06] transition-all border border-transparent hover:border-white/[0.08] group relative"
              title={state.audioOn ? 'Mute sounds' : 'Enable sounds'}
            >
              {state.audioOn
                ? <Volume2 className="w-3.5 h-3.5 text-cyan-400 group-hover:text-cyan-300 transition-colors audio-pulse" />
                : <VolumeX className="w-3.5 h-3.5 text-zinc-600" />}
            </button>
          </div>
        </div>
      </header>

      <style>{`
        @keyframes hologramIn {
          from { opacity: 0; transform: scale(0.8) translateY(20px); filter: blur(4px); }
          to { opacity: 1; transform: scale(1) translateY(0); filter: blur(0); }
        }
        @keyframes barBreathe {
          0%, 100% { transform: scaleY(0.6); opacity: 0.3; }
          50% { transform: scaleY(1.8); opacity: 0.8; }
        }
        .audio-pulse {
          animation: audioPulse 2s ease-in-out infinite;
        }
        @keyframes audioPulse {
          0%, 100% { opacity: 1; filter: brightness(1); }
          50% { opacity: 0.6; filter: brightness(1.4); }
        }
      `}</style>
    </>
  )
}
