import { useEffect, useRef } from 'react'

interface CtxItem {
  label: string
  icon?: string
  action: () => void
  separator?: boolean
}

export default function ContextMenu({
  items, x, y, onClose,
}: {
  items: CtxItem[]
  x: number
  y: number
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [onClose])

  return (
    <div
      ref={ref}
      className="fixed z-[9999] min-w-[180px] rounded-lg border border-white/[0.08] bg-[#02040a]/95 backdrop-blur-2xl shadow-2xl py-1 overflow-hidden"
      style={{ left: x, top: y }}
    >
      {items.map((item, i) => (
        <div key={i}>
          {item.separator ? (
            <div className="mx-2 my-1 border-t border-white/[0.06]" />
          ) : (
            <button
              onClick={() => { item.action(); onClose() }}
              className="flex items-center gap-2 w-full px-3 py-1.5 text-[10px] font-mono text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] transition-colors text-left"
            >
              {item.icon && <span className="text-xs">{item.icon}</span>}
              {item.label}
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
