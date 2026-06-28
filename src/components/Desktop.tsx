import { useState, useCallback, useRef, useEffect } from 'react'
import { FileText, Cpu, Download, Folder, Radio, X } from 'lucide-react'
import { useStore } from '../lib/store'
import Window from './Window'
import DesktopIcon from './DesktopIcon'
import AboutContent from './AboutContent'
import TechStackContent from './TechStackContent'
import SystemDownloader from './SystemDownloader'
import ProjectExplorer from './ProjectExplorer'
import CommunicationHub from './CommunicationHub'
import QrMenuSandbox from './QrMenuSandbox'
import BietElShifaaDashboard from './BietElShifaaDashboard'
import ECommerceStore from './ECommerceStore'
import CryptoTracker from './CryptoTracker'
import VetClinicCRM from './VetClinicCRM'
import WeatherVite from './WeatherVite'
import AITerminal from './AITerminal'
import ContextMenu from './ContextMenu'
import type { AITerminalHandle } from './AITerminal'
import { useOsShortcut } from '../hooks/useKeyboard'

const desktopIconsConfig = [
  { id: 'about', icon: FileText, label: 'About Me', color: 'cyan' as const, comp: 'about', title: 'About_Me.sys', x: 120, y: 80, w: 680, h: 500 },
  { id: 'techstack', icon: Cpu, label: 'TEACH STACK', color: 'orange' as const, comp: 'techstack', title: 'Tech_Stack.sys', x: 100, y: 120, w: 500, h: 400 },
  { id: 'cv', icon: Download, label: 'CV (Resume)', color: 'green' as const, comp: 'system-downloader', title: 'Resume', x: 160, y: 180, w: 380, h: 340 },
  { id: 'projects', icon: Folder, label: 'Projects', color: 'fuchsia' as const, comp: 'project-explorer', title: 'Flagship_Projects', x: 120, y: 80, w: 700, h: 520 },
  { id: 'contact', icon: Radio, label: 'Contact', color: 'cyan' as const, comp: 'contact', title: 'Global Uplink', x: 200, y: 260, w: 420, h: 360 },
]

function getIconOrigin(iconId: string): { ox: number; oy: number } | null {
  const el = document.querySelector<HTMLElement>(`[data-icon-id="${iconId}"]`)
  if (!el) return null
  const rect = el.getBoundingClientRect()
  return { ox: rect.left + rect.width / 2, oy: rect.top + rect.height / 2 }
}

export default function Desktop({ onCommand }: { onCommand?: (cmd: string) => void }) {
  const { state, dispatch } = useStore()
  const terminalRef = useRef<AITerminalHandle>(null)
  const sidebarRef = useRef<HTMLDivElement>(null)
  const terminalPanelRef = useRef<HTMLDivElement>(null)
  const resizeSidebar = useRef(false)
  const resizeTerminal = useRef(false)
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null)
  const windowOrigins = useRef<Map<string, { ox: number; oy: number }>>(new Map())

  const pushLog = useCallback((msg: string) => {
    dispatch({ type: 'PUSH_TERMINAL_LOG', msg })
    terminalRef.current?.pushSystemLog(msg)
  }, [dispatch])

  const notify = useCallback((msg: string, type: 'info' | 'success' | 'alert' = 'info') => {
    dispatch({ type: 'ADD_NOTIFICATION', msg, type })
  }, [dispatch])

  const openWindow = useCallback((id: string, title: string, component: string, x: number, y: number, w: number, h: number, originX?: number, originY?: number) => {
    const label = title.split('·')[0].trim().replace(/\s*$/, '')
    pushLog(`Opening window: ${label}`)
    dispatch({ type: 'OPEN_WINDOW', id, title, component, x, y, w, h })

    // Store origin for throw entrance animation
    if (originX !== undefined && originY !== undefined) {
      windowOrigins.current.set(id, { ox: originX, oy: originY })
    } else {
      // Try to find icon in DOM
      const autoOrigin = getIconOrigin(id)
      if (autoOrigin) {
        windowOrigins.current.set(id, autoOrigin)
      }
    }
  }, [pushLog, dispatch])

  const closeWindow = useCallback((id: string) => {
    const win = state.windows.find(w => w.id === id)
    if (win) {
      const label = win.title.split('·')[0].trim()
      pushLog(`Closing window: ${label}`)
    }
    dispatch({ type: 'CLOSE_WINDOW', id })
  }, [state.windows, pushLog, dispatch])

  const minimizeWindow = useCallback((id: string) => {
    const win = state.windows.find(w => w.id === id)
    if (win) pushLog(win.minimized ? `Restoring window: ${win.title.split('·')[0].trim()}` : `Minimizing window: ${win.title.split('·')[0].trim()}`)
    dispatch({ type: 'MINIMIZE_WINDOW', id })
  }, [state.windows, pushLog, dispatch])

  const focusWindow = useCallback((id: string) => {
    dispatch({ type: 'FOCUS_WINDOW', id })
  }, [dispatch])

  // Auto-open About on first boot
  const autoOpened = useRef(false)
  useEffect(() => {
    if (!autoOpened.current && state.windows.length === 0) {
      autoOpened.current = true
      const about = desktopIconsConfig[0]
      openWindow(about.id, about.title, about.comp, about.x, about.y, about.w, about.h)
      notify('Welcome! Opening About_Mohammed.sys — Bio Decoder', 'info')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keyboard shortcuts for desktop icons
  useOsShortcut(useCallback((key: string) => {
    const idx = parseInt(key.replace('icon-', '')) - 1
    const icon = desktopIconsConfig[idx]
    if (icon) {
      const origin = getIconOrigin(icon.id)
      openWindow(icon.id, icon.title, icon.comp, icon.x, icon.y, icon.w, icon.h, origin?.ox, origin?.oy)
    }
  }, [openWindow]))

  // Resizable sidebar
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (resizeSidebar.current) {
        dispatch({ type: 'SET_SIDEBAR_WIDTH', w: e.clientX })
      }
      if (resizeTerminal.current && terminalPanelRef.current) {
        dispatch({ type: 'SET_TERMINAL_WIDTH', w: window.innerWidth - e.clientX })
      }
    }
    const handleMouseUp = () => { resizeSidebar.current = false; resizeTerminal.current = false }
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    return () => { document.removeEventListener('mousemove', handleMouseMove); document.removeEventListener('mouseup', handleMouseUp) }
  }, [dispatch])

  // Context menu on desktop right-click
  const handleContext = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    const target = e.target as HTMLElement
    if (target.closest('[data-window]')) return
    setCtxMenu({ x: e.clientX, y: e.clientY })
  }, [])

  // Drag from sidebar to canvas (opens windows)
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'link'
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const label = e.dataTransfer.getData('text/plain')
    const icon = desktopIconsConfig.find(i => i.label === label)
    if (icon) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
      const ox = e.clientX
      const oy = e.clientY
      openWindow(icon.id, icon.title, icon.comp, e.clientX - rect.left - 100, e.clientY - rect.top - 50, icon.w, icon.h, ox, oy)
      notify(`Dropped ${icon.label} onto desktop`, 'info')
    }
  }, [openWindow, notify])

  const renderWindowContent = (comp: string) => {
    switch (comp) {
      case 'about': return <AboutContent onLog={pushLog} />
      case 'techstack': return <TechStackContent />
      case 'system-downloader': return <SystemDownloader onLog={pushLog} />
      case 'project-explorer': return (
        <ProjectExplorer onOpenProject={(id, title) => {
          pushLog(`Opening sandbox: ${title}`)
          if (id === 'qr-menu') openWindow('qr-menu', 'Smart QR Menu · Sandbox', 'qr-menu', 150, 100, 780, 520)
          if (id === 'hehia') openWindow('hehia', 'بيت الشفاء · CRM Dashboard', 'hehia', 150, 100, 640, 480)
          if (id === 'ecommerce') openWindow('ecommerce', 'E-Commerce Store — Tech Products', 'ecommerce', 80, 60, 780, 540)
          if (id === 'crypto') openWindow('crypto', 'Crypto Tracker — Live Feed', 'crypto', 120, 80, 700, 500)
          if (id === 'vetclinic') openWindow('vetclinic', 'VetClinic CRM — Medical Dashboard', 'vetclinic', 100, 80, 740, 520)
          if (id === 'weather') openWindow('weather', 'Weather Vite — Dynamic Forecast', 'weather', 100, 80, 580, 460)
        }} />
      )
      case 'contact': return <CommunicationHub onLog={pushLog} />
      case 'qr-menu': return (
        <QrMenuSandbox
          onTransmit={() => { onCommand?.('TRANSMIT_ORDER'); pushLog('TRANSMIT_ORDER') }}
          onLog={pushLog}
        />
      )
      case 'hehia': return <BietElShifaaDashboard />
      case 'ecommerce': return <ECommerceStore onLog={pushLog} />
      case 'crypto': return <CryptoTracker onLog={pushLog} />
      case 'vetclinic': return <VetClinicCRM onLog={pushLog} />
      case 'weather': return <WeatherVite onLog={pushLog} />
      default: return <div className="p-4 text-zinc-600 text-xs font-mono">Unknown component</div>
    }
  }

  return (
    <div className="flex-1 flex overflow-hidden relative">
      {/* Desktop icons — left sidebar */}
      <div
        ref={sidebarRef}
        className="flex flex-col items-center gap-3 md:gap-5 p-1.5 md:p-4 md:pt-6 border-r border-white/[0.04] bg-[#02040a]/70 backdrop-blur-xl shrink-0 overflow-y-auto"
        style={{ width: window.innerWidth >= 768 ? state.sidebarWidth : 60 }}
      >
        {desktopIconsConfig.map(item => (
          <DesktopIcon
            key={item.id}
            iconId={item.id}
            icon={item.icon}
            label={item.label}
            color={item.color}
            onOpen={() => {
              const origin = getIconOrigin(item.id)
              openWindow(item.id, item.title, item.comp, item.x, item.y, item.w, item.h, origin?.ox, origin?.oy)
            }}
          />
        ))}

        {/* Resize handle — desktop only */}
        <div
          className="hidden md:block absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-cyan-500/30 transition-colors z-10"
          onMouseDown={() => { resizeSidebar.current = true }}
        />
      </div>

      {/* Desktop canvas — right-click context menu + drag-drop zone */}
      <div
        className="flex-1 relative overflow-hidden bg-[#02040a]/40 pb-[60px] md:pb-0"
        onContextMenu={handleContext}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Ambient orbs behind windows */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-cyan-500/5 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/3 right-1/4 w-72 h-72 rounded-full bg-indigo-500/5 blur-[100px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 w-48 h-48 rounded-full bg-fuchsia-500/5 blur-[80px] pointer-events-none" />

        {/* Grid dots */}
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(circle, rgba(34,211,238,0.3) 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

        {/* Windows */}
        {state.windows.filter(w => !w.minimized).map(win => {
          const origin = windowOrigins.current.get(win.id)
          const originOffsetX = origin ? origin.ox - win.x : undefined
          const originOffsetY = origin ? origin.oy - win.y : undefined
          return (
            <div key={win.id} data-window>
              <Window
                id={win.id}
                title={win.title}
                initialX={win.x}
                initialY={win.y}
                width={win.w}
                height={win.h}
                zIndex={win.z || 10}
                originOffsetX={originOffsetX}
                originOffsetY={originOffsetY}
                onFocus={focusWindow}
                onClose={closeWindow}
                onMinimize={minimizeWindow}
                onUpdatePos={(x, y) => dispatch({ type: 'UPDATE_WINDOW_POS', id: win.id, x, y })}
                onUpdateSize={(w, h) => dispatch({ type: 'UPDATE_WINDOW_SIZE', id: win.id, w, h })}
              >
                {renderWindowContent(win.component)}
              </Window>
            </div>
          )
        })}

        {/* Empty state */}
        {state.windows.filter(w => !w.minimized).length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <p className="text-xs font-mono text-zinc-700">Click a desktop icon to get started</p>
              <p className="text-[10px] font-mono text-zinc-800 mt-1">Flagship_Projects → QR Menu · E-Commerce · Crypto · Weather · VetClinic · بيت الشفاء</p>
            </div>
          </div>
        )}

        {/* Context menu */}
        {ctxMenu && (
          <ContextMenu
            x={ctxMenu.x}
            y={ctxMenu.y}
            onClose={() => setCtxMenu(null)}
            items={[
              ...desktopIconsConfig.map(item => ({
                label: `Open ${item.label}`,
                icon: '',
                action: () => {
                  const origin = getIconOrigin(item.id)
                  openWindow(item.id, item.title, item.comp, item.x, item.y, item.w, item.h, ctxMenu.x, ctxMenu.y)
                },
              })),
              { label: '', icon: '', action: () => {}, separator: true },
              { label: 'Arrange Windows', icon: '⊞', action: () => dispatch({ type: 'ARRANGE_WINDOWS' }) },
              { label: 'Refresh Desktop', icon: '↻', action: () => pushLog('Desktop refreshed') },
            ]}
          />
        )}
      </div>

      {/* Terminal panel — right (resizable on desktop, fullscreen on mobile) */}
      <div
        ref={terminalPanelRef}
        className={`border-l border-white/[0.04] transition-all duration-300 overflow-hidden shrink-0 relative ${
          state.terminalOpen ? '' : 'w-0'
        } md:relative md:w-auto fixed inset-0 z-50 md:z-auto`}
        style={{ width: state.terminalOpen ? (window.innerWidth < 768 ? '100%' : state.terminalWidth) : 0 }}
      >
        <div
          className="hidden md:block absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-cyan-500/30 transition-colors z-10"
          onMouseDown={() => { resizeTerminal.current = true }}
        />
        <div className="w-full h-full flex flex-col bg-[#02040a] md:bg-black/30" style={{ width: state.terminalWidth }}>
          {/* Mobile close button */}
          <button
            className="md:hidden absolute top-2 right-2 z-10 p-1 rounded bg-white/[0.04] text-zinc-400 hover:text-zinc-200 transition-colors"
            onClick={() => dispatch({ type: 'SET_TERMINAL_OPEN', v: false })}
          >
            <X className="w-4 h-4" />
          </button>
          <AITerminal ref={terminalRef} onCommand={onCommand} onSystemLog={pushLog} />
        </div>
      </div>
    </div>
  )
}
