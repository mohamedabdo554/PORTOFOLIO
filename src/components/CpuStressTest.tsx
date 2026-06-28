import { useState, useRef, useEffect } from 'react'
import { AlertTriangle, Thermometer, Fan, Gauge, Activity } from 'lucide-react'

export default function CpuStressTest({
  onCommand,
  onStressChange,
}: {
  onCommand?: (cmd: string) => void
  onStressChange?: (active: boolean) => void
}) {
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [responseMs, setResponseMs] = useState(12)
  const [logs, setLogs] = useState<string[]>([])
  const [fanSpeed, setFanSpeed] = useState(1200)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  const startStress = () => {
    if (running) return
    setRunning(true)
    onStressChange?.(true)
    setProgress(0)
    setLogs([])
    setFanSpeed(1200)
    onCommand?.('STRESS_TEST')

    const logLines = [
      '[INIT] Overclock profile loaded — 5.8 GHz target',
      '[SEND] Sending 10,000 concurrent requests...',
      '[CPU] Core voltage increased to 1.45V',
      '[CPU] Thermal throttle disabled — max performance',
      '[DB] PostgreSQL index optimization active',
      '[MEM] RAM latency reduced to 38ns',
      '[BENCH] Running hybrid stress suite...',
      '[SEND] Load balancing across 12 worker threads',
      '[TEMP] Package temp: 72°C ... 81°C ... 89°C',
      '[FAN] PWM ramp: 40% → 70% → 100%',
      '[PWR] Power draw: 95W → 145W → 210W',
      '[BENCH] FPU throughput: 482 GFLOPS',
      '[SEND] 10,000 requests completed — 0 dropped',
      '[SUCCESS] Response time sustained at 4ms',
      '[RESULT] Architecture benchmark — STABLE',
    ]

    let step = 0
    let prog = 0

    intervalRef.current = setInterval(() => {
      prog += Math.random() * 8 + 3
      if (prog >= 100) {
        prog = 100
        if (intervalRef.current) clearInterval(intervalRef.current)
      }
      setProgress(Math.min(100, Math.floor(prog)))
      setFanSpeed(Math.floor(1200 + (prog / 100) * 3800))
      setResponseMs(Math.max(4, 12 - Math.floor((prog / 100) * 8)))

      if (step < logLines.length) {
        setTimeout(() => {
          setLogs(prev => [...prev, logLines[step]])
          step++
        }, step * 150)
      }

      if (prog >= 100 && step >= logLines.length) {
        setTimeout(() => {
          setRunning(false)
          onStressChange?.(false)
        }, 1200)
      }
    }, 180)
  }

  return (
    <div className="h-full flex flex-col p-3">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-orange-400" />
          <span className="text-xs font-mono text-zinc-300 font-semibold">CPU Overclock Architecture</span>
        </div>
        {!running ? (
          <button
            onClick={startStress}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-[10px] font-mono bg-gradient-to-r from-orange-600 to-amber-500 text-white hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] transition-all animate-neon-pulse"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Execute Stress Test
          </button>
        ) : (
          <span className="flex items-center gap-1.5 text-[10px] font-mono text-orange-400 animate-pulse">
            <Activity className="w-3.5 h-3.5" />
            STRESS TEST ACTIVE
          </span>
        )}
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="p-2.5 rounded-lg border border-white/[0.04] bg-white/[0.02]">
          <div className="flex items-center gap-1 mb-1">
            <Gauge className="w-3 h-3 text-orange-400" />
            <span className="text-[10px] font-mono text-zinc-600">Response</span>
          </div>
          <span className={`text-lg font-mono font-bold ${responseMs <= 4 ? 'text-green-400' : 'text-orange-400'}`}>{responseMs}ms</span>
        </div>
        <div className="p-2.5 rounded-lg border border-white/[0.04] bg-white/[0.02]">
          <div className="flex items-center gap-1 mb-1">
            <Thermometer className="w-3 h-3 text-red-400" />
            <span className="text-[10px] font-mono text-zinc-600">Thermal</span>
          </div>
          <span className={`text-lg font-mono font-bold ${progress > 60 ? 'text-red-400' : 'text-zinc-300'}`}>{Math.floor(progress * 0.85 + 28)}°C</span>
        </div>
        <div className="p-2.5 rounded-lg border border-white/[0.04] bg-white/[0.02]">
          <div className="flex items-center gap-1 mb-1">
            <Fan className="w-3 h-3 text-cyan-400" />
            <span className="text-[10px] font-mono text-zinc-600">Fan</span>
          </div>
          <span className="text-lg font-mono font-bold text-cyan-400">{Math.floor(fanSpeed / 100) / 10}k RPM</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-mono text-zinc-600">System Load</span>
          <span className="text-[10px] font-mono text-orange-400">{progress}%</span>
        </div>
        <div className="h-2 rounded-full bg-zinc-900 overflow-hidden border border-white/[0.04]">
          <div
            className="h-full bg-gradient-to-r from-orange-500 via-red-500 to-orange-400 transition-all duration-150 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Log */}
      <div className="flex-1 rounded-lg border border-white/[0.04] bg-black/30 p-2 overflow-y-auto scrollbar-thin">
        {logs.length === 0 && !running && (
          <div className="flex items-center justify-center h-full text-[10px] font-mono text-zinc-700">
            Press "Execute Stress Test" to benchmark Mohammed's architecture
          </div>
        )}
        {logs.map((log, i) => (
          <div key={i} className="text-[10px] font-mono leading-relaxed">
            <span className={
              log.startsWith('[SUCCESS]') ? 'text-green-400' :
              log.startsWith('[BENCH]') ? 'text-cyan-400/80' :
              log.startsWith('[SEND]') ? 'text-orange-400/80' :
              log.startsWith('[TEMP]') ? 'text-red-400/80' :
              log.startsWith('[RESULT]') ? 'text-green-400' :
              'text-zinc-500'
            }>
              {log}
            </span>
          </div>
        ))}
        {running && <span className="inline-block w-1.5 h-3 bg-orange-400 animate-pulse ml-1" />}
      </div>
    </div>
  )
}
