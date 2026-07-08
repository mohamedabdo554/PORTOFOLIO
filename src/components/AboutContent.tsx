import { useState, useEffect, useRef } from 'react'
import { CheckCircle, MapPin, Briefcase, Cpu, Radio, Code, ChevronRight, Globe, FileText, Star } from 'lucide-react'

const bioLines = [
  'Architecting real-time, full-stack SaaS solutions — from concurrent WebSocket systems to pixel-perfect frontend experiences.',
]

const metrics = [
  { icon: Briefcase, label: 'Experience', value: '3+ Years', desc: 'Full-Stack Development', color: '#22d3ee' },
  { icon: Cpu, label: 'Specialty', value: 'Real-Time Systems', desc: 'React, Next.js, Node.js, PostgreSQL, WebSocket Integration.', color: '#f97316' },
  { icon: MapPin, label: 'Location', value: 'Egypt', desc: 'Remote · Global Timezone Flexible', color: '#4ade80' },
  { icon: Globe, label: 'Availability', value: 'Open for Offers', desc: 'Full-Time & Remote Contract Roles', color: '#d946ef' },
]

const timeline = [
  {
    year: '2024',
    title: 'Real-Time Systems Architect',
    desc: 'Built multi-tenant real-time platforms handling concurrent connections at scale.',
    achievements: ['Live order-sync systems', 'Scalable WebSocket infrastructure', 'High-concurrency API design'],
  },
  {
    year: '2026',
    title: 'Full-Stack Platform Architect',
    desc: 'Designed "Mohammed OS" — an interactive OS-style portfolio from scratch.',
    achievements: ['Custom terminal + virtual file system', 'Window-manager architecture', 'Real-time sandbox demos'],
  },
]

const highlights = [
  '3+ Years Experience',
  '20+ Production Applications',
  'Real-Time Systems (WebSockets)',
  'Custom Window-Manager Architecture',
  'Sub-50ms API Response Times',
]

function useTypewriter(text: string, speed: number, delay: number) {
  const [displayed, setDisplayed] = useState('')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => {
    const delayTimer = setTimeout(() => {
      let idx = 0
      setDisplayed('')
      const t = setInterval(() => {
        idx++
        setDisplayed(text.slice(0, idx))
        if (idx >= text.length) clearInterval(t)
      }, speed)
      intervalRef.current = t
    }, delay)
    return () => {
      clearTimeout(delayTimer)
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [text, speed, delay])
  return displayed
}

function TypingText({ text, speed = 12, delay = 0 }: { text: string; speed?: number; delay?: number }) {
  const displayed = useTypewriter(text, speed, delay)
  return (
    <span>
      {displayed}
      {displayed.length < text.length && <span className="inline-block w-1 h-3 bg-cyan-400 animate-pulse ml-px align-middle" />}
    </span>
  )
}

export default function AboutContent({ onLog }: { onLog?: (msg: string) => void }) {
  const [downloading, setDownloading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const [activeTimeline, setActiveTimeline] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const downloadRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => { if (downloadRef.current) clearInterval(downloadRef.current) }
  }, [])

  const handleDownload = () => {
    if (downloading || done) return
    setDownloading(true)
    setProgress(0)
    onLog?.('Initiating secure CV download from Mohammed\'s CDN')
    downloadRef.current = setInterval(() => {
      setProgress(p => {
        const next = p + Math.random() * 12 + 4
        if (next >= 100) {
          if (downloadRef.current) clearInterval(downloadRef.current)
          downloadRef.current = null
          setDownloading(false)
          setDone(true)
          onLog?.('CV downloaded successfully — CV.pdf')
          const a = document.createElement('a')
          a.href = '/CV.pdf'
          a.download = 'CV.pdf'
          a.click()
          setTimeout(() => setDone(false), 5000)
          return 100
        }
        return Math.min(100, next)
      })
    }, 180)
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Avatar — full width on mobile, sidebar on desktop */}
        <div className="w-full md:w-48 md:shrink-0 md:border-r md:border-white/[0.06] flex flex-col items-center justify-center p-4 md:p-4 bg-gradient-to-b from-white/[0.01] to-transparent backdrop-blur-sm md:backdrop-blur-none">
          <style>{`
            @keyframes rCW   { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
            @keyframes rCCW  { 0%{transform:rotate(360deg)} 100%{transform:rotate(0deg)} }
            @keyframes rFst  { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
            @keyframes rSlw  { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
            @keyframes rPrsm { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
            @keyframes sonarExpand {
              0%{transform:scale(0.4);opacity:0.6}
              100%{transform:scale(2.5);opacity:0}
            }
            @keyframes sonarExpand2 {
              0%{transform:scale(0.4);opacity:0.4}
              100%{transform:scale(2.8);opacity:0}
            }
            @keyframes sonarExpand3 {
              0%{transform:scale(0.3);opacity:0.3}
              100%{transform:scale(3);opacity:0}
            }
            @keyframes sonarExpand4 {
              0%{transform:scale(0.5);opacity:0.2}
              100%{transform:scale(2);opacity:0}
            }
            @keyframes haloFlare {
              0%,100%{opacity:0;transform:scale(0.6)}
              5%{opacity:0;transform:scale(0.7)}
              9%{opacity:1;transform:scale(1.4)}
              14%{opacity:0.7;transform:scale(1.8)}
              18%{opacity:0.2;transform:scale(2.4)}
              26%{opacity:0;transform:scale(0.8)}
            }
            @keyframes corePulse {
              0%,100%{box-shadow:0 0 15px rgba(34,211,238,0.12),0 0 40px rgba(34,211,238,0.06),0 0 80px rgba(56,189,248,0.03)}
              50%{box-shadow:0 0 35px rgba(34,211,238,0.3),0 0 80px rgba(34,211,238,0.12),0 0 140px rgba(56,189,248,0.07),0 0 200px rgba(34,211,238,0.03)}
            }
            @keyframes avatarBreathe {
              0%,100%{transform:scale(1)}
              50%{transform:scale(1.025)}
            }
            @keyframes shimmer {
              0%{transform:translateX(-120%) rotate(-20deg)}
              35%{transform:translateX(220%) rotate(-20deg)}
              100%{transform:translateX(220%) rotate(-20deg)}
            }
            @keyframes dustDrift {
              0%{transform:translate(0,0) scale(1);opacity:0}
              15%{opacity:0.7}
              85%{opacity:0.7}
              100%{transform:translate(var(--dx),var(--dy)) scale(0.15);opacity:0}
            }
            @keyframes dustDrift2 {
              0%{transform:translate(0,0) scale(1);opacity:0}
              10%{opacity:0.5}
              80%{opacity:0.5}
              100%{transform:translate(var(--dx),var(--dy)) scale(0.1);opacity:0}
            }

            /* ── Ring masks ── */
            .rm-inner  { mask:radial-gradient(circle,transparent 76%,black 78%,black 100%); -webkit-mask:radial-gradient(circle,transparent 76%,black 78%,black 100%); }
            .rm-main   { mask:radial-gradient(circle,transparent 62%,black 64%,black 100%); -webkit-mask:radial-gradient(circle,transparent 62%,black 64%,black 100%); }
            .rm-wide   { mask:radial-gradient(circle,transparent 52%,black 54%,black 100%); -webkit-mask:radial-gradient(circle,transparent 52%,black 54%,black 100%); }
            .rm-ray    { mask:radial-gradient(circle,transparent 36%,black 38%,black 100%); -webkit-mask:radial-gradient(circle,transparent 36%,black 38%,black 100%); }
            .rm-accent { mask:radial-gradient(circle,transparent 82%,transparent 84%,black 85%,black 88%,transparent 89%); -webkit-mask:radial-gradient(circle,transparent 82%,transparent 84%,black 85%,black 88%,transparent 89%); }
            .flip-card { transform-style: preserve-3d; transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1); }
            .flip-card.flipped { transform: rotateY(180deg); }
            .face { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
          `}</style>

          <div className="relative w-20 h-20 md:w-28 md:h-28 mb-3 md:mb-4" style={{ perspective: '600px' }}>
            {/* Flip toggle */}
            <button
              onClick={() => setFlipped(f => !f)}
              className="absolute -bottom-[22px] right-0 z-20 w-11 h-11 rounded-full flex items-center justify-center text-xs font-mono cursor-pointer active:scale-90 transition-transform"
              style={{
                background: '#02040a',
                border: '1px solid rgba(34,211,238,0.25)',
                color: '#22d3ee',
                boxShadow: '0 0 8px rgba(34,211,238,0.15)',
              }}
              title="HOLO TOGGLE"
            >⟳</button>

            <div className={`flip-card ${flipped ? 'flipped' : ''} w-full h-full`} style={{ position: 'relative' }}>

              {/* ════ FRONT FACE ════ */}
              <div className="face w-full h-full" style={{
                transform: 'perspective(600px) rotateX(calc(var(--cursor-ny, 0) * 3deg)) rotateY(calc(var(--cursor-nx, 0) * 3deg))',
                transition: 'transform 0.15s ease-out',
                willChange: 'transform',
              }}>
                {/* Sonar pulse rings */}
                <div className="absolute inset-0 rounded-full pointer-events-none" style={{ animation: 'sonarExpand 3s ease-out 0s infinite' }}>
                  <div className="w-full h-full rounded-full border border-cyan-400/20" style={{ boxShadow: '0 0 20px rgba(34,211,238,0.05)' }} />
                </div>
                <div className="absolute inset-0 rounded-full pointer-events-none" style={{ animation: 'sonarExpand2 3s ease-out 1.5s infinite' }}>
                  <div className="w-full h-full rounded-full border border-cyan-500/15" style={{ boxShadow: '0 0 15px rgba(34,211,238,0.03)' }} />
                </div>
                <div className="absolute inset-0 rounded-full pointer-events-none" style={{ animation: 'sonarExpand3 4s ease-out 2s infinite' }}>
                  <div className="w-full h-full rounded-full border border-fuchsia-400/15" style={{ boxShadow: '0 0 15px rgba(217,70,239,0.04)' }} />
                </div>
                <div className="absolute inset-0 rounded-full pointer-events-none" style={{ animation: 'sonarExpand4 2.5s ease-out 0.8s infinite' }}>
                  <div className="w-full h-full rounded-full border border-cyan-300/10" />
                </div>

                {/* Sunburst rays */}
                <div className="absolute -inset-12 rounded-full rm-ray pointer-events-none" style={{ animation: 'rSlw 25s linear infinite' }}>
                  <div className="w-full h-full rounded-full" style={{
                    background: 'repeating-conic-gradient(from 0deg, transparent 0deg, transparent 2deg, rgba(34,211,238,0.06) 2deg, rgba(34,211,238,0.06) 2.5deg, transparent 2.5deg, transparent 12deg)',
                  }} />
                </div>

                {/* Dust particles */}
                <div className="absolute -inset-10 pointer-events-none overflow-visible">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="absolute w-[2px] h-[2px] rounded-full" style={{
                      background: '#22d3ee',
                      top: `${25 + Math.sin(i * 1.7) * 35}%`,
                      left: `${25 + Math.cos(i * 1.7) * 35}%`,
                      animation: `dustDrift ${4 + i * 0.6}s ease-in-out ${i * 1.1}s infinite`,
                      '--dx': `${50 + i * 15}px`,
                      '--dy': `${-30 - i * 10}px`,
                      boxShadow: '0 0 5px rgba(34,211,238,0.9)',
                    } as React.CSSProperties} />
                  ))}
                  {[...Array(3)].map((_, i) => (
                    <div key={i+5} className="absolute w-[1.5px] h-[1.5px] rounded-full" style={{
                      background: '#d946ef',
                      top: `${30 + Math.sin(i * 2.3) * 30}%`,
                      left: `${30 + Math.cos(i * 2.3) * 30}%`,
                      animation: `dustDrift2 ${5 + i * 0.8}s ease-in-out ${i * 1.5}s infinite`,
                      '--dx': `${-40 + i * 12}px`,
                      '--dy': `${40 - i * 10}px`,
                      boxShadow: '0 0 4px rgba(217,70,239,0.7)',
                    } as React.CSSProperties} />
                  ))}
                </div>

                {/* Flare burst */}
                <div className="absolute -inset-12 rounded-full pointer-events-none" style={{ animation: 'haloFlare 3.2s ease-in-out infinite' }}>
                  <div className="w-full h-full rounded-full" style={{
                    background: 'radial-gradient(circle, rgba(34,211,238,0.12) 0%, rgba(34,211,238,0.06) 25%, rgba(217,70,239,0.02) 50%, transparent 70%)',
                  }} />
                </div>

                {/* Outer prismatic ring */}
                <div className="absolute -inset-[26px] rounded-full" style={{
                  border: '1.5px solid transparent',
                  borderRadius: '9999px',
                  background: 'conic-gradient(from 0deg, rgba(34,211,238,0.2), rgba(56,189,248,0.15), rgba(217,70,239,0.2), rgba(34,211,238,0.2)) border-box',
                  WebkitMask: 'radial-gradient(circle, transparent 77%, black 77.5%, black 80%, transparent 80.5%)',
                  mask: 'radial-gradient(circle, transparent 77%, black 77.5%, black 80%, transparent 80.5%)',
                  animation: 'rPrsm 12s linear infinite',
                  filter: 'drop-shadow(0 0 12px rgba(34,211,238,0.15))',
                }} />

                {/* Ring 4 — outer sparse particles, slow CW */}
                <div className="absolute -inset-[18px] rounded-full rm-wide pointer-events-none" style={{ animation: 'rCW 6s linear infinite' }}>
                  <div className="w-full h-full rounded-full" style={{
                    background: 'repeating-conic-gradient(from 0deg, transparent 0deg, transparent 6deg, rgba(34,211,238,0.85) 6deg, rgba(34,211,238,0.85) 7deg, transparent 7deg, transparent 36deg)',
                    filter: 'drop-shadow(0 0 10px rgba(34,211,238,0.5))',
                  }} />
                </div>

                {/* Ring 3 — dense sky-blue particles, CCW */}
                <div className="absolute -inset-[11px] rounded-full rm-main pointer-events-none" style={{ animation: 'rCCW 4.5s linear infinite' }}>
                  <div className="w-full h-full rounded-full" style={{
                    background: 'repeating-conic-gradient(from 12deg, transparent 0deg, transparent 2.5deg, rgba(34,211,238,0.8) 2.5deg, rgba(34,211,238,0.8) 4deg, transparent 4deg, transparent 20deg)',
                    filter: 'drop-shadow(0 0 7px rgba(34,211,238,0.4))',
                  }} />
                </div>

                {/* Ring 2 — orbiting data satellites */}
                <div className="absolute -inset-[14px] rounded-full pointer-events-none" style={{ animation: 'rCW 7s linear infinite' }}>
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{
                      width: '5px', height: '5px',
                      transformOrigin: 'center center',
                      transform: `translate(-2.5px, -2.5px)`,
                    }}>
                      <div className="w-full h-full rounded-full" style={{
                        background: i % 2 === 0 ? '#22d3ee' : '#c084fc',
                        boxShadow: `0 0 8px ${i % 2 === 0 ? 'rgba(34,211,238,0.9)' : 'rgba(217,70,239,0.7)'}`,
                        animation: 'corePulse 1.5s ease-in-out infinite',
                      }} />
                    </div>
                  ))}
                </div>

                {/* Ring 1 — inner rush, very fast CCW particles */}
                <div className="absolute -inset-[5px] rounded-full rm-inner pointer-events-none" style={{ animation: 'rFst 2.2s linear infinite' }}>
                  <div className="w-full h-full rounded-full" style={{
                    background: 'repeating-conic-gradient(from 5deg, transparent 0deg, transparent 1.5deg, rgba(34,211,238,0.9) 1.5deg, rgba(34,211,238,0.9) 2.5deg, transparent 2.5deg, transparent 14deg)',
                    filter: 'drop-shadow(0 0 6px rgba(34,211,238,0.6))',
                  }} />
                </div>

                {/* Accent ring — thin fuchsia line */}
                <div className="absolute -inset-[7px] rounded-full rm-accent pointer-events-none" style={{ animation: 'rCCW 2s linear infinite' }}>
                  <div className="w-full h-full rounded-full" style={{
                    background: 'repeating-conic-gradient(from 0deg, transparent 0deg, transparent 9deg, rgba(217,70,239,0.7) 9deg, rgba(217,70,239,0.7) 10deg, transparent 10deg, transparent 24deg)',
                    filter: 'drop-shadow(0 0 4px rgba(217,70,239,0.4))',
                  }} />
                </div>

                {/* Core glow */}
                <div className="absolute -inset-1.5 rounded-full pointer-events-none" style={{
                  background: 'radial-gradient(circle, rgba(34,211,238,0.18) 0%, rgba(56,189,248,0.1) 35%, rgba(217,70,239,0.04) 60%, transparent 80%)',
                  animation: 'corePulse 2.2s ease-in-out infinite',
                }} />

                {/* Shimmer sweep across avatar */}
                <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none" style={{ animation: 'shimmer 4s ease-in-out infinite' }}>
                  <div className="w-full h-full" style={{
                    background: 'linear-gradient(110deg, transparent 30%, rgba(34,211,238,0.08) 45%, rgba(217,70,239,0.05) 50%, rgba(34,211,238,0.08) 55%, transparent 70%)',
                  }} />
                </div>

                {/* Avatar photo */}
                <div className="absolute inset-0.5 rounded-full bg-[#02040a] flex items-center justify-center overflow-hidden border border-cyan-500/25" style={{
                  animation: 'avatarBreathe 3s ease-in-out infinite',
                  boxShadow: '0 0 20px rgba(34,211,238,0.1), inset 0 0 20px rgba(34,211,238,0.05)',
                }}>
                  <img
                    src="https://i.postimg.cc/C5C9twyR/Whats-App-Image-2026-05-26-at-3-13-41-AM.jpg"
                    alt="Mohammed" loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(0deg,transparent_48%,rgba(34,211,238,0.08)_50%,transparent_52%)] bg-[length:100%_4px] animate-scanline" />
                </div>
              </div>

              {/* ════ BACK FACE (CYBER PROFILE) ════ */}
              <div className="face absolute inset-0 rounded-full bg-gradient-to-b from-[#02040a] to-[#0a0a18] border border-cyan-500/15 overflow-hidden flex flex-col items-center justify-center p-2 md:p-3" style={{
                transform: 'rotateY(180deg)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}>
                <div className="w-[18px] h-[18px] md:w-[24px] md:h-[24px] rounded-full border-2 border-cyan-400/40 flex items-center justify-center mb-1 md:mb-1.5">
                  <span className="text-[7px] md:text-[8px] font-mono font-bold text-cyan-400">M</span>
                </div>
                <div className="text-[6px] md:text-[7px] font-mono text-cyan-500/60 tracking-widest mb-0.5">SYSTEM</div>
                <div className="text-[6px] md:text-[7px] font-mono font-bold text-cyan-300 mb-1.5 md:mb-2 leading-tight text-center">MOHAMMED_OS v3</div>
                <div className="w-full h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent mb-1.5 md:mb-2" />
                <div className="space-y-0.5 text-[5px] md:text-[6px] font-mono leading-tight w-full px-1">
                  <div className="flex justify-between"><span className="text-zinc-500">ROLE</span><span className="text-cyan-300">FULL-STACK ENG</span></div>
                  <div className="flex justify-between"><span className="text-zinc-500">STATUS</span><span className="text-green-400">● ACTIVE</span></div>
                  <div className="flex justify-between"><span className="text-zinc-500">LOCATION</span><span className="text-zinc-300">EGYPT</span></div>
                  <div className="flex justify-between"><span className="text-zinc-500">NODES</span><span className="text-fuchsia-300">4 ONLINE</span></div>
                </div>
              </div>

            </div>
          </div>

          {/* Title block — mobile */}
          <div className="md:hidden flex flex-col items-center mb-2">
            <p className="text-[11px] font-mono font-bold text-zinc-200 text-center">MOHAMMED //</p>
            <p className="text-[8px] font-mono text-cyan-400/60 text-center tracking-widest">[ABOUT ME]</p>
            <p className="text-[9px] font-mono text-cyan-300/90 text-center mt-0.5" style={{ textShadow: '0 0 8px rgba(34,211,238,0.4)' }}>SENIOR FULL-STACK ENGINEER</p>
          </div>

          {/* Title block — desktop */}
          <p className="hidden md:block text-[12px] font-mono font-bold text-zinc-200 text-center tracking-wider">MOHAMMED //</p>
          <p className="hidden md:block text-[9px] font-mono text-cyan-400/60 text-center tracking-[0.15em] mt-0.5 mb-1">[ABOUT ME]</p>
          <p className="hidden md:block text-[10px] font-mono text-center mb-2 leading-tight px-2" style={{
            color: '#22d3ee',
            textShadow: '0 0 10px rgba(34,211,238,0.6), 0 0 30px rgba(34,211,238,0.2)',
          }}>SENIOR FULL-STACK ENGINEER</p>

          <div className="hidden md:flex items-center gap-1.5 mb-4 text-[8px] font-mono text-zinc-700">
            <Radio className="w-2.5 h-2.5 text-green-500/60" />
            <span>BIOMETRIC: VERIFIED</span>
          </div>

          {/* Download Resume — full width on mobile */}
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="relative w-full rounded-xl font-mono bg-[#02040a] border-0 disabled:opacity-70 transition-all duration-300 group active:scale-95 overflow-hidden"
            style={{
              boxShadow: '0 0 20px rgba(34,211,238,0.1), 0 0 40px rgba(74,222,128,0.05)',
            }}
          >
            {/* Animated gradient border */}
            <div className="absolute inset-0 rounded-xl" style={{
              padding: '1px',
              background: 'conic-gradient(from var(--angle, 0deg), #22d3ee, #4ade80, #22d3ee, #d946ef, #22d3ee)',
              animation: 'spinSlow 3s linear infinite',
              WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
            }} />
            {/* Inner background */}
            <div className="relative flex items-center justify-center gap-2.5 w-full px-4 py-3 md:py-2.5 rounded-[11px] bg-gradient-to-br from-[#02040a] via-[#0a0a18] to-[#02040a] text-white transition-all duration-300 group-hover:bg-gradient-to-br group-hover:from-[#05071a] group-hover:via-[#0f0f1e] group-hover:to-[#05071a]">
              <div className="absolute inset-0 rounded-[11px] opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{
                background: 'radial-gradient(circle at 30% 30%, rgba(34,211,238,0.08), transparent 70%)',
              }} />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              {downloading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> <span className="text-[clamp(0.5rem,2.5vw,0.625rem)] font-sans tracking-wider">Decrypting Secure Payload...</span></>
              ) : done ? (
                <><CheckCircle className="w-4 h-4 text-green-400" /> <span className="text-[clamp(0.5rem,2.5vw,0.625rem)] font-sans text-green-400 tracking-wider">✓ Delivered</span></>
              ) : (
                <><FileText className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors relative z-10" />
                  <span className="relative z-10 flex flex-col items-start leading-tight">
                    <span className="text-[clamp(0.55rem,2.8vw,0.7rem)] font-bold tracking-wider bg-gradient-to-r from-cyan-300 via-green-300 to-fuchsia-300 bg-clip-text text-transparent">
                      DOWNLOAD CV · RESUME
                    </span>
                    <span className="text-[7px] md:text-[8px] text-zinc-600 font-mono tracking-widest">SECURE .PDF · ENCRYPTED UPLINK</span>
                  </span>
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-500/20 to-green-500/20 flex items-center justify-center group-hover:scale-110 transition-transform relative z-10">
                    <svg className="w-3 h-3 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path d="M12 5v14m0 0l-6-6m6 6l6-6" />
                    </svg>
                  </span>
                </>
              )}
            </div>
          </button>

          {downloading && (
            <div className="w-full mt-2 space-y-0.5">
              <div className="flex justify-between text-[8px] font-mono text-zinc-600">
                <span>Secure download...</span>
                <span className="text-green-400">{Math.floor(progress)}%</span>
              </div>
              <div className="h-1 rounded-full bg-zinc-900 overflow-hidden border border-white/[0.04]">
                <div className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-150" style={{ width: `${progress}%`, boxShadow: '0 0 6px rgba(74,222,128,0.3)' }} />
              </div>
            </div>
          )}

          {downloading && (
            <p className="text-[8px] font-mono text-zinc-700 mt-1">Establishing encrypted tunnel...</p>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-cyber p-3 md:p-4 space-y-3 md:space-y-4 min-w-0">
            {/* Headline — fluid size */}
            <div>
              <h1 className="text-[clamp(0.65rem,3vw,0.875rem)] font-mono font-bold tracking-wider break-words" style={{ textShadow: '0 0 7px rgba(34,211,238,0.5), 0 0 20px rgba(34,211,238,0.2)' }}>
                MOHAMMED <span className="text-zinc-600 hidden md:inline">//</span><span className="block md:inline text-cyan-400"> SENIOR FULL-STACK ENGINEER</span>
              </h1>
            </div>

            {/* Bio */}
            <div className="space-y-1.5">
              {bioLines.map((line, i) => (
                <p key={i} className="text-[clamp(0.55rem,2.5vw,0.75rem)] font-sans text-zinc-300 leading-relaxed">
                  <TypingText text={line} speed={15} delay={i * 600} />
                </p>
              ))}
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-2 md:gap-3 min-w-0">
              {metrics.map((m, i) => (
                <div
                  key={m.label}
                  className="p-2.5 md:p-3 rounded-lg border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm md:backdrop-blur-none hover:border-cyan-500/20 transition-all duration-300 min-w-0 overflow-hidden"
                  style={{ animation: `fadeIn 0.4s ease-out ${i * 0.1}s both` }}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <m.icon className="w-3 h-3 md:w-3.5 md:h-3.5 shrink-0" style={{ color: m.color }} />
                    <span className="text-[8px] md:text-[9px] font-mono text-zinc-500 uppercase tracking-wider truncate">[{m.label}]</span>
                  </div>
                  <p className="text-[clamp(0.6rem,2.8vw,0.875rem)] font-mono font-bold truncate" style={{
                    color: '#22d3ee',
                    textShadow: m.label === 'Experience'
                      ? '0 0 15px rgba(34,211,238,0.8), 0 0 40px rgba(34,211,238,0.3), 0 0 80px rgba(34,211,238,0.1)'
                      : '0 0 12px rgba(34,211,238,0.5)',
                  }}>{m.value}</p>
                  <p className="text-[8px] md:text-[10px] font-sans text-zinc-400 mt-0.5 break-words">{m.desc}</p>
                </div>
              ))}
            </div>

            {/* Timeline — desktop only */}
            <div className="hidden md:block p-4 rounded-lg border border-white/[0.06] bg-white/[0.02]">
              <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5 text-cyan-400" />
                Engineering Journey Timeline
              </p>
              <div className="flex items-start justify-between relative">
                <div className="absolute top-4 left-[15%] right-[15%] h-px bg-gradient-to-r from-cyan-500/40 via-orange-500/40 to-fuchsia-500/40" />

                {timeline.map((t, i) => (
                  <div
                    key={t.year}
                    className="relative flex flex-col items-center w-1/2 cursor-pointer group"
                    onClick={() => { setActiveTimeline(i); onLog?.(`About: Viewing timeline — ${t.title}`) }}
                  >
                    <div className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                      activeTimeline === i
                        ? 'border-cyan-400 bg-cyan-500/20 shadow-[0_0_12px_rgba(34,211,238,0.3)] scale-110'
                        : 'border-zinc-700 bg-zinc-900 group-hover:border-cyan-500/50'
                    }`}>
                      <div className={`w-2 h-2 rounded-full ${activeTimeline === i ? 'bg-cyan-400' : 'bg-zinc-600'}`} />
                    </div>
                    <span className={`text-[10px] font-mono mt-1 font-bold ${activeTimeline === i ? 'text-cyan-400' : 'text-zinc-600'}`}>
                      {t.year}
                    </span>
                    <span className={`text-[9px] font-mono text-center mt-0.5 leading-tight truncate w-full px-0.5 ${activeTimeline === i ? 'text-zinc-200' : 'text-zinc-700'}`}>
                      {t.title}
                    </span>

                    {activeTimeline === i && (
                      <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-44 p-2 rounded-lg border border-cyan-500/20 bg-[#02040a]/95 backdrop-blur-xl shadow-[0_0_20px_rgba(0,0,0,0.5)] z-20">
                        <p className="text-[8px] font-sans text-cyan-400/80 mb-1.5">{t.desc}</p>
                        {t.achievements.map((a, j) => (
                          <p key={j} className="text-[8px] font-sans text-zinc-500 flex items-center gap-1">
                            <ChevronRight className="w-2 h-2 text-cyan-500/60" />
                            {a}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Highlights — mobile only */}
            <div className="block md:hidden p-3 rounded-lg border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm">
              <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Star className="w-3 h-3 text-cyan-400" />
                Quick Highlights
              </p>
              <div className="space-y-1.5">
                {highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-cyan-400 shrink-0" />
                    <span className="text-[10px] font-sans text-zinc-400">{h}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
