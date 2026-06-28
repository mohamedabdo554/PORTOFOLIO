import { useEffect, useState } from 'react'
import type { LogEntry } from '../types'

const templates: { type: LogEntry['type']; template: string }[] = [
  { type: 'info', template: 'Visitor from {loc} initiated secure handshake [{ago}s ago]' },
  { type: 'success', template: 'SECURE بيت الشفاء API encrypted a data payload of {size}MB' },
  { type: 'ping', template: 'Client from {loc} triggered \'Smart Menu\' Sandbox [{ago}s ago]' },
  { type: 'info', template: 'Data packet routed through {loc} — latency {latency}ms' },
  { type: 'alert', template: 'High-load simulation initiated from {loc} [Just now]' },
  { type: 'ping', template: 'Hover event detected — {loc} exploring \'{module}\' [{ago}s ago]' },
  { type: 'success', template: 'Module \'{module}\' compiled in {time}s — {loc} node' },
  { type: 'info', template: 'Database query optimized — index scan reduced 340ms→2ms' },
  { type: 'alert', template: 'CACHE warming triggered from {loc} — {size} entries loaded' },
  { type: 'ping', template: 'WebSocket heartbeat — {loc} node [{ping}ms]' },
  { type: 'success', template: 'Deployment pipeline: {loc} → production [OK]' },
  { type: 'info', template: 'API rate limit: {loc} — 4,287 req/min (below threshold)' },
]

const locations = [
  'Riyadh, SA', 'Berlin, DE', 'Tokyo, JP', 'São Paulo, BR',
  'Sydney, AU', 'Dubai, AE', 'Singapore, SG', 'Toronto, CA',
  'Mumbai, IN', 'Lagos, NG', 'Amsterdam, NL', 'Seoul, KR',
  'London, UK', 'San Francisco, US', 'Cape Town, ZA',
]

const modules = [
  'بيت الشفاء', 'Smart Menu', 'Neural Network', 'Quantum Chat',
  'DevOS Terminal', 'Cyberpunk Dashboard', 'AI Assistant',
  'Blockchain Explorer', 'CPU Architecture',
]

function fill(template: string): string {
  const loc = locations[Math.floor(Math.random() * locations.length)]
  const mod = modules[Math.floor(Math.random() * modules.length)]
  const ago = Math.floor(Math.random() * 30) + 1
  const size = (Math.random() * 8 + 0.5).toFixed(1)
  const latency = Math.floor(Math.random() * 20) + 1
  const ping = Math.floor(Math.random() * 15) + 1
  const time = (Math.random() * 2 + 0.3).toFixed(2)
  return template
    .replaceAll('{loc}', loc)
    .replaceAll('{module}', mod)
    .replaceAll('{ago}', String(ago))
    .replaceAll('{size}', size)
    .replaceAll('{latency}', String(latency))
    .replaceAll('{ping}', String(ping))
    .replaceAll('{time}', time)
}

function generateLog(): LogEntry {
  const tpl = templates[Math.floor(Math.random() * templates.length)]
  return {
    time: new Date().toLocaleTimeString(),
    msg: fill(tpl.template),
    type: tpl.type,
  }
}

export default function LiveFeed() {
  const [logs, setLogs] = useState<LogEntry[]>([])

  useEffect(() => {
    const initial: LogEntry[] = []
    for (let i = 0; i < 8; i++) initial.push(generateLog())
    setLogs(initial)

    const t = setInterval(() => {
      setLogs(prev => [generateLog(), ...prev].slice(0, 40))
    }, 4000)

    return () => clearInterval(t)
  }, [])

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-white/[0.04]">
        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
        <span className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">Live Activity Feed</span>
        <span className="text-[10px] font-mono text-zinc-700 ml-auto">{logs.length} events</span>
      </div>
      <div className="flex-1 overflow-hidden relative">
        <div className="absolute inset-0 overflow-y-auto scrollbar-thin px-3 py-2 space-y-1">
          {logs.map((log, i) => (
            <div
              key={`${log.time}-${i}`}
              className="text-[10px] font-mono leading-relaxed animate-in"
              style={{ animation: 'fadeIn 0.4s ease-out' }}
            >
              <span className="text-zinc-700">[{log.time}]</span>{' '}
              <span className={
                log.type === 'alert' ? 'text-orange-400/80' :
                log.type === 'success' ? 'text-green-500/80' :
                log.type === 'ping' ? 'text-cyan-400/80' :
                'text-zinc-500'
              }>
                {log.msg}
              </span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
