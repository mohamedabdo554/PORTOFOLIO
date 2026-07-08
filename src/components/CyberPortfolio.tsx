import { useState, useCallback, useEffect, useRef } from 'react'
import BootScreen from './BootScreen'

import MatrixGrid from './MatrixGrid'
import CodeRain from './CodeRain'
import TopBar from './TopBar'
import Desktop from './Desktop'
import Taskbar from './Taskbar'

import { StoreProvider, useStoreSelector, useDispatch } from '../lib/store'
import { useAudio, startHum, stopHum } from './AudioManager'
import type { SoundType } from './AudioManager'
import { useKeyboard } from '../hooks/useKeyboard'
import { LS_VISITED, SS_BOOT_LOGGED, SS_BOOT_TIME } from '../lib/constants'

function CyberPortfolioInner() {
  const phase = useStoreSelector(s => s.phase)
  const stressActive = useStoreSelector(s => s.stressActive)
  const cpuLoad = useStoreSelector(s => s.cpuLoad)
  const ramUsage = useStoreSelector(s => s.ramUsage)
  const audioOn = useStoreSelector(s => s.audioOn)
  const matrixMode = useStoreSelector(s => s.matrixMode)
  const dispatch = useDispatch()
  const play = useAudio(audioOn)
  const spikeTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const prevMatrix = useRef(false)
  useKeyboard()

  // Mark boot time for uptime command
  useEffect(() => {
    sessionStorage.setItem(SS_BOOT_TIME, String(Date.now()))
  }, [])

  // Natural decay for cpu/ram metrics
  const cpuRef = useRef(cpuLoad)
  const ramRef = useRef(ramUsage)
  cpuRef.current = cpuLoad
  ramRef.current = ramUsage

  useEffect(() => {
    if (phase !== 'main') return
    spikeTimer.current = setInterval(() => {
      if (document.hidden) return
      const cpuTarget = stressActive ? 60 + Math.random() * 30 : 10 + Math.random() * 15
      const ramTarget = stressActive ? 70 + Math.random() * 20 : 40 + Math.random() * 20
      const cpu = cpuRef.current + (cpuTarget - cpuRef.current) * 0.08
      const ram = ramRef.current + (ramTarget - ramRef.current) * 0.06
      dispatch({ type: 'SET_METRICS', cpu: Math.round(cpu * 10) / 10, ram: Math.round(ram * 10) / 10 })
    }, 500)
    return () => { if (spikeTimer.current !== null) clearInterval(spikeTimer.current) }
  }, [dispatch, stressActive, phase])

  // Stress screen flash
  const [stressFlash, setStressFlash] = useState(false)
  useEffect(() => {
    if (!stressActive) return
    const flashInterval = setInterval(() => {
      setStressFlash(true)
      setTimeout(() => setStressFlash(false), 100)
    }, 800)
    return () => {
      clearInterval(flashInterval)
      setStressFlash(false)
    }
  }, [stressActive])

  // Click ripple
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([])
  const rippledownRef = useRef(0)
  useEffect(() => {
    if (phase !== 'main') return
    const handler = (e: MouseEvent) => {
      const id = Date.now() + (rippledownRef.current++)
      setRipples(prev => [...prev.slice(-8), { x: e.clientX, y: e.clientY, id }])
      setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 800)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [phase])

  // Boot log sequence on first main phase entry
  useEffect(() => {
    if (phase !== 'main') return
    localStorage.setItem(LS_VISITED, '1')
    if (sessionStorage.getItem(SS_BOOT_LOGGED)) return
    sessionStorage.setItem(SS_BOOT_LOGGED, '1')
    const msgs = [
      'SYS: Power-on self-test passed (0.34s)',
      'KERNEL: Loading mos-kernel v3.0.0... OK',
      'MEM: 64GB detected — ECC enabled',
      'NET: Interface mos0 — link up at 1Gbps',
      'GPU: Pipeline initialized — 3D accel ready',
      'AUDIO: Subsystem ready — hum generator active',
      'CRYPTO: HSM initialized — entropy pool full',
      'SHELL: Command interpreter ready',
      'SENSORS: Telemetry online — 47 pts/sec',
      'SYS: Boot complete — entering user session',
    ]
    const bootTimers = msgs.map((msg, i) =>
      setTimeout(() => dispatch({ type: 'ADD_NOTIFICATION', msg, notificationType: 'info' }), 600 + i * 350)
    )
    return () => bootTimers.forEach(clearTimeout)
  }, [phase, dispatch])

  // Hologram error modal
  const [hologramError, setHologramError] = useState<{msg: string; code: string} | null>(null)
  const showError = useCallback((msg: string, code: string) => {
    setHologramError({ msg, code })
    setTimeout(() => setHologramError(null), 3000)
  }, [])

  // Auto-random system warning every 2-3min for ambiance
  useEffect(() => {
    if (phase !== 'main') return
    const t = setInterval(() => {
      if (Math.random() < 0.35) {
        const msgs = [
          'PACKET: 0.03% loss on interface mos0',
          'CLOCK: 0.7ms drift, synchronizing...',
          'CACHE: L2 miss rate at 4.2%',
          'NET: 1.2ms jitter on peer node',
          'ECC: Single-bit error corrected',
        ]
        showError(msgs[Math.floor(Math.random() * msgs.length)], 'SYS_WARN')
      }
    }, 120000)
    return () => clearInterval(t)
  }, [phase, showError])

  // Reactive desktop grid — opacity follows CPU load
  const gridRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (!gridRef.current) gridRef.current = document.querySelector('.grid-overlay') as HTMLElement | null
    if (gridRef.current) gridRef.current.style.opacity = String(0.5 + cpuLoad * 0.006)
  }, [cpuLoad])

  // Idle timer — 30s inactivity → idle screensaver mode
  useEffect(() => {
    if (phase !== 'main') return
    let timer = setTimeout(() => dispatch({ type: 'SET_IDLE', v: true }), 30000)
    const onActivity = () => {
      dispatch({ type: 'SET_IDLE', v: false })
      clearTimeout(timer)
      timer = setTimeout(() => dispatch({ type: 'SET_IDLE', v: true }), 30000)
    }
    document.addEventListener('mousemove', onActivity, { passive: true })
    document.addEventListener('touchstart', onActivity, { passive: true })
    return () => {
      clearTimeout(timer)
      document.removeEventListener('mousemove', onActivity)
      document.removeEventListener('touchstart', onActivity)
    }
  }, [phase, dispatch])

  // Ambient digital hum (starts when desktop is loaded)
  useEffect(() => {
    if (phase !== 'main') return
    startHum()
    return () => stopHum()
  }, [phase])

  // Console easter egg for devs who open DevTools
  useEffect(() => {
    if (phase !== 'main') return
    console.log('%c⚡ MOHAMMED_OS v3.0.0', 'color:#22d3ee;font-size:16px;font-weight:bold;')
    console.log('%c> system.identity === "SENIOR_FULL_STACK_ENGINEER"', 'color:#c084fc;font-size:11px;')
    console.log('%c> system.status: "AT MAXIMUM EFFICIENCY"', 'color:#4ade80;font-size:11px;')
    console.log('%c🔒 SYSTEM ACCESS: GRANTED', 'color:#22d3ee;font-size:9px;')
  }, [phase])

  // Auto-system notifications every 45-60s
  const sysMessages = useRef([
    'UPLINK: SECURE — AES-256-GCM encryption active',
    'NODE: 4 ONLINE — Mesh network topology stable',
    'CACHE: L1/L2/L3 — Throughput nominal at 99.7%',
    'THERMAL: 42°C — Core temperature within safe envelope',
    'CLOCK: SYNCHRONIZED — NTP stratum 2, offset &lt;1ms',
    'MEMORY: 48GB — 42% utilization across 4 DIMMs',
    'NETWORK: 1Gbps — Full duplex, zero packet loss',
    'STORAGE: NVMe — Read 3500MB/s, Write 2800MB/s',
    'FAN: 2200 RPM — Airflow 42 CFM, static pressure nominal',
    'POWER: 650W — 54% load, 80+ Gold efficiency',
  ])
  useEffect(() => {
    if (phase !== 'main') return
    const schedule = () => {
      const delay = 40000 + Math.random() * 30000
      return setTimeout(() => {
        if (!document.hidden) {
          const msg = sysMessages.current[Math.floor(Math.random() * sysMessages.current.length)]
          dispatch({ type: 'ADD_NOTIFICATION', msg, notificationType: 'info' })
        }
        schedule()
      }, delay)
    }
    const t = schedule()
    return () => clearTimeout(t)
  }, [phase, dispatch])

  // Global tactile click on any button/interactive element
  useEffect(() => {
    if (phase !== 'main') return
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('button, a, [role="button"], .cursor-magnet')) {
        play('click')
      }
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [phase, play])

  // Matrix mode → restored sound transition
  useEffect(() => {
    if (prevMatrix.current && !matrixMode) {
      setTimeout(() => play('restored'), 200)
    }
    prevMatrix.current = matrixMode
  }, [matrixMode, play])

  // Matrix mode flash overlay
  const [matrixFlash, setMatrixFlash] = useState(false)
  useEffect(() => {
    if (!matrixMode) return
    setMatrixFlash(true)
    const t = setTimeout(() => setMatrixFlash(false), 600)
    return () => clearTimeout(t)
  }, [matrixMode])

  const handleCommand = useCallback((cmd: string) => {
    const soundMap: Record<string, SoundType> = {
      TRANSMIT_ORDER: 'transmit',
      STRESS_TEST: 'alert',
      CONTACT_SUBMIT: 'success',
      VIEW_SKILLS: 'scan',
    }
    if (!soundMap[cmd]) {
      showError(`UNKNOWN CMD: ${cmd}`, 'ERR_CMD_404')
    }
    play(soundMap[cmd] || 'click')
    dispatch({ type: 'SPIKE_SYSTEM' })
  }, [play, dispatch, showError])

  if (phase === 'boot') {
    return <BootScreen onComplete={() => { play('powerup'); dispatch({ type: 'SET_PHASE', phase: 'main' }) }} />
  }

  return (
    <div className={`h-[100dvh] w-screen overflow-hidden bg-[#02040a] text-zinc-100 flex flex-col relative transition-all duration-500 ${
      stressFlash ? 'brightness-110 saturate-150' : ''
    }`}>
      {/* CRT Scanline burn-in overlay */}
      <div className="crt-overlay" />

      {/* Matrix mode flash */}
      {matrixFlash && <div className="fixed inset-0 pointer-events-none z-[60] animate-matrix-flash" />}

      {/* Stress border glow */}
      {stressActive && (
        <div className="fixed inset-0 pointer-events-none z-30 border-[3px] border-orange-500/20 animate-pulse" style={{ animationDuration: '0.8s' }} />
      )}

      {/* Full background layer with fixed image */}
      <div className="fixed inset-0 pointer-events-none" style={{
        zIndex: 0,
        backgroundImage: `
          radial-gradient(ellipse at 20% 50%, rgba(34,211,238,0.03) 0%, transparent 50%),
          radial-gradient(ellipse at 80% 20%, rgba(249,115,22,0.02) 0%, transparent 50%),
          radial-gradient(ellipse at 50% 80%, rgba(192,132,252,0.02) 0%, transparent 50%)
        `,
      }} />
      {/* Ambient hue shift + mesh gradient background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0, animation: 'bgHueShift 1800s linear infinite' }}>
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-cyan-500/10 blur-[120px] animate-float-orb" />
        <div className="absolute top-1/3 -right-32 w-[400px] h-[400px] rounded-full bg-orange-500/10 blur-[120px] animate-float-orb animation-delay-2000" />
        <div className="absolute -bottom-32 left-1/4 w-[450px] h-[450px] rounded-full bg-fuchsia-500/10 blur-[120px] animate-float-orb animation-delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-indigo-600/8 blur-[150px] animate-float-orb" />
      </div>
      {/* Digital grid */}
      <div className="fixed inset-0 pointer-events-none grid-overlay" style={{ zIndex: 0 }} />
      {/* Pulsing edge glow */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0, boxShadow: 'inset 0 0 100px rgba(34,211,238,0.02)', animation: 'edgePulse 8s ease-in-out infinite' }} />
      {/* CRT scanline overlay — always visible at 5% */}
      <div className="fixed inset-0 pointer-events-none z-[1] opacity-[0.05]" style={{
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(34,211,238,0.06) 2px, rgba(34,211,238,0.06) 4px)',
        backgroundSize: '100% 4px',
      }} />
      {/* Stress scan lines */}
      {stressActive && (
        <div className="fixed inset-0 pointer-events-none z-0 opacity-30" style={{
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(249,115,22,0.1) 0px, transparent 2px, transparent 4px)',
          backgroundSize: '100% 4px',
          animation: 'scanline 0.15s linear infinite',
        }} />
      )}
      {/* Hologram error modal */}
      {hologramError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="bg-cyan-900/10 backdrop-blur-md border border-cyan-400/20 rounded-lg px-6 py-4 text-center" style={{
            animation: 'holoFade 3s ease-in-out forwards',
            boxShadow: '0 0 30px rgba(34,211,238,0.1)',
          }}>
            <div className="text-[#22d3ee] font-mono text-sm mb-1">⚠ {hologramError.code}</div>
            <div className="text-zinc-300 font-mono text-xs">{hologramError.msg}</div>
          </div>
        </div>
      )}
      <CodeRain />
      <MatrixGrid />
      <TopBar />
      <Desktop onCommand={handleCommand} />
      <Taskbar />
      <div className="relative z-10 h-[2px] bg-gradient-to-r from-cyan-500/40 via-orange-500/40 to-fuchsia-500/40 shrink-0" />

      {/* Click ripples */}
      {ripples.map(r => (
        <div key={r.id} className="fixed pointer-events-none" style={{
          left: r.x - 15, top: r.y - 15, width: 30, height: 30,
          zIndex: 9998,
          animation: 'clickRipple 0.6s ease-out forwards',
        }}>
          <div className="w-full h-full rounded-full border border-cyan-400/50" style={{
            animation: 'clickRippleInner 0.6s ease-out forwards',
          }} />
        </div>
      ))}

      <style>{`
        @keyframes bgHueShift {
          0% { filter: hue-rotate(0deg); }
          100% { filter: hue-rotate(360deg); }
        }
        @keyframes edgePulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @keyframes clickRipple {
          0% { transform: scale(0.3); opacity: 1; }
          100% { transform: scale(2); opacity: 0; }
        }
        @keyframes clickRippleInner {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes holoFade {
          0% { opacity: 0; transform: scale(0.8) translateY(10px); }
          10% { opacity: 1; transform: scale(1) translateY(0); }
          70% { opacity: 1; transform: scale(1) translateY(0); }
          100% { opacity: 0; transform: scale(0.9) translateY(-10px); }
        }
        /* ── Window keyframes (shared across all Window instances) ── */
        @keyframes throwEntrance {
          0% { transform: translate3d(var(--ox,0), var(--oy,0), 0) scale(0.2) rotate(-15deg); opacity: 0; -webkit-backdrop-filter: blur(50px); backdrop-filter: blur(50px); box-shadow: 0 0 0px rgba(34,211,238,0); }
          12% { -webkit-backdrop-filter: blur(50px); backdrop-filter: blur(50px); }
          18% { -webkit-backdrop-filter: blur(15px); backdrop-filter: blur(15px); }
          50% { transform: translate3d(0,0,0) scale(1.08) rotate(1.5deg); opacity: 1; -webkit-backdrop-filter: blur(15px); backdrop-filter: blur(15px); box-shadow: 0 0 100px rgba(34,211,238,0.22), 0 0 200px rgba(0,0,0,0.5); }
          72% { transform: translate3d(0,0,0) scale(0.97) rotate(-0.4deg); box-shadow: 0 0 40px rgba(34,211,238,0.08), 0 0 80px rgba(0,0,0,0.55); }
          88% { transform: translate3d(0,0,0) scale(1.01) rotate(0.15deg); }
          100% { transform: translate3d(0,0,0) scale(1) rotate(0deg); opacity: 1; -webkit-backdrop-filter: blur(15px); backdrop-filter: blur(15px); box-shadow: 0 0 60px rgba(0,0,0,0.6); }
        }
        @keyframes suckBack {
          0% { transform: translate3d(0,0,0) scale(1) rotate(0deg); opacity: 1; -webkit-backdrop-filter: blur(15px); backdrop-filter: blur(15px); box-shadow: 0 0 60px rgba(0,0,0,0.6); }
          100% { transform: translate3d(var(--ox,0), var(--oy,0), 0) scale(0.2) rotate(15deg); opacity: 0; -webkit-backdrop-filter: blur(5px); backdrop-filter: blur(5px); box-shadow: 0 0 0px rgba(34,211,238,0); }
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
    </div>
  )
}

export default function CyberPortfolio() {
  return (
    <StoreProvider>
      <CyberPortfolioInner />
    </StoreProvider>
  )
}
