import { createContext, useContext, useReducer, useEffect, useRef, useCallback, useMemo, useSyncExternalStore, type ReactNode } from 'react'
import { LS_VISITED } from './constants'

export interface Win {
  id: string
  title: string
  component: string
  x: number
  y: number
  w: number
  h: number
  minimized: boolean
  z: number
}

export interface Notification {
  id: string
  msg: string
  type: 'info' | 'success' | 'alert'
  ts: number
}

export interface AppState {
  phase: 'boot' | 'main'
  audioOn: boolean
  stressActive: boolean
  windows: Win[]
  nextZ: number
  terminalOpen: boolean
  notifications: Notification[]
  terminalLogs: string[]
  vfsCwd: string
  sidebarWidth: number
  terminalWidth: number
  cpuLoad: number
  ramUsage: number
  benchmarkActive: boolean
  codeRainSpeed: number
  matrixMode: boolean
  idleMode: boolean
}

const STORAGE_KEY = 'mohammed_os_state'

function loadPersisted(): Partial<AppState> | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return null
    const parsed = JSON.parse(saved)
    return {
      ...parsed,
      phase: 'boot',
      notifications: [],
      terminalLogs: [],
    }
  } catch { return null }
}

function savePersist(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      windows: state.windows,
      nextZ: state.nextZ,
      terminalOpen: state.terminalOpen,
      vfsCwd: state.vfsCwd,
      audioOn: state.audioOn,
      sidebarWidth: state.sidebarWidth,
      terminalWidth: state.terminalWidth,
    }))
  } catch {}
}

type Action =
  | { type: 'SET_PHASE'; phase: AppState['phase'] }
  | { type: 'TOGGLE_AUDIO' }
  | { type: 'SET_STRESS'; v: boolean }
  | { type: 'OPEN_WINDOW'; id: string; title: string; component: string; x: number; y: number; w: number; h: number }
  | { type: 'CLOSE_WINDOW'; id: string }
  | { type: 'MINIMIZE_WINDOW'; id: string }
  | { type: 'FOCUS_WINDOW'; id: string }
  | { type: 'UPDATE_WINDOW_POS'; id: string; x: number; y: number }
  | { type: 'UPDATE_WINDOW_SIZE'; id: string; w: number; h: number }
  | { type: 'SET_TERMINAL_OPEN'; v: boolean }
  | { type: 'ADD_NOTIFICATION'; msg: string; notificationType: Notification['type'] }
  | { type: 'DISMISS_NOTIFICATION'; id: string }
  | { type: 'PUSH_TERMINAL_LOG'; msg: string }
  | { type: 'SET_VFS_CWD'; cwd: string }
  | { type: 'SET_SIDEBAR_WIDTH'; w: number }
  | { type: 'SET_TERMINAL_WIDTH'; w: number }
  | { type: 'ARRANGE_WINDOWS' }
  | { type: 'SPIKE_SYSTEM' }
  | { type: 'SET_METRICS'; cpu: number; ram: number }
  | { type: 'SET_CODE_RAIN_SPEED'; v: number }
  | { type: 'SET_MATRIX_MODE' }
  | { type: 'END_MATRIX_MODE' }
  | { type: 'RUN_BENCHMARK' }
  | { type: 'END_BENCHMARK' }
  | { type: 'SET_IDLE'; v: boolean }

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.phase }
    case 'TOGGLE_AUDIO':
      return { ...state, audioOn: !state.audioOn }
    case 'SET_STRESS':
      return { ...state, stressActive: action.v }
    case 'OPEN_WINDOW': {
      const newZ = state.nextZ + 1
      const exists = state.windows.find(w => w.id === action.id)
      if (exists) {
        return {
          ...state,
          windows: state.windows.map(w => w.id === action.id ? { ...w, minimized: false, z: newZ } : w),
          nextZ: newZ,
        }
      }
      return {
        ...state,
        windows: [...state.windows, { id: action.id, title: action.title, component: action.component, x: action.x, y: action.y, w: action.w, h: action.h, minimized: false, z: newZ }],
        nextZ: newZ,
      }
    }
    case 'CLOSE_WINDOW':
      return { ...state, windows: state.windows.filter(w => w.id !== action.id) }
    case 'MINIMIZE_WINDOW':
      return { ...state, windows: state.windows.map(w => w.id === action.id ? { ...w, minimized: !w.minimized } : w) }
    case 'FOCUS_WINDOW': {
      const newZ = state.nextZ + 1
      return { ...state, windows: state.windows.map(w => w.id === action.id ? { ...w, minimized: false, z: newZ } : w), nextZ: newZ }
    }
    case 'UPDATE_WINDOW_POS':
      return { ...state, windows: state.windows.map(w => w.id === action.id ? { ...w, x: action.x, y: action.y } : w) }
    case 'UPDATE_WINDOW_SIZE':
      return { ...state, windows: state.windows.map(w => w.id === action.id ? { ...w, w: action.w, h: action.h } : w) }
    case 'SET_TERMINAL_OPEN':
      return { ...state, terminalOpen: action.v }
    case 'ADD_NOTIFICATION': {
      const id = `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      return { ...state, notifications: [{ id, msg: action.msg, type: action.notificationType, ts: Date.now() }, ...state.notifications].slice(0, 50) }
    }
    case 'DISMISS_NOTIFICATION':
      return { ...state, notifications: state.notifications.filter(n => n.id !== action.id) }
    case 'PUSH_TERMINAL_LOG': {
      const ts = new Date().toLocaleTimeString()
      return { ...state, terminalLogs: [`[${ts}] ${action.msg}`, ...state.terminalLogs].slice(0, 50) }
    }
    case 'SET_VFS_CWD':
      return { ...state, vfsCwd: action.cwd }
    case 'SET_SIDEBAR_WIDTH':
      return { ...state, sidebarWidth: Math.max(88, Math.min(200, action.w)) }
    case 'SET_TERMINAL_WIDTH':
      return { ...state, terminalWidth: Math.max(200, Math.min(600, action.w)) }
    case 'ARRANGE_WINDOWS': {
      const gap = 30
      return { ...state, windows: state.windows.map((w, i) => ({ ...w, x: 60 + i * gap, y: 80 + i * gap })) }
    }
    case 'SPIKE_SYSTEM':
      return { ...state, cpuLoad: Math.min(100, state.cpuLoad + 35 + Math.random() * 25), ramUsage: Math.min(100, state.ramUsage + 15 + Math.random() * 15) }
    case 'SET_METRICS':
      return { ...state, cpuLoad: action.cpu, ramUsage: action.ram }
    case 'SET_CODE_RAIN_SPEED':
      return { ...state, codeRainSpeed: Math.max(0.5, Math.min(5, action.v)) }
    case 'RUN_BENCHMARK':
      return { ...state, benchmarkActive: true, cpuLoad: 99, ramUsage: 99, stressActive: true, codeRainSpeed: 4 }
    case 'END_BENCHMARK':
      return { ...state, benchmarkActive: false, stressActive: false, codeRainSpeed: 1 }
    case 'SET_IDLE':
      return { ...state, idleMode: action.v }
    case 'SET_MATRIX_MODE':
      return { ...state, matrixMode: true, codeRainSpeed: 5 }
    case 'END_MATRIX_MODE':
      return { ...state, matrixMode: false, codeRainSpeed: 1 }
    default:
      return state
  }
}

function makeInit(): AppState {
  const persisted = loadPersisted()
  const visited = typeof localStorage !== 'undefined' && localStorage.getItem(LS_VISITED) === '1'
  const base: AppState = {
    phase: visited ? 'main' : 'boot',
    audioOn: false,
    stressActive: false,
    windows: [],
    nextZ: 10,
    terminalOpen: true,
    notifications: [],
    terminalLogs: [],
    vfsCwd: '/home/mohammed',
    sidebarWidth: 108,
    terminalWidth: 340,
    cpuLoad: 14,
    ramUsage: 46,
    benchmarkActive: false,
    codeRainSpeed: 1,
    matrixMode: false,
    idleMode: false,
  }
  return persisted ? { ...base, ...persisted } : base
}

/* ── Subscription-based store for selector access ── */
const listenersRef = { current: new Set<() => void>() }
let latestState: AppState = makeInit()

const StoreContext = createContext<{
  subscribe: (cb: () => void) => () => void
  getState: () => AppState
  dispatch: React.Dispatch<Action>
}>(null!)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(reducer, undefined, makeInit)
  const persistTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dispatchRef = useRef(rawDispatch)
  dispatchRef.current = rawDispatch

  // Keep external state in sync with every render
  latestState = state

  // Stable subscribe/getState for useSyncExternalStore
  const subscribe = useCallback((cb: () => void) => {
    listenersRef.current.add(cb)
    return () => { listenersRef.current.delete(cb) }
  }, [])

  const getState = useCallback(() => latestState, [])

  // Notify subscribers after commit (useEffect runs after paint)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { listenersRef.current.forEach(l => l()) })

  useEffect(() => {
    if (persistTimer.current) clearTimeout(persistTimer.current)
    persistTimer.current = setTimeout(() => savePersist(state), 500)
    return () => { if (persistTimer.current) clearTimeout(persistTimer.current) }
  }, [state.windows, state.nextZ, state.terminalOpen, state.vfsCwd, state.audioOn, state.sidebarWidth, state.terminalWidth])

  const ctxValue = useMemo(() => ({ subscribe, getState, dispatch: rawDispatch }), [subscribe, getState, rawDispatch])

  return (
    <StoreContext.Provider value={ctxValue}>
      {children}
    </StoreContext.Provider>
  )
}

/** Subscribe to a slice of state — component only re-renders when selected value changes */
export function useStoreSelector<T>(selector: (state: AppState) => T): T {
  const { subscribe, getState } = useContext(StoreContext)
  const selectorRef = useRef(selector)
  selectorRef.current = selector
  const getSnapshot = useCallback(() => selectorRef.current(getState()), [getState])
  return useSyncExternalStore(subscribe, getSnapshot)
}

/** Legacy hook — re-renders on every state change (keep for dispatch-heavy components) */
export function useStore() {
  const ctx = useContext(StoreContext)
  const state = useStoreSelector(s => s)
  return { state, dispatch: ctx.dispatch }
}

/** Stable dispatch — never triggers re-render */
export function useDispatch() {
  return useContext(StoreContext).dispatch
}
