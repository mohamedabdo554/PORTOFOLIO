import { useState, useEffect, useRef } from 'react'
import { Activity, Clock, Heart, Phone, Syringe, AlertCircle, Scan, Shield, Radio, MoveVertical, ExternalLink } from 'lucide-react'

interface PetRecord {
  id: string
  name: string
  type: string
  breed: string
  age: number
  owner: string
  phone: string
  medicalHistory: string[]
  allergies: string[]
}

interface QueueItem {
  id: string
  pet: string
  type: string
  reason: string
  status: 'checking' | 'waiting' | 'emergency' | 'surgery'
  time: string
}

const pets: PetRecord[] = [
  { id: 'pet1', name: 'Luna', type: 'Cat', breed: 'Persian', age: 3, owner: 'Sarah Chen', phone: '+1 (555) 234-5678', medicalHistory: ['Vaccination 2024', 'Dental cleaning 2023'], allergies: ['Seafood'] },
  { id: 'pet2', name: 'Max', type: 'Dog', breed: 'Golden Retriever', age: 5, owner: 'James Wright', phone: '+1 (555) 345-6789', medicalHistory: ['Hip surgery 2024', 'Rabies shot 2024'], allergies: ['None'] },
  { id: 'pet3', name: 'Charlie', type: 'Dog', breed: 'Beagle', age: 2, owner: 'Priya Sharma', phone: '+1 (555) 456-7890', medicalHistory: ['Spayed 2024', 'Microchip'], allergies: ['Chicken'] },
  { id: 'pet4', name: 'Milo', type: 'Cat', breed: 'Siamese', age: 4, owner: 'Ahmed Hassan', phone: '+1 (555) 567-8901', medicalHistory: ['Feline leukemia negative', 'Vaccinated'], allergies: ['Dairy'] },
  { id: 'pet5', name: 'Bella', type: 'Dog', breed: 'French Bulldog', age: 1, owner: 'Emma Müller', phone: '+1 (555) 678-9012', medicalHistory: ['Puppy shots complete'], allergies: ['None'] },
]

const initialQueue: QueueItem[] = [
  { id: 'q1', pet: 'Milo', type: 'Cat', reason: 'Annual check-up', status: 'checking', time: '2:30 PM' },
  { id: 'q2', pet: 'Bella', type: 'Dog', reason: 'Vaccination booster', status: 'waiting', time: '2:45 PM' },
  { id: 'q3', pet: 'Charlie', type: 'Dog', reason: 'Limping — possible sprain', status: 'emergency', time: '3:00 PM' },
  { id: 'q4', pet: 'Max', type: 'Dog', reason: 'Follow-up hip X-ray', status: 'waiting', time: '3:15 PM' },
]

function BiometricAvatar({ name, active }: { name: string; type: string; active: boolean }) {
  const colors = ['#22d3ee', '#f97316', '#4ade80', '#d946ef', '#fbbf24']
  const hue = colors[name.length % colors.length]
  return (
    <div className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${active ? 'scale-110' : ''}`}>
      {active && (
        <div className="absolute inset-0 rounded-full overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent animate-scanner-sweep" style={{ width: '200%' }} />
        </div>
      )}
      <div className={`absolute inset-0 rounded-full border-2 transition-all duration-700 ${active ? 'animate-pulse-ring' : ''}`} style={{ borderColor: `${hue}40` }} />
      <div className="absolute inset-[3px] rounded-full border border-white/[0.06]" />
      <div className="relative z-10 text-lg font-mono font-bold" style={{ color: hue }}>{name[0]}</div>
      {active && <div className="absolute inset-0 rounded-full" style={{ boxShadow: `0 0 20px ${hue}40, 0 0 40px ${hue}20` }} />}
    </div>
  )
}

/* X-Ray / Biometric View — SVG silhouette + radar ring */
function XRayView({ name, type, height: h }: { name: string; type: string; height: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ height: h - 80 }}>
      {/* Radar ring */}
      <div className="absolute w-28 h-28 rounded-full border border-cyan-500/30 animate-spin-slow">
        <div className="absolute top-1/2 left-1/2 w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
      </div>
      <div className="absolute w-36 h-36 rounded-full border border-cyan-500/10 animate-spin-slow" style={{ animationDirection: 'reverse', animationDuration: '12s' }} />
      <div className="absolute w-44 h-44 rounded-full border border-dashed border-cyan-500/5 animate-spin-slow" style={{ animationDuration: '20s' }} />

      {/* SVG silhouette */}
      <svg viewBox="0 0 80 80" className="w-16 h-16 relative z-10" fill="none">
        {type === 'Cat' ? (
          <>
            {/* Cat silhouette */}
            <ellipse cx="40" cy="50" rx="18" ry="14" stroke="#22d3ee" strokeWidth="1.5" fill="rgba(34,211,238,0.05)" />
            {/* Ears */}
            <path d="M25 42 L22 28 L30 38" stroke="#22d3ee" strokeWidth="1.5" fill="none" />
            <path d="M55 42 L58 28 L50 38" stroke="#22d3ee" strokeWidth="1.5" fill="none" />
            {/* Eyes */}
            <ellipse cx="35" cy="47" rx="2" ry="1.5" fill="#22d3ee" opacity="0.6" />
            <ellipse cx="45" cy="47" rx="2" ry="1.5" fill="#22d3ee" opacity="0.6" />
            {/* Nose */}
            <path d="M40 51 L38 53 L42 53 Z" stroke="#22d3ee" strokeWidth="0.8" fill="none" />
            {/* Whiskers */}
            <line x1="28" y1="51" x2="20" y2="49" stroke="#22d3ee" strokeWidth="0.5" opacity="0.4" />
            <line x1="28" y1="52" x2="20" y2="54" stroke="#22d3ee" strokeWidth="0.5" opacity="0.4" />
            <line x1="52" y1="51" x2="60" y2="49" stroke="#22d3ee" strokeWidth="0.5" opacity="0.4" />
            <line x1="52" y1="52" x2="60" y2="54" stroke="#22d3ee" strokeWidth="0.5" opacity="0.4" />
            {/* Tail */}
            <path d="M58 50 Q68 40 64 32" stroke="#22d3ee" strokeWidth="1" fill="none" opacity="0.5" />
          </>
        ) : (
          <>
            {/* Dog silhouette */}
            <ellipse cx="40" cy="50" rx="18" ry="15" stroke="#22d3ee" strokeWidth="1.5" fill="rgba(34,211,238,0.05)" />
            {/* Ears */}
            <path d="M26 40 Q20 30 24 26 Q28 24 30 35" stroke="#22d3ee" strokeWidth="1.5" fill="none" />
            <path d="M54 40 Q60 30 56 26 Q52 24 50 35" stroke="#22d3ee" strokeWidth="1.5" fill="none" />
            {/* Snout */}
            <ellipse cx="40" cy="54" rx="6" ry="4" stroke="#22d3ee" strokeWidth="0.8" fill="none" opacity="0.5" />
            {/* Nose */}
            <ellipse cx="40" cy="52" rx="2" ry="1.5" fill="#22d3ee" opacity="0.4" />
            {/* Eyes */}
            <ellipse cx="35" cy="46" rx="2" ry="2" fill="#22d3ee" opacity="0.6" />
            <ellipse cx="45" cy="46" rx="2" ry="2" fill="#22d3ee" opacity="0.6" />
            {/* Tail */}
            <path d="M58 48 Q65 42 62 35" stroke="#22d3ee" strokeWidth="1.5" fill="none" opacity="0.5" />
          </>
        )}
      </svg>

      {/* Bio-scan label */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 text-[8px] font-mono text-cyan-500/60">
        <Radio className="w-2.5 h-2.5" />
        <span>BIO-SCAN: {name.toUpperCase()}</span>
      </div>
    </div>
  )
}

const statusOpts: QueueItem['status'][] = ['waiting', 'checking', 'surgery', 'emergency']

export default function VetClinicCRM({ onLog }: { onLog?: (msg: string) => void }) {
  const [selectedPet, setSelectedPet] = useState<PetRecord | null>(null)
  const [queue, setQueue] = useState(initialQueue)
  const [dailyRevenue, setDailyRevenue] = useState(4820)
  const [patientCount, setPatientCount] = useState(24)
  const [xrayMode, setXrayMode] = useState(false)
  const [draggedQ, setDraggedQ] = useState<string | null>(null)
  const dragOverRef = useRef<string | null>(null)
  const revenueCanvasRef = useRef<HTMLCanvasElement>(null)
  const patientsCanvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const t = setInterval(() => {
      setQueue(prev => {
        const next = [...prev]
        const doneIdx = next.findIndex(q => q.status === 'checking')
        if (doneIdx >= 0) {
          const done = next.splice(doneIdx, 1)[0]
          onLog?.(`Vet Clinic: ${done.pet} check-up completed — ${done.reason}`)
          setDailyRevenue(r => r + Math.floor(Math.random() * 200) + 80)
          setPatientCount(p => p + 1)
        }
        const nextWaiting = next.findIndex(q => q.status === 'waiting')
        if (nextWaiting >= 0) {
          next[nextWaiting] = { ...next[nextWaiting], status: 'checking' }
        }
        if (Math.random() > 0.7) {
          const newPets = ['Coco', 'Oreo', 'Simba', 'Lucy', 'Daisy']
          const newReasons = ['Skin rash', 'Ear infection', 'Dental check', 'Weight check', 'Allergy consult']
          next.push({
            id: `q-${Date.now()}`,
            pet: newPets[Math.floor(Math.random() * newPets.length)],
            type: Math.random() > 0.5 ? 'Dog' : 'Cat',
            reason: newReasons[Math.floor(Math.random() * newReasons.length)],
            status: 'waiting',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          })
          onLog?.('Vet Clinic: New patient added to waiting queue')
        }
        return next.slice(0, 8)
      })
    }, 6000)
    return () => clearInterval(t)
  }, [onLog])

  // Charts
  useEffect(() => {
    const c = revenueCanvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const data = Array.from({ length: 20 }, () => 3000 + Math.random() * 3000)
    data[data.length - 1] = dailyRevenue
    const w = c.width, h = c.height
    ctx.clearRect(0, 0, w, h)
    ctx.beginPath()
    ctx.strokeStyle = 'rgba(34,211,238,0.7)'
    ctx.lineWidth = 2
    data.forEach((v, i) => {
      const x = (i / (data.length - 1)) * w
      const y = h - (v / Math.max(...data)) * h
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()
    ctx.shadowColor = 'rgba(34,211,238,0.3)'
    ctx.shadowBlur = 8
    ctx.beginPath()
    data.forEach((v, i) => {
      const x = (i / (data.length - 1)) * w
      const y = h - (v / Math.max(...data)) * h
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()
    ctx.shadowBlur = 0
    const grad = ctx.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, 'rgba(34,211,238,0.15)')
    grad.addColorStop(1, 'rgba(34,211,238,0)')
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath()
    ctx.fillStyle = grad; ctx.fill()
  }, [dailyRevenue])

  useEffect(() => {
    const c = patientsCanvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const data = Array.from({ length: 20 }, () => 10 + Math.random() * 20)
    data[data.length - 1] = patientCount
    const w = c.width, h = c.height
    ctx.clearRect(0, 0, w, h)
    ctx.beginPath()
    ctx.strokeStyle = 'rgba(74,222,128,0.7)'
    ctx.lineWidth = 2
    data.forEach((v, i) => {
      const x = (i / (data.length - 1)) * w
      const y = h - (v / Math.max(...data)) * h
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()
    ctx.shadowColor = 'rgba(74,222,128,0.3)'
    ctx.shadowBlur = 8
    ctx.beginPath()
    data.forEach((v, i) => {
      const x = (i / (data.length - 1)) * w
      const y = h - (v / Math.max(...data)) * h
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()
    ctx.shadowBlur = 0
    const grad = ctx.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, 'rgba(74,222,128,0.15)')
    grad.addColorStop(1, 'rgba(74,222,128,0)')
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath()
    ctx.fillStyle = grad; ctx.fill()
  }, [patientCount])

  // Drag-and-drop queue status
  const cycleStatus = (qId: string) => {
    setQueue(prev => prev.map(q => {
      if (q.id !== qId) return q
      const idx = statusOpts.indexOf(q.status)
      const nextStatus = statusOpts[(idx + 1) % statusOpts.length]
      onLog?.(`Vet Clinic: ${q.pet} moved to ${nextStatus.toUpperCase()}`)
      return { ...q, status: nextStatus }
    }))
  }

  const handleQDragStart = (e: React.DragEvent, qId: string) => {
    e.dataTransfer.setData('text/plain', qId)
    setDraggedQ(qId)
  }
  const handleQDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault()
    dragOverRef.current = targetId
  }
  const handleQDrop = () => {
    if (draggedQ && dragOverRef.current && draggedQ !== dragOverRef.current) {
      setQueue(prev => {
        const arr = [...prev]
        const fromIdx = arr.findIndex(q => q.id === draggedQ)
        const toIdx = arr.findIndex(q => q.id === dragOverRef.current)
        if (fromIdx < 0 || toIdx < 0) return prev
        const [moved] = arr.splice(fromIdx, 1)
        arr.splice(toIdx, 0, moved)
        return arr
      })
    }
    setDraggedQ(null)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.06] bg-gradient-to-r from-rose-500/5 to-transparent">
        <div className="relative">
          <Heart className="w-4 h-4 text-rose-400" />
          <Scan className="w-2 h-2 text-cyan-400 absolute -top-1 -right-1 animate-pulse" />
        </div>
        <span className="text-[11px] font-mono text-zinc-300 font-semibold">VetClinic CRM</span>
        <span className="text-[9px] font-mono text-green-500/70 ml-auto flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> ONLINE
        </span>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left — Pet Records */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-white/[0.04]">
            <p className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-cyan-400" />
              Patient Records — Biometric Database
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {pets.map(pet => (
                <button
                  key={pet.id}
                  onClick={() => { setSelectedPet(pet); onLog?.(`Vet Clinic: Viewing ${pet.name}'s medical record`) }}
                  className={`p-2.5 rounded-xl border text-left transition-all duration-300 ${
                    selectedPet?.id === pet.id
                      ? 'border-cyan-500/40 bg-cyan-500/10 shadow-[0_0_15px_rgba(34,211,238,0.1)]'
                      : 'border-white/[0.06] bg-white/[0.02] hover:border-rose-500/30 hover:shadow-[0_0_15px_rgba(244,63,94,0.08)]'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <BiometricAvatar name={pet.name} type={pet.type} active={selectedPet?.id === pet.id} />
                    <div>
                      <span className="text-[10px] font-mono font-semibold text-zinc-200">{pet.name}</span>
                      <p className="text-[8px] font-mono text-zinc-600">{pet.breed} · {pet.age}y</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-[8px]">{pet.type === 'Cat' ? '🐱' : '🐕'}</span>
                    <span className="text-[8px] font-mono text-zinc-700">{pet.owner}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selectedPet && !xrayMode && (
            <div className="flex-1 overflow-y-auto scrollbar-cyber p-3 space-y-3">
              <div className="p-3 rounded-xl border border-white/[0.06] bg-gradient-to-br from-white/[0.02] to-transparent space-y-2">
                <div className="flex items-center gap-3">
                  <BiometricAvatar name={selectedPet.name} type={selectedPet.type} active={true} />
                  <div>
                    <p className="text-[11px] font-mono font-bold text-zinc-200">{selectedPet.name}</p>
                    <p className="text-[9px] font-mono text-zinc-500">{selectedPet.breed} · {selectedPet.age} years old</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[9px] font-mono text-zinc-500">
                  <Phone className="w-3 h-3" />
                  <span>{selectedPet.owner}: {selectedPet.phone}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/[0.04] to-transparent space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Syringe className="w-3 h-3 text-cyan-400" />
                  <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-wider">Medical History</span>
                </div>
                {selectedPet.medicalHistory.map((h, i) => (
                  <p key={i} className="text-[10px] font-mono text-zinc-400 flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-cyan-400/60" /> {h}
                  </p>
                ))}
              </div>

              <div className="p-3 rounded-xl border border-rose-500/20 bg-gradient-to-br from-rose-500/[0.04] to-transparent space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <AlertCircle className="w-3 h-3 text-rose-400" />
                  <span className="text-[9px] font-mono text-rose-400 uppercase tracking-wider">Allergies</span>
                </div>
                {selectedPet.allergies.map((a, i) => (
                  <p key={i} className="text-[10px] font-mono text-zinc-400 flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-rose-400/60" /> {a}
                  </p>
                ))}
              </div>
            </div>
          )}

          {selectedPet && xrayMode && (
            <div className="flex-1" ref={el => { if (el) el.getBoundingClientRect() }}>
              <XRayView name={selectedPet.name} type={selectedPet.type} height={300} />
            </div>
          )}

          {!selectedPet && (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[10px] font-mono text-zinc-700">Select a patient to view medical records</p>
            </div>
          )}
        </div>

        {/* Right — Queue + Analytics */}
        <div className="w-48 md:w-60 border-l border-white/[0.06] flex flex-col bg-gradient-to-l from-white/[0.01] to-transparent">
          {/* X-Ray toggle */}
          <div className="p-2 border-b border-white/[0.04]">
            <button
              onClick={() => { setXrayMode(!xrayMode); onLog?.(`Vet Clinic: ${xrayMode ? 'Standard' : 'X-Ray/Biometric'} view toggled`) }}
              className={`w-full flex items-center justify-center gap-1.5 px-2 py-1 rounded-lg text-[9px] font-mono transition-all duration-300 border ${
                xrayMode
                  ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.1)]'
                  : 'border-white/[0.06] text-zinc-600 hover:border-cyan-500/20'
              }`}
            >
              <Scan className={`w-3 h-3 ${xrayMode ? 'text-cyan-400' : ''}`} />
              {xrayMode ? 'X-RAY ACTIVE' : 'X-Ray / Biometric View'}
            </button>
          </div>

          {/* Live Queue — drag-and-drop reorder + click status cycle */}
          <div className="flex-1 overflow-y-auto scrollbar-cyber p-3 space-y-1.5">
            <p className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Clock className="w-3 h-3 text-cyan-400" />
              Live Queue
              <span className="ml-auto text-[8px] text-zinc-800">drag / click status</span>
            </p>
            {queue.map(q => (
              <div
                key={q.id}
                draggable
                onDragStart={e => handleQDragStart(e, q.id)}
                onDragOver={e => handleQDragOver(e, q.id)}
                onDrop={handleQDrop}
                className={`p-2 rounded-lg border text-[9px] font-mono transition-all duration-300 cursor-pointer active:scale-[0.98] ${
                  q.status === 'emergency' ? 'border-red-500/40 bg-red-500/[0.06] shadow-[0_0_10px_rgba(239,68,68,0.08)]' :
                  q.status === 'surgery' ? 'border-purple-500/40 bg-purple-500/[0.06] shadow-[0_0_10px_rgba(168,85,247,0.08)]' :
                  q.status === 'checking' ? 'border-cyan-500/40 bg-cyan-500/[0.06] shadow-[0_0_10px_rgba(34,211,238,0.08)]' :
                  'border-white/[0.04] bg-white/[0.02]'
                } ${draggedQ === q.id ? 'opacity-50 scale-95' : ''}`}
                onClick={() => cycleStatus(q.id)}
              >
                <div className="flex items-center justify-between">
                  <span className="text-zinc-300">{q.pet}</span>
                  <div className="flex items-center gap-1">
                    <MoveVertical className="w-2.5 h-2.5 text-zinc-700 cursor-grab" />
                    <span className={`px-1 py-0.5 rounded text-[8px] uppercase font-bold ${
                      q.status === 'emergency' ? 'bg-red-500/20 text-red-400 animate-pulse' :
                      q.status === 'surgery' ? 'bg-purple-500/20 text-purple-400' :
                      q.status === 'checking' ? 'bg-cyan-500/20 text-cyan-400' :
                      'bg-zinc-800 text-zinc-600'
                    }`}>
                      {q.status === 'emergency' ? '🚨 EMERGENCY' : q.status.toUpperCase()}
                    </span>
                  </div>
                </div>
                <p className="text-zinc-600 mt-0.5">{q.reason}</p>
                <p className="text-zinc-800 mt-0.5">{q.time}</p>
              </div>
            ))}
          </div>

          {/* Analytics */}
          <div className="border-t border-white/[0.06] p-3 space-y-3">
            <p className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider flex items-center gap-1">
              <Activity className="w-3 h-3 text-emerald-400" />
              Analytics Dashboard
            </p>
            <div>
              <div className="flex justify-between text-[9px] font-mono mb-1">
                <span className="text-zinc-500">Daily Revenue</span>
                <span className="text-emerald-400 font-bold animate-glow-pulse">${dailyRevenue}</span>
              </div>
              <canvas ref={revenueCanvasRef} width={200} height={50} className="w-full h-10 rounded" />
            </div>
            <div>
              <div className="flex justify-between text-[9px] font-mono mb-1">
                <span className="text-zinc-500">Patients Today</span>
                <span className="text-cyan-400 font-bold">{patientCount}</span>
              </div>
              <canvas ref={patientsCanvasRef} width={200} height={50} className="w-full h-10 rounded" />
            </div>
            <div className="space-y-1.5">
              <div>
                <div className="flex justify-between text-[8px] font-mono text-zinc-600 mb-0.5">
                  <span>Bed Occupancy</span>
                  <span>68%</span>
                </div>
                <div className="h-1 rounded-full bg-white/[0.04] overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-700 ease-out" style={{ width: '68%', boxShadow: '0 0 8px rgba(34,211,238,0.3)' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[8px] font-mono text-zinc-600 mb-0.5">
                  <span>Staff Utilization</span>
                  <span>82%</span>
                </div>
                <div className="h-1 rounded-full bg-white/[0.04] overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-500 transition-all duration-700 ease-out" style={{ width: '82%', boxShadow: '0 0 8px rgba(74,222,128,0.3)' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <a
          href="https://vet-clinic-psi.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 px-3 py-2 text-[9px] font-mono text-cyan-500/40 hover:text-cyan-300 hover:bg-cyan-500/[0.04] transition-all border-t border-white/[0.04]"
        >
          <ExternalLink className="w-2.5 h-2.5" />
          Live Demo — vet-clinic-psi.vercel.app
        </a>
      </div>
    </div>
  )
}
