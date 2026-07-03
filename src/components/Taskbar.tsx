import { useState, memo } from 'react'
import { useStoreSelector, useDispatch } from '../lib/store'
import { FileText, Folder, Radio, Terminal, Cpu, Download, Grid3X3, X } from 'lucide-react'

const taskIcons = [
  { id: 'start', icon: Grid3X3, label: 'START' },
  { id: 'about', icon: FileText, label: 'About Me', color: 'cyan' },
  { id: 'projects', icon: Folder, label: 'Projects', color: 'fuchsia' },
  { id: 'contact', icon: Radio, label: 'Contact', color: 'cyan' },
]

const startApps = [
  { id: 'techstack', icon: Cpu, label: 'TEACH STACK', color: 'orange', comp: 'techstack', title: 'Tech_Stack.sys', x: 20, y: 40, w: 380, h: 340 },
  { id: 'cv', icon: Download, label: 'CV (Resume)', color: 'green', comp: 'system-downloader', title: 'Resume', x: 20, y: 40, w: 380, h: 340 },
  { id: 'terminal', icon: Terminal, label: 'Terminal', color: 'cyan', action: 'terminal' as const },
]

interface StartApp {
  id: string
  icon: typeof Cpu
  label: string
  color: string
  comp?: string
  title?: string
  x?: number
  y?: number
  w?: number
  h?: number
  action?: 'terminal'
}

const Taskbar = memo(function Taskbar() {
  const windows = useStoreSelector(s => s.windows)
  const terminalOpen = useStoreSelector(s => s.terminalOpen)
  const dispatch = useDispatch()
  const [startOpen, setStartOpen] = useState(false)

  const openApp = (app: StartApp) => {
    if (app.action === 'terminal') {
      dispatch({ type: 'SET_TERMINAL_OPEN', v: !terminalOpen })
    } else if (app.comp) {
      const vw = window.innerWidth
      const vh = window.innerHeight
      dispatch({
        type: 'OPEN_WINDOW',
        id: app.id,
        title: app.title || app.label,
        component: app.comp,
        x: app.x || 10,
        y: app.y || 40,
        w: Math.min(app.w || 380, vw - 16),
        h: Math.min(app.h || 340, vh - 180),
      })
    }
    setStartOpen(false)
  }

  const handleTaskClick = (id: string) => {
    if (id === 'start') {
      setStartOpen(!startOpen)
      return
    }
    const compMap: Record<string, string> = {
      about: 'about',
      projects: 'project-explorer',
      contact: 'contact',
    }
    const titleMap: Record<string, string> = {
      about: 'About_Me.sys',
      projects: 'Flagship_Projects',
      contact: 'Global Uplink',
    }
    if (compMap[id]) {
      dispatch({
        type: 'OPEN_WINDOW',
        id,
        title: titleMap[id] || id,
        component: compMap[id],
        x: 10,
        y: 40,
        w: Math.min(400, window.innerWidth - 16),
        h: Math.min(360, window.innerHeight - 180),
      })
    }
  }

  const openWindows = windows.filter(w => !w.minimized)

  return (
    <>
      {/* START Menu Drawer */}
      {startOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end" onClick={() => setStartOpen(false)}>
          <div
            className="w-full bg-gradient-to-t from-[#02040a]/95 via-[#040812]/95 to-[#02040a]/95 backdrop-blur-2xl border-t border-cyan-500/10 rounded-t-2xl shadow-[0_-10px_60px_rgba(34,211,238,0.08),0_-10px_40px_rgba(0,0,0,0.6)] p-4 pb-2"
            onClick={e => e.stopPropagation()}
            style={{ animation: 'fadeIn 0.15s ease-out' }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[9px] font-mono text-zinc-500 tracking-widest uppercase">Start Menu</span>
              <button onClick={() => setStartOpen(false)} className="p-1 rounded-lg hover:bg-white/[0.06] transition-colors">
                <X className="w-3.5 h-3.5 text-zinc-500" />
              </button>
            </div>
            <div className="space-y-1">
              {startApps.map(app => (
                <button
                  key={app.id}
                  onClick={() => openApp(app)}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl hover:bg-white/[0.04] transition-all duration-200 group"
                >
                  <div className="p-2 rounded-lg bg-white/[0.03] border border-white/[0.06]" style={{ width: 36, height: 36 }}>
                    <app.icon className="w-full h-full" style={{ color: `var(--color-neon-${app.color})` }} />
                  </div>
                  <span className="text-[11px] font-mono text-zinc-300 group-hover:text-zinc-100 transition-colors">{app.label}</span>
                </button>
              ))}
            </div>

            {/* Window count */}
            <div className="mt-3 pt-2 border-t border-white/[0.04] flex justify-between text-[8px] font-mono text-zinc-700">
              <span>{openWindows.length} window{openWindows.length !== 1 ? 's' : ''} open</span>
              <span className="text-cyan-500/50">v3.0.0</span>
            </div>
          </div>
        </div>
      )}

      {/* Taskbar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden flex items-center gap-1 px-2 py-1.5 bg-gradient-to-r from-[#02040a]/95 via-[#040812]/95 to-[#02040a]/95 backdrop-blur-2xl border-t border-cyan-500/10 safe-area-bottom overflow-x-auto scrollbar-none">
        {taskIcons.map(item => {
          const compForId: Record<string, string> = { about: 'about', projects: 'project-explorer', contact: 'contact' }
          const targetComp = compForId[item.id]
          const isActive = targetComp ? openWindows.some(w => w.component === targetComp) : false
          return (
          <button
            key={item.id}
            onClick={() => handleTaskClick(item.id)}
            className={`flex flex-col items-center gap-0.5 p-1 rounded-xl transition-all duration-200 shrink-0 ${
              isActive ? 'bg-white/[0.05] border border-white/[0.06]' : 'hover:bg-white/[0.03]'
            }`}
            style={{ minWidth: 44 }}
          >
            <div className={`p-1 rounded-lg border transition-all ${
              item.id === 'start' && startOpen
                ? 'bg-cyan-500/10 border-cyan-500/30'
                : isActive
                  ? 'bg-white/[0.05] border-cyan-500/20'
                  : 'bg-white/[0.02] border-white/[0.06]'
            }`} style={{ width: 24, height: 24 }}>
              <item.icon className="w-full h-full" style={{ color: isActive || (item.id === 'start' && startOpen) ? 'var(--color-neon-cyan)' : '#999' }} />
            </div>
            <span className="text-[6px] font-mono text-zinc-500 truncate max-w-[44px]">{item.label}</span>
          </button>
          )
        })}

        {/* Open windows in taskbar */}
        {windows.map(win => (
          <button
            key={win.id}
            onClick={() => dispatch({ type: 'FOCUS_WINDOW', id: win.id })}
            className={`flex items-center gap-1 px-1.5 py-1 rounded-lg transition-all shrink-0 border ${
              win.minimized
                ? 'border-white/[0.04] opacity-60 hover:opacity-100'
                : 'border-cyan-500/20 bg-white/[0.04]'
            }`}
          >
            <div className={`w-1.5 h-1.5 rounded-full ${win.minimized ? 'bg-zinc-600' : 'bg-cyan-400 animate-pulse'}`} />
            <span className="text-[6px] font-mono truncate text-zinc-400 max-w-[50px]">{win.title.split('·')[0].trim()}</span>
          </button>
        ))}
      </div>
    </>
  )
})

export default Taskbar
