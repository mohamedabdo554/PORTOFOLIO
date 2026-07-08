import { useEffect, useCallback } from 'react'
import { useStoreSelector, useDispatch } from '../lib/store'
import { EVENT_SHORTCUT } from '../lib/constants'

export function useKeyboard() {
  const windows = useStoreSelector(s => s.windows)
  const terminalOpen = useStoreSelector(s => s.terminalOpen)
  const dispatch = useDispatch()

  const handler = useCallback((e: KeyboardEvent) => {
    // Ctrl+W: close focused window (highest z)
    if ((e.ctrlKey || e.metaKey) && e.key === 'w') {
      e.preventDefault()
      const sorted = [...windows].sort((a, b) => b.z - a.z)
      if (sorted.length > 0) {
        dispatch({ type: 'CLOSE_WINDOW', id: sorted[0].id })
      }
      return
    }

    // Ctrl+Tab: cycle window focus
    if ((e.ctrlKey || e.metaKey) && e.key === 'Tab') {
      e.preventDefault()
      const sorted = [...windows].sort((a, b) => a.z - b.z)
      if (sorted.length > 1) {
        const focused = sorted[sorted.length - 1]
        const idx = sorted.findIndex(w => w.id === focused.id)
        const next = sorted[(idx + 1) % sorted.length]
        dispatch({ type: 'FOCUS_WINDOW', id: next.id })
      }
      return
    }

    // Escape: close focused window
    if (e.key === 'Escape') {
      const sorted = [...windows].sort((a, b) => b.z - a.z)
      if (sorted.length > 0) {
        dispatch({ type: 'CLOSE_WINDOW', id: sorted[0].id })
      }
      return
    }

    // Alt+1-4: open desktop icons
    if (e.altKey && ['1', '2', '3', '4'].includes(e.key)) {
      // Handled by Desktop via onCommand
      window.dispatchEvent(new CustomEvent(EVENT_SHORTCUT, { detail: `icon-${e.key}` }))
      return
    }

    // Ctrl+` : toggle terminal
    if ((e.ctrlKey || e.metaKey) && e.key === '`') {
      e.preventDefault()
      dispatch({ type: 'SET_TERMINAL_OPEN', v: !terminalOpen })
      return
    }
  }, [windows, terminalOpen, dispatch])

  useEffect(() => {
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [handler])
}

export function useOsShortcut(onShortcut: (key: string) => void) {
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail
      onShortcut(detail)
    }
    window.addEventListener('os-shortcut', handler)
    return () => window.removeEventListener('os-shortcut', handler)
  }, [onShortcut])
}
