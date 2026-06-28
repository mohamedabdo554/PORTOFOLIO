import { useState, useEffect, useRef } from 'react'
import { Activity, Users, Clock, Shield, ToggleLeft, ToggleRight } from 'lucide-react'
import type { DoctorStatus } from '../types'

const doctors: DoctorStatus[] = [
  { name: 'د. سارة أحمد', dept: 'Cardiology', online: true, patients: 4 },
  { name: 'د. جيمس رايت', dept: 'Neurology', online: true, patients: 6 },
  { name: 'د. بريا شارما', dept: 'Pediatrics', online: false, patients: 0 },
  { name: 'د. أحمد حسن', dept: 'Orthopedics', online: true, patients: 3 },
  { name: 'د. إيما مولر', dept: 'Radiology', online: true, patients: 5 },
  { name: 'د. كارلوس سيلفا', dept: 'Emergency', online: false, patients: 0 },
]

export default function BietElShifaaDashboard() {
  const [doctorsState, setDoctorsState] = useState(doctors)
  const [queueLen, setQueueLen] = useState(Math.floor(Math.random() * 15) + 8)
  const [accessLog, setAccessLog] = useState<string[]>([])
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const logCount = useRef(0)

  useEffect(() => {
    const t = setInterval(() => {
      setQueueLen(prev => Math.max(1, prev + (Math.random() > 0.6 ? 1 : -1)))
    }, 3000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const users = ['nurse_01', 'admin_raj', 'dr_chen', 'lab_tech', 'reception']
    const actions = ['VIEWED patient record', 'MODIFIED prescription', 'ACCESSED lab results', 'UPDATED schedule', 'EXPORTED report']
    const t = setInterval(() => {
      const entry = `[${new Date().toLocaleTimeString()}] ${users[Math.floor(Math.random() * users.length)]} ${actions[Math.floor(Math.random() * actions.length)]}`
      setAccessLog(prev => [entry, ...prev].slice(0, 15))
      logCount.current++
    }, 2500)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const data: number[] = Array.from({ length: 30 }, () => Math.random() * 40 + 10)

    const draw = () => {
      if (!ctx || !canvas) return
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      data.push(Math.random() * 40 + 10)
      data.shift()

      const max = Math.max(...data)
      ctx.beginPath()
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)'
      ctx.lineWidth = 1.5
      data.forEach((v, i) => {
        const x = (i / (data.length - 1)) * w
        const y = h - (v / max) * h
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      })
      ctx.stroke()

      ctx.lineTo(w, h)
      ctx.lineTo(0, h)
      ctx.closePath()
      const grad = ctx.createLinearGradient(0, 0, 0, h)
      grad.addColorStop(0, 'rgba(34, 211, 238, 0.1)')
      grad.addColorStop(1, 'rgba(34, 211, 238, 0)')
      ctx.fillStyle = grad
      ctx.fill()
    }

    draw()
    const t = setInterval(draw, 1500)
    return () => clearInterval(t)
  }, [])

  const toggleDoctor = (idx: number) => {
    setDoctorsState(prev => prev.map((d, i) => i === idx ? { ...d, online: !d.online, patients: d.online ? 0 : Math.floor(Math.random() * 5) + 1 } : d))
  }

  return (
    <div className="h-full flex flex-col p-3 overflow-y-auto scrollbar-thin bg-gradient-to-b from-[#02040a] to-[#061218]">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-mono text-cyan-300 font-semibold">بيت الشفاء · System Monitor</span>
        </div>
        <a
          href="https://hihya-care.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-2 py-1 rounded text-[9px] font-mono text-cyan-500/60 hover:text-cyan-400 border border-white/[0.04] hover:border-cyan-500/20 transition-all"
        >
          <span className="w-2 h-2 rounded-full bg-green-500/70" />
          Live Demo
        </a>
        <span className="text-[10px] font-mono text-zinc-600">v3.1.2</span>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="p-3 rounded-lg border border-orange-500/10 bg-orange-500/[0.03] backdrop-blur-sm">
          <div className="flex items-center gap-1.5 mb-1">
            <Clock className="w-3 h-3 text-orange-400" />
            <span className="text-[10px] font-mono text-zinc-500">Queue</span>
          </div>
          <span className="text-lg font-mono text-orange-400 font-bold">{queueLen}</span>
          <span className="text-[10px] font-mono text-zinc-600 ml-1">patients</span>
        </div>
        <div className="p-3 rounded-lg border border-cyan-500/10 bg-cyan-500/[0.03] backdrop-blur-sm">
          <div className="flex items-center gap-1.5 mb-1">
            <Users className="w-3 h-3 text-cyan-400" />
            <span className="text-[10px] font-mono text-zinc-500">Online</span>
          </div>
          <span className="text-lg font-mono text-cyan-400 font-bold">{doctorsState.filter(d => d.online).length}</span>
          <span className="text-[10px] font-mono text-zinc-600 ml-1">/ {doctorsState.length}</span>
        </div>
        <div className="p-3 rounded-lg border border-green-500/10 bg-green-500/[0.03] backdrop-blur-sm">
          <div className="flex items-center gap-1.5 mb-1">
            <Shield className="w-3 h-3 text-green-400" />
            <span className="text-[10px] font-mono text-zinc-500">Access</span>
          </div>
          <span className="text-lg font-mono text-green-400 font-bold">{accessLog.length}</span>
          <span className="text-[10px] font-mono text-zinc-600 ml-1">events</span>
        </div>
      </div>

      <div className="rounded-lg border border-cyan-500/10 bg-cyan-500/[0.03] backdrop-blur-sm p-3 mb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono text-zinc-500">Patient Intake Rate</span>
          <span className="text-[10px] font-mono text-cyan-400">+12.4%</span>
        </div>
        <canvas ref={canvasRef} width={300} height={80} className="w-full h-20" />
      </div>

      <div className="mb-3">
        <span className="text-[10px] font-mono text-zinc-500 mb-2 block">Doctor Status</span>
        <div className="space-y-1">
          {doctorsState.map((doc, i) => (
            <div key={doc.name} className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm hover:bg-white/[0.05] transition-all">
              <div>
                <span className="text-[10px] font-mono text-zinc-300">{doc.name}</span>
                <span className="text-[10px] font-mono text-zinc-600 ml-2">{doc.dept}</span>
              </div>
              <div className="flex items-center gap-2">
                {doc.online && <span className="text-[10px] font-mono text-green-500">{doc.patients} patients</span>}
                <button onClick={() => toggleDoctor(i)}>
                  {doc.online ? <ToggleRight className="w-4 h-4 text-green-500" /> : <ToggleLeft className="w-4 h-4 text-zinc-600" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <span className="text-[10px] font-mono text-zinc-500 mb-2 block">Data Permission Access Log</span>
        <div className="space-y-0.5 max-h-28 overflow-y-auto scrollbar-thin">
          {accessLog.map((entry, i) => (
            <div key={i} className="text-[9px] font-mono text-zinc-600 leading-relaxed">{entry}</div>
          ))}
          {accessLog.length === 0 && <span className="text-[10px] font-mono text-zinc-700">No access events yet</span>}
        </div>
      </div>
    </div>
  )
}
