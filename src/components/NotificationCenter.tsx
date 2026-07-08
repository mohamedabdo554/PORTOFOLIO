import { useState, useEffect, useRef } from 'react'
import { Bell, X, BellDot, Activity } from 'lucide-react'
import { useStoreSelector, useDispatch } from '../lib/store'

const typeColors: Record<string, string> = {
  info: 'text-cyan-400',
  success: 'text-green-400',
  alert: 'text-orange-400',
}

export default function NotificationCenter() {
  const notifications = useStoreSelector(s => s.notifications)
  const dispatch = useDispatch()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  const unread = notifications.length

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="relative p-1.5 rounded-lg hover:bg-white/[0.04] transition-colors"
        title="Notifications"
      >
        {unread > 0 ? (
          <>
            <BellDot className="w-3.5 h-3.5 text-cyan-400" />
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-orange-500 text-[8px] font-mono font-bold text-white flex items-center justify-center">
              {unread > 9 ? '9+' : unread}
            </span>
          </>
        ) : (
          <Bell className="w-3.5 h-3.5 text-zinc-600" />
        )}
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-1 w-72 rounded-lg border border-white/[0.08] bg-[#02040a]/95 backdrop-blur-2xl shadow-2xl overflow-hidden z-[9999]">
          <div className="flex items-center justify-between px-3 py-2 border-b border-white/[0.06]">
            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">Notifications</span>
            {unread > 0 && (
              <button
                onClick={() => { notifications.forEach(n => dispatch({ type: 'DISMISS_NOTIFICATION', id: n.id })) }}
                className="text-[9px] font-mono text-zinc-600 hover:text-zinc-400"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto scrollbar-thin">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Activity className="w-5 h-5 text-zinc-800 mx-auto mb-2" />
                <p className="text-[10px] font-mono text-zinc-700">No notifications</p>
              </div>
            ) : (
              notifications.map(n => (
                <div key={n.id} className="flex items-start gap-2 px-3 py-2 border-b border-white/[0.03] hover:bg-white/[0.02] group">
                  <div className={`mt-0.5 ${typeColors[n.type] || 'text-zinc-500'}`}>
                    <Activity className="w-3 h-3" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-sans text-zinc-400 leading-tight">{n.msg}</p>
                    <p className="text-[8px] font-mono text-zinc-600 mt-0.5">{new Date(n.ts).toLocaleTimeString()}</p>
                  </div>
                  <button
                    onClick={() => dispatch({ type: 'DISMISS_NOTIFICATION', id: n.id })}
                    className="p-2.5 rounded opacity-70 active:scale-90 transition-transform text-zinc-500"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
