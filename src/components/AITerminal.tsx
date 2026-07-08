import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react'
import { Terminal } from 'lucide-react'
import type { TerminalCmd } from '../types'
import { useStore } from '../lib/store'
import * as vfs from '../lib/filesystem'
import { useTypewriter } from '../hooks/useTypewriter'
import { SS_BOOT_TIME, EVENT_TERMINAL_INPUT } from '../lib/constants'

export interface AITerminalHandle {
  pushSystemLog: (msg: string) => void
}

function TypewriterOutput({ text, onFinish }: { text: string; onFinish: () => void }) {
  const [done, setDone] = useState(false)
  const displayed = useTypewriter(text, 10, () => {
    setDone(true)
    onFinish()
  })
  return (
    <span className="text-green-300">
      {displayed}
      {!done && <span className="inline-block w-1 h-3 bg-green-400 animate-pulse ml-0.5" />}
    </span>
  )
}

const AITerminal = forwardRef<AITerminalHandle, { onCommand?: (cmd: string) => void; onSystemLog?: (msg: string) => void }>(
  function AITerminal({ onCommand, onSystemLog }, ref) {
    const { state, dispatch } = useStore()
    const [history, setHistory] = useState<TerminalCmd[]>([])
    const [systemLogs, setSystemLogs] = useState<string[]>([])
    const [input, setInput] = useState('')
    const [crtFlicker, setCrtFlicker] = useState(false)
    const [typingAbout, setTypingAbout] = useState(false)
    const [typedAbout, setTypedAbout] = useState('')
    const [suggestions, setSuggestions] = useState<string[]>([])
    const [sugIdx, setSugIdx] = useState(0)
    const [cmdHistory, setCmdHistory] = useState<string[]>([])
    const [histIdx, setHistIdx] = useState(-1)
    const [autoScroll, setAutoScroll] = useState(true)
    const endRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const scrollRef = useRef<HTMLDivElement>(null)

    const [visitorCount] = useState(() => {
      try {
        const c = parseInt(localStorage.getItem('mos_visitors') || '847')
        if (!sessionStorage.getItem('mos_counted')) {
          localStorage.setItem('mos_visitors', String(c + 1))
          sessionStorage.setItem('mos_counted', '1')
        }
        return c
      } catch { return 847 }
    })

    useImperativeHandle(ref, () => ({
      pushSystemLog(msg: string) {
        const ts = new Date().toLocaleTimeString()
        setSystemLogs(prev => [`[${ts}] ${msg}`, ...prev].slice(0, 50))
      },
    }))

    // Auto-scroll logic
    useEffect(() => {
      if (autoScroll) {
        endRef.current?.scrollIntoView({ behavior: 'smooth' })
      }
    }, [history, systemLogs, typingAbout, autoScroll])

    // Detect manual scroll
    const handleScroll = () => {
      if (!scrollRef.current) return
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current
      setAutoScroll(scrollHeight - scrollTop - clientHeight < 40)
    }

    const vfsCmds = ['ls', 'cat', 'tree', 'cd', 'pwd', 'neofetch', 'whoami', 'mkdir', 'touch', 'rm']
    const osCmds = ['about', 'skills', 'projects', 'contact', 'clear', 'help', 'matrix', 'cv', 'date', 'uptime', 'history', 'banner', 'uname']
    const allCmds = [...vfsCmds, ...osCmds]

    const processCmd = (cmd: string): string | string[] | null => {
      onCommand?.(`TERMINAL:${cmd}`)
      const trimmed = cmd.trim()
      const lower = trimmed.toLowerCase()
      const parts = trimmed.split(/\s+/)
      const base = parts[0].toLowerCase()
      const args = parts.slice(1).join(' ') || ''

      if (base === 'ls') {
        onSystemLog?.('Listing directory...')
        return vfs.cmdLs(state.vfsCwd, args)
      }

      if (base === 'cat') {
        onSystemLog?.('Reading file...')
        return vfs.cmdCat(state.vfsCwd, args)
      }

      if (base === 'tree') {
        onSystemLog?.('Generating directory tree...')
        return vfs.cmdTree(state.vfsCwd, args)
      }

      if (base === 'pwd') {
        return [vfs.cmdPwd(state.vfsCwd)]
      }

      if (base === 'cd') {
        const result = vfs.cmdCd(state.vfsCwd, args)
        if (result.error) {
          onSystemLog?.(result.error)
          return [result.error]
        }
        dispatch({ type: 'SET_VFS_CWD', cwd: result.cwd })
        onSystemLog?.(`Changed directory to ${result.cwd}`)
        return []
      }

      if (base === 'neofetch') {
        onSystemLog?.('Fetching system info...')
        return vfs.cmdNeofetch()
      }

      if (base === 'whoami') {
        return vfs.cmdWhoami()
      }

      if (base === 'mkdir') {
        onSystemLog?.('Creating directory...')
        return vfs.cmdMkdir(state.vfsCwd, args)
      }

      if (base === 'touch') {
        onSystemLog?.('Creating file...')
        return vfs.cmdTouch(state.vfsCwd, args)
      }

      if (base === 'rm') {
        onSystemLog?.('Removing...')
        return vfs.cmdRm(state.vfsCwd, args)
      }

      if (lower === 'help') {
        onSystemLog?.('Displaying available commands')
        return [
          '━━━  Mohammed OS Terminal v3.0.0  ━━━',
          '',
          '  VFS commands:',
          '    ls [path]     —  List directory',
          '    cat <file>    —  View file contents',
          '    tree [path]   —  Directory tree',
          '    pwd           —  Current directory',
          '    cd <path>     —  Change directory',
          '    neofetch      —  System info',
          '    whoami        —  Current user',
          '    mkdir <name>  —  Create directory',
          '    touch <file>  —  Create/update file',
          '    rm <path>     —  Remove file or directory',
          '',
          '  OS commands:',
          '    about         —  Mohammed\'s profile',
          '    skills        —  Tech proficiencies',
          '    projects      —  Flagship projects',
          '    contact       —  Secure comms',
          '    clear         —  Wipe terminal',
          '    matrix [1-3]  —  Code rain speed',
          '    cv            —  Download CV.pdf',
          '    date          —  Current date/time',
          '    uptime        —  Session uptime',
          '    history       —  Command history',
          '    banner        —  Display splash',
          '    uname         —  System information',
          '',
          '  Easter Egg:',
          '    unlock_matrix —  [CLASSIFIED]',
          '',
          '  Tab for autocomplete, ↑↓ for history.',
          '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
        ]
      }

      if (lower === 'about') {
        onSystemLog?.('Fetching Mohammed\'s career profile...')
        const bio =
`Mohammed — Senior Full-Stack Engineer
─────────────────────────────────────
Specialized in building scalable, real-time architectures,
full-stack systems, and business automation pipelines.

Passionate about converting complex business logic (PRDs)
into high-performance web and mobile applications.

  Core Philosophy:
  "Clean Code, Scalable Architecture, 100% Client Satisfaction."

15+ years of hands-on engineering across the full stack.`
        setTypingAbout(true)
        setTypedAbout(bio)
        return null
      }

      if (lower === 'skills') {
        onSystemLog?.('Running engine proficiency scan...')
        onCommand?.('VIEW_SKILLS')
        return [
          '╔══ SKILL DIAGNOSTIC — ENGINE PROFICIENCY ══╗',
          '',
          '  Backend Engines:',
          '    Laravel (PHP)      ████████████████░  85%',
          '    Node.js            ████████████████░  88%',
          '    RESTful APIs       █████████████████  92%',
          '    Webhooks           ███████████████░░  80%',
          '',
          '  Frontend Interfaces:',
          '    React.js           █████████████████  90%',
          '    TypeScript         ████████████████░  86%',
          '    Vite               ███████████████░░  82%',
          '    Tailwind CSS       ████████████████░  88%',
          '',
          '  Databases & Live Data:',
          '    Supabase           ███████████████░░  78%',
          '    PostgreSQL         ████████████████░  82%',
          '    MySQL              ███████████████░░  76%',
          '    Redis (Caching)    ██████████████░░░  72%',
          '',
          '  Mobile Apps:',
          '    Flutter (Dart)     ██████████████░░░  74%',
          '    Android & iOS      █████████████░░░░  70%',
          '',
          '╚════════════════════════════════════════╝',
        ]
      }

      if (lower === 'projects') {
        onSystemLog?.('Loading project catalogue...')
        return [
          'Flagship Projects:',
          '',
          '  [1] Smart QR Menu Sandbox',
          '      └ Live: https://qrmenu.bytelogs.com',
          '',
          '  [2] E-Commerce Store',
          '      └ Live: https://e-commerce-mauve-psi.vercel.app',
          '',
          '  [3] Crypto Tracker',
          '      └ Live: https://my-old-project-trade.vercel.app',
          '',
          '  [4] Weather Vite',
          '      └ Live: https://weather-app-five-khaki-28.vercel.app',
          '',
          '  [5] VetClinic CRM',
          '      └ Live: https://vet-clinic-psi.vercel.app',
          '',
          '  [6] بيت الشفاء CRM',
          '      └ Live: https://hihya-care.vercel.app',
          '',
          'Launch via Flagship_Projects on the desktop, or open the live URLs.',
        ]
      }

      if (lower === 'contact') {
        onSystemLog?.('Initiating Hyper-Call Protocol...')
        onCommand?.('CONTACT_SUBMIT')
        return [
          'Initiating Hyper-Call Protocol...',
          '────────────────────────────────────',
          '  Secure Uplink: ESTABLISHED',
          '  Encryption:    AES-256-GCM',
          '  Route:         Direct to Mohammed\'s terminal',
          '',
          '  Use the desktop or email:',
          '  mohammed@dev-os.io',
          '',
          '  Est. response queue: ~12 minutes',
        ]
      }

      if (lower === 'matrix' || lower.startsWith('matrix ')) {
        const level = args ? parseInt(args) : 3
        const speed = isNaN(level) || level < 1 ? 1 : Math.min(3, level)
        dispatch({ type: 'SET_CODE_RAIN_SPEED', v: speed })
        onSystemLog?.(`Code rain intensity set to ${speed}x`)
        return [
          `Matrix code rain accelerated to ${speed}x.`,
          speed === 3 ? '⠿ SYSTEM OVERCLOCK — VISUAL BOOST ENABLED' : '',
        ].filter(Boolean)
      }

      if (lower === 'unlock_matrix') {
        onSystemLog?.('⚠️  MATRIX OVERRIDE ACTIVATED — SYSTEM BREACH DETECTED')
        dispatch({ type: 'SET_MATRIX_MODE' })
        setTimeout(() => { dispatch({ type: 'END_MATRIX_MODE' }) }, 5000)
        onCommand?.('MATRIX_ACTIVATE')
        return [
          '╔══ MATRIX OVERRIDE v2.3.1 ══╗',
          '',
          '  Neural interface: HIJACKED.',
          '  Visual cortex: REASSIGNED.',
          '  Code rain density: MAXIMUM.',
          '',
          '  The system will be restored in 5 seconds.',
          '  ───────────────────────────────────',
          '  "Wake up, Mohammed..."',
          '╚════════════════════════════════╝',
        ]
      }

      if (lower === 'cv') {
        onSystemLog?.('Initiating CV download...')
        const a = document.createElement('a')
        a.href = '/CV.pdf'
        a.download = 'CV.pdf'
        a.click()
        return ['CV download initiated — CV.pdf']
      }

      if (lower === 'clear') {
        onSystemLog?.('Wiping terminal buffer...')
        setCrtFlicker(true)
        setTimeout(() => {
          setHistory([])
          setSystemLogs([])
          setTypedAbout('')
          setTypingAbout(false)
          setCrtFlicker(false)
        }, 350)
        return []
      }

      if (lower === 'date') {
        return [`${new Date().toLocaleString()} — Timezone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`]
      }

      if (lower === 'uptime') {
        // approximate uptime from boot
        const bootKey = sessionStorage.getItem(SS_BOOT_TIME)
        if (bootKey) {
          const elapsed = Math.floor((Date.now() - parseInt(bootKey)) / 1000)
          const h = Math.floor(elapsed / 3600)
          const m = Math.floor((elapsed % 3600) / 60)
          const s = elapsed % 60
          return [`up ${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}, 1 user, load average: ${(state.cpuLoad / 33).toFixed(2)}, ${(state.ramUsage / 40).toFixed(2)}, ${(state.ramUsage / 50).toFixed(2)}`]
        }
        return ['uptime: unable to determine session start']
      }

      if (lower === 'history') {
        if (cmdHistory.length === 0) return ['No commands in history.']
        return cmdHistory.map((c, i) => `  ${(i + 1).toString().padStart(3, ' ')}  ${c}`)
      }

      if (lower === 'banner') {
        return [
          '  ███╗   ███╗ ██████╗ ██╗  ██╗ █████╗ ███╗   ███╗███╗   ███╗███████╗██████╗',
          '  ████╗ ████║██╔═══██╗██║  ██║██╔══██╗████╗ ████║████╗ ████║██╔════╝██╔══██╗',
          '  ██╔████╔██║██║   ██║███████║███████║██╔████╔██║██╔████╔██║█████╗  ██║  ██║',
          '  ██║╚██╔╝██║██║   ██║██╔══██║██╔══██║██║╚██╔╝██║██║╚██╔╝██║██╔══╝  ██║  ██║',
          '  ██║ ╚═╝ ██║╚██████╔╝██║  ██║██║  ██║██║ ╚═╝ ██║██║ ╚═╝ ██║███████╗██████╔╝',
          '  ╚═╝     ╚═╝ ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝     ╚═╝╚═╝     ╚═╝╚══════╝╚═════╝',
          '',
          '  Mohammed OS — Terminal v3.0.0',
          '  "Clean Code, Scalable Architecture, 100% Satisfaction."',
        ]
      }

      if (lower === 'uname') {
        return [
          'OS: Mohammed_Core_OS 2.0.4',
          'Kernel: MOS 6.8.0-react-ts',
          'Arch: x86_64 (WebAssembly optimized)',
          'Shell: MOS-Terminal v3.0.0',
          'DE: MOHAMMED_WM (Wayland compositor)',
        ]
      }

      if (lower === '' || trimmed === '') return ''

      onSystemLog?.(`Unknown command: ${cmd}`)
      return `Command not found: ${cmd}. Type "help" for available commands.`
    }

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      const trimmed = input.trim()
      if (!trimmed) return
      onSystemLog?.(`Executing: ${trimmed}`)
      const output = processCmd(trimmed)
      if (output !== null) {
        setHistory(prev => [...prev, { input: trimmed, output }])
      }
      setCmdHistory(prev => [...prev, trimmed].slice(-50))
      setHistIdx(-1)
      setInput('')
      setSuggestions([])
      setAutoScroll(true)
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault()
        const trimmed = input.trimStart()
        const parts = trimmed.split(/\s+/)
        const partial = parts[parts.length - 1].toLowerCase()

        // If there's a space, autocomplete VFS paths
        if (trimmed.includes(' ')) {
          const cmdBase = parts[0].toLowerCase()
          if (['ls', 'cat', 'cd', 'mkdir', 'touch', 'rm'].includes(cmdBase)) {
            const currentPath = state.vfsCwd
            const node = vfs.findNode(currentPath)
            if (node && node.children) {
              const matches = node.children
                .filter(c => c.name.toLowerCase().startsWith(partial))
                .map(c => c.name + (c.type === 'dir' ? '/' : ''))
              if (matches.length === 0) return
              if (matches.length === 1) {
                const prefix = parts.slice(0, -1).join(' ')
                setInput(prefix + ' ' + matches[0])
                setSuggestions([])
                return
              }
              const nextIdx = (sugIdx + 1) % matches.length
              setSuggestions(matches)
              setSugIdx(nextIdx)
              const prefix = parts.slice(0, -1).join(' ')
              setInput(prefix + ' ' + matches[nextIdx])
              return
            }
          }
          setSuggestions([])
          return
        }

        if (!partial) {
          setSuggestions(allCmds)
          setSugIdx(0)
          return
        }
        const matches = allCmds.filter(c => c.startsWith(partial))
        if (matches.length === 0) return
        if (matches.length === 1) {
          setInput(matches[0])
          setSuggestions([])
          return
        }
        const nextIdx = (sugIdx + 1) % matches.length
        setSuggestions(matches)
        setSugIdx(nextIdx)
        setInput(matches[nextIdx])
      }
      if (e.key === 'Escape') {
        setSuggestions([])
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        if (cmdHistory.length === 0) return
        const nextIdx = histIdx === -1 ? cmdHistory.length - 1 : Math.max(0, histIdx - 1)
        setHistIdx(nextIdx)
        setInput(cmdHistory[nextIdx])
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        if (histIdx === -1) return
        const nextIdx = histIdx + 1
        if (nextIdx >= cmdHistory.length) {
          setHistIdx(-1)
          setInput('')
        } else {
          setHistIdx(nextIdx)
          setInput(cmdHistory[nextIdx])
        }
      }
    }

    const cwdDisplay = state.vfsCwd === '/home/mohammed' ? '~' : state.vfsCwd

    return (
      <div className={`h-full flex flex-col ${crtFlicker ? 'animate-crt opacity-0' : ''}`}>
        <div className="flex items-center gap-2 px-3 py-2 border-b border-white/[0.04] bg-[#0a0a14]">
          <Terminal className="w-3.5 h-3.5 text-green-400" />
          <span className="text-[10px] font-mono text-green-500 uppercase tracking-wider">AI Terminal</span>
          <span className="text-[10px] font-mono text-green-500/60 ml-auto tabular-nums mr-2">
            VISITORS: {String(visitorCount).split('').map((d, i) => (
              <span key={i} className="inline-block" style={{ animation: `digitRoll 0.4s ease-out ${i * 0.08}s both` }}>{d}</span>
            ))}
          </span>
          <span className="text-[10px] font-mono text-green-500/70 animate-glow-pulse">● ONLINE</span>
        </div>

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto scrollbar-thin p-3 font-mono text-xs space-y-1 bg-[#02040a]"
        >
          <div className="text-green-700 mb-2 animate-glitch-text hologram-text">
            Mohammed OS Terminal v3.0.0 — Type <span className="text-green-400">help</span>
          </div>

          {systemLogs.map((log, i) => (
            <div key={`sys-${i}`} className="text-[10px] text-green-800/80 leading-relaxed" style={{ animation: 'fadeLog 0.3s ease-out' }}>
              {'>'} {log}
            </div>
          ))}

          {history.map((h, i) => (
            <div key={i}>
              <div className="text-green-400">
                <span className="text-green-700">mohammed@dev-os</span>
                <span className="text-green-600">:{cwdDisplay}$ </span>
                {h.input}
              </div>
              <div className="text-green-300/90 whitespace-pre-wrap">
                {Array.isArray(h.output) ? h.output.map((l, j) => <div key={j}>{l}</div>) : <div>{h.output}</div>}
              </div>
            </div>
          ))}

          {typingAbout && (
            <div>
              <div className="text-green-400">
                <span className="text-green-700">mohammed@dev-os</span>
                <span className="text-green-600">:{cwdDisplay}$ </span>about
              </div>
              <div className="text-green-300/90 whitespace-pre-wrap">
                <TypewriterOutput
                  text={typedAbout}
                  onFinish={() => {
                    setTypingAbout(prev => {
                      if (!prev) return prev
                      setHistory(h => [...h, { input: 'about', output: typedAbout.split('\n') }])
                      setTypedAbout('')
                      return false
                    })
                  }}
                />
              </div>
            </div>
          )}

          {suggestions.length > 1 && (
            <div className="flex gap-1.5 flex-wrap pt-1">
              {suggestions.map((s, i) => (
                <span
                  key={s}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono cursor-pointer ${
                    i === sugIdx ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'text-green-800 hover:text-green-600'
                  }`}
                  onClick={() => { setInput(s); setSuggestions([]); inputRef.current?.focus() }}
                >
                  {s}
                </span>
              ))}
            </div>
          )}

          <div ref={endRef} />
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2 px-3 py-2 border-t border-white/[0.04] bg-[#0a0a14]">
          <span className="text-[10px] font-mono text-green-500/80 shrink-0 whitespace-nowrap">mohammed@dev-os:{cwdDisplay}$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => { setInput(e.target.value); setSuggestions([]); window.dispatchEvent(new Event(EVENT_TERMINAL_INPUT)) }}
            onKeyDown={handleKeyDown}
            autoFocus
            className="flex-1 bg-transparent border-none outline-none text-[10px] font-mono text-green-300 placeholder-green-800"
            placeholder="Type a command..."
          />
          <span className="text-green-400 animate-pulse font-mono text-[10px]">█</span>
        </form>

        <style>{`
          @keyframes fadeLog {
            from { opacity: 0; transform: translateY(-2px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes digitRoll {
            0% { transform: translateY(-100%) scale(0.5); opacity: 0; }
            60% { transform: translateY(8%) scale(1.1); opacity: 1; }
            100% { transform: translateY(0) scale(1); opacity: 1; }
          }
          .hologram-text {
            text-shadow: 0 0 4px rgba(34,211,238,0.3), 0 0 8px rgba(34,211,238,0.1);
            animation: holoShift 4s ease-in-out infinite;
          }
          @keyframes holoShift {
            0% { text-shadow: 0 0 4px rgba(34,211,238,0.3), 2px 0 6px rgba(34,211,238,0.08), -2px 0 6px rgba(34,211,238,0.08); }
            25% { text-shadow: 0 0 4px rgba(34,211,238,0.3), 3px 0 6px rgba(34,211,238,0.1), -1px 0 6px rgba(34,211,238,0.05); }
            50% { text-shadow: 0 0 4px rgba(34,211,238,0.3), 1px 0 6px rgba(34,211,238,0.05), -3px 0 6px rgba(34,211,238,0.1); }
            75% { text-shadow: 0 0 4px rgba(34,211,238,0.3), -2px 0 8px rgba(34,211,238,0.1), 2px 0 4px rgba(34,211,238,0.05); }
            100% { text-shadow: 0 0 4px rgba(34,211,238,0.3), 2px 0 6px rgba(34,211,238,0.08), -2px 0 6px rgba(34,211,238,0.08); }
          }
        `}</style>
      </div>
    )
  }
)

export default AITerminal
