import { useState, useEffect, useRef, useMemo } from 'react'
import { Sun, Cloud, CloudRain, CloudSnow, Wind, CloudLightning, ChevronDown, ExternalLink } from 'lucide-react'

type WeatherState = 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy' | 'windy'

interface WeatherConfig {
  label: string
  icon: typeof Sun
  temp: number
  bg: string
  glow: string
  emoji: string
}

const weatherConfigs: Record<WeatherState, WeatherConfig> = {
  sunny:  { label: 'Sunny', icon: Sun, temp: 32, bg: 'from-amber-500/20 via-orange-500/10 to-cyan-900/40', glow: 'rgba(251,191,36,0.2)', emoji: '☀️' },
  cloudy: { label: 'Cloudy', icon: Cloud, temp: 18, bg: 'from-zinc-500/20 via-slate-500/10 to-cyan-900/40', glow: 'rgba(161,161,170,0.15)', emoji: '☁️' },
  rainy:  { label: 'Rainy', icon: CloudRain, temp: 12, bg: 'from-blue-600/20 via-sky-500/10 to-cyan-900/40', glow: 'rgba(56,189,248,0.2)', emoji: '🌧️' },
  stormy: { label: 'Stormy', icon: CloudLightning, temp: 8, bg: 'from-purple-700/20 via-slate-800/20 to-cyan-900/40', glow: 'rgba(139,92,246,0.25)', emoji: '⛈️' },
  snowy:  { label: 'Snowy', icon: CloudSnow, temp: -2, bg: 'from-white/10 via-sky-100/5 to-cyan-900/40', glow: 'rgba(255,255,255,0.2)', emoji: '❄️' },
  windy:  { label: 'Windy', icon: Wind, temp: 15, bg: 'from-teal-500/15 via-emerald-500/10 to-cyan-900/40', glow: 'rgba(45,212,191,0.15)', emoji: '🌬️' },
}

function generateHourly(base: number): { hour: string; temp: number; precip: number }[] {
  return Array.from({ length: 24 }, (_, i) => ({
    hour: `${i.toString().padStart(2, '0')}:00`,
    temp: base + Math.sin((i / 24) * Math.PI * 2) * 6 + (Math.random() - 0.5) * 3,
    precip: Math.max(0, Math.random() * (i > 10 && i < 18 ? 60 : 20)),
  }))
}

function generateDaily(): { day: string; high: number; low: number; icon: string }[] {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const icons = ['☀️', '⛅', '🌧️', '☀️', '🌤️', '❄️', '🌧️']
  return days.map((d, i) => ({
    day: d,
    high: 20 + Math.sin(i * 1.2) * 10 + Math.random() * 5,
    low: 10 + Math.sin(i * 1.2) * 8 + Math.random() * 3,
    icon: icons[i],
  }))
}

export default function WeatherVite({ onLog }: { onLog?: (msg: string) => void }) {
  const [weather, setWeather] = useState<WeatherState>('sunny')
  const [showSelector, setShowSelector] = useState(false)
  const hourlyRef = useRef<HTMLCanvasElement>(null)
  const config = weatherConfigs[weather]
  const hourly = useMemo(() => generateHourly(config.temp), [config.temp])
  const daily = useMemo(() => generateDaily(), [weather])

  useEffect(() => {
    onLog?.('Weather_Vite: Initialized — Dynamic weather engine online')
  }, [])

  // Redraw hourly chart
  useEffect(() => {
    const c = hourlyRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const w = c.width, h = c.height
    ctx.clearRect(0, 0, w, h)

    const temps = hourly.map(h => h.temp)
    const max = Math.max(...temps), min = Math.min(...temps)
    const range = max - min || 1

    const grad = ctx.createLinearGradient(0, 0, w, 0)
    grad.addColorStop(0, 'rgba(251,191,36,0.3)')
    grad.addColorStop(0.5, 'rgba(34,211,238,0.3)')
    grad.addColorStop(1, 'rgba(56,189,248,0.3)')
    ctx.strokeStyle = grad
    ctx.lineWidth = 2
    ctx.beginPath()
    temps.forEach((t, i) => {
      const x = (i / (temps.length - 1)) * w
      const y = h - ((t - min) / range) * (h - 20) - 10
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()

    // Precip bars
    hourly.forEach((item, i) => {
      if (item.precip > 10) {
        const x = (i / (hourly.length - 1)) * w
        const bh = (item.precip / 60) * 30
        ctx.fillStyle = 'rgba(56,189,248,0.2)'
        ctx.fillRect(x - 3, c.height - 10 - bh, 6, bh)
      }
    })

    // Dots
    temps.forEach((t, i) => {
      const x = (i / (temps.length - 1)) * w
      const y = h - ((t - min) / range) * (h - 20) - 10
      ctx.beginPath()
      ctx.arc(x, y, 2.5, 0, Math.PI * 2)
      ctx.fillStyle = i % 4 === 0 ? 'rgba(251,191,36,0.9)' : 'rgba(34,211,238,0.6)'
      ctx.fill()
    })
  }, [hourly, weather])

  const selectWeather = (w: WeatherState) => {
    setWeather(w)
    onLog?.(`Weather_Vite: Switched to ${weatherConfigs[w].label}`)
    setShowSelector(false)
  }

  const Icon = config.icon

  return (
    <div className="h-full flex flex-col">
      <div className={`flex-1 flex flex-col bg-gradient-to-br ${config.bg} transition-all duration-700`}
        style={{ boxShadow: `inset 0 0 100px ${config.glow}` }}>
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Weather Forecast</span>
          <div className="relative">
            <button
              onClick={() => setShowSelector(v => !v)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-mono bg-white/[0.06] border border-white/[0.08] text-zinc-300 hover:bg-white/[0.08] transition-all"
            >
              <span>{config.emoji}</span>
              <span>{config.label}</span>
              <ChevronDown className="w-3 h-3 text-zinc-600" />
            </button>
            {showSelector && (
              <div className="absolute top-full right-0 mt-1 rounded-lg border border-white/[0.08] bg-[#02040a]/95 backdrop-blur-2xl shadow-2xl overflow-hidden z-10">
                {(Object.entries(weatherConfigs) as [WeatherState, WeatherConfig][]).map(([key, cfg]) => (
                  <button
                    key={key}
                    onClick={() => selectWeather(key)}
                    className={`flex items-center gap-2 w-full px-3 py-1.5 text-[10px] font-mono transition-all ${
                      weather === key ? 'text-cyan-300 bg-cyan-500/10' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span>{cfg.emoji}</span>
                    <span>{cfg.label}</span>
                    <span className="ml-auto text-zinc-700">{cfg.temp}°C</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Current weather */}
        <div className="flex flex-col items-center py-6">
          <Icon className="w-14 h-14 text-zinc-200 mb-2 transition-all duration-500" style={{
            filter: `drop-shadow(0 0 20px ${config.glow})`,
          }} />
          <p className="text-4xl font-mono font-bold text-zinc-100">{config.temp}°C</p>
          <p className="text-[11px] font-mono text-zinc-500 mt-1">{config.label} · Feels like {config.temp - 2}°C</p>
        </div>

        {/* 24-hour chart */}
        <div className="px-4 mb-3">
          <p className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider mb-1.5">24-Hour Forecast</p>
          <div className="rounded-xl border border-white/[0.06] bg-black/20 p-2">
            <canvas ref={hourlyRef} width={500} height={120} className="w-full h-24" />
          </div>
        </div>

        {/* 7-day */}
        <div className="px-4 mb-3">
          <p className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider mb-1.5">7-Day Forecast</p>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
            {daily.map(d => (
              <div key={d.day} className="flex flex-col items-center p-2 rounded-lg bg-black/20 border border-white/[0.04]">
                <span className="text-[9px] font-mono text-zinc-600">{d.day}</span>
                <span className="text-lg my-1">{d.icon}</span>
                <span className="text-[9px] font-mono text-zinc-300">{Math.round(d.high)}°</span>
                <span className="text-[8px] font-mono text-zinc-700">{Math.round(d.low)}°</span>
              </div>
            ))}
          </div>
        </div>

        {/* Performance badge */}
        <div className="mt-auto px-4 py-3 border-t border-white/[0.06]">
          <div className="flex items-center gap-2 justify-center">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
            <span className="text-[9px] font-mono text-green-400/80">
              Booted via Vite App | Ultra High Performance / Minimal Load Time
            </span>
          </div>
          <a
            href="https://weather-app-five-khaki-28.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 mt-2 py-1.5 rounded text-[9px] font-mono text-green-500/40 hover:text-green-300 hover:bg-green-500/[0.04] transition-all"
          >
            <ExternalLink className="w-2.5 h-2.5" />
            Live Demo — weather-app-five-khaki-28.vercel.app
          </a>
        </div>
      </div>
    </div>
  )
}
