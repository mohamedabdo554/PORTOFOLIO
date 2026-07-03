import { useState } from 'react'
import { Globe, Code2, Mail, MessageCircle, Check, Copy } from 'lucide-react'

interface DataNode {
  label: string
  icon: typeof Globe
  handle: string
  color1: string
  color2: string
  glow: string
  href?: string
  action?: 'copy'
}

const nodes: DataNode[] = [
  { label: 'LinkedIn', icon: Globe, handle: '/in/mohamed-abdelkarim', color1: '#3b82f6', color2: '#22d3ee', glow: 'rgba(34,211,238,0.4)', href: 'https://www.linkedin.com/in/mohamed-abdelkarim-%D9%85%D8%AD%D9%85%D8%AF-%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85-5573b4349/' },
  { label: 'GitHub', icon: Code2, handle: '@mohamedabdo554', color1: '#a1a1aa', color2: '#e4e4e7', glow: 'rgba(161,161,170,0.4)', href: 'https://github.com/mohamedabdo554' },
  { label: 'Email', icon: Mail, handle: 'mohammed.abdelkarim2025@gmail.com', color1: '#22d3ee', color2: '#6366f1', glow: 'rgba(99,102,241,0.4)', action: 'copy' },
  { label: 'WhatsApp', icon: MessageCircle, handle: '+20 101 398 8098', color1: '#4ade80', color2: '#10b981', glow: 'rgba(74,222,128,0.4)', href: 'https://wa.me/201013988098' },
]

export default function CommunicationHub({ onLog }: { onLog?: (msg: string) => void }) {
  const [copied, setCopied] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)

  const handleCopy = () => {
    navigator.clipboard.writeText('mohammed.abdelkarim2025@gmail.com')
    setCopied(true)
    onLog?.('Email copied to clipboard')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleAction = (node: DataNode) => {
    if (node.action === 'copy') {
      handleCopy()
    } else if (node.href) {
      onLog?.(`Opening ${node.label}`)
      window.open(node.href, '_blank', 'noopener')
    }
  }

  return (
    <div
      className="h-full flex flex-col relative overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at 30% 60%, rgba(30,0,80,0.35) 0%, transparent 60%), radial-gradient(ellipse at 70% 30%, rgba(0,50,100,0.3) 0%, transparent 50%), radial-gradient(ellipse at 50% 90%, rgba(80,0,60,0.2) 0%, transparent 50%), #02040a',
      }}
    >
      {/* Ambient orbs */}
      <div className="absolute top-12 right-1/3 w-36 h-36 rounded-full bg-cyan-500/5 blur-3xl animate-float-orb pointer-events-none" />
      <div className="absolute bottom-16 left-1/4 w-44 h-44 rounded-full bg-indigo-500/5 blur-3xl animate-float-orb pointer-events-none" style={{ animationDelay: '-8s' }} />

      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6 relative z-10">
        {/* Header */}
        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[9px] font-mono text-green-500/70 tracking-widest">GLOBAL UPLINK — ONLINE</span>
          </div>
          <p className="text-[11px] font-mono text-zinc-300 font-semibold tracking-wide">Let's connect.</p>
        </div>

        {/* Data Nodes */}
        <div className="grid grid-cols-2 gap-5 w-full max-w-xs">
          {nodes.map((node, i) => (
            <div
              key={node.label}
              className="relative flex flex-col items-center"
              onMouseEnter={() => setHovered(node.label)}
              onMouseLeave={() => setHovered(null)}
              style={{ animation: `fadeIn 0.4s ease-out ${i * 0.1}s both` }}
            >
              {/* Ping ripple rings */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="absolute w-20 h-20 rounded-full border border-white/[0.04] animate-ping" style={{ animationDuration: '3s', animationDelay: `${i * 0.3}s` }} />
                <div className="absolute w-16 h-16 rounded-full border border-white/[0.03] animate-ping" style={{ animationDuration: '3s', animationDelay: `${i * 0.3 + 0.5}s` }} />
              </div>

              {/* Node circle */}
              <button
                onClick={() => handleAction(node)}
                className="relative flex flex-col items-center gap-2 group active:scale-90 transition-transform duration-150"
              >
                <div
                  className="relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${node.color1}, ${node.color2})`,
                    boxShadow: `0 0 0px ${node.glow}, inset 0 0 20px rgba(255,255,255,0.05)`,
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.boxShadow = `0 0 25px ${node.glow}, inset 0 0 20px rgba(255,255,255,0.1)`
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.boxShadow = `0 0 0px ${node.glow}, inset 0 0 20px rgba(255,255,255,0.05)`
                  }}
                >
                  {node.action === 'copy' && copied ? (
                    <Check className="w-5 h-5 text-green-400" />
                  ) : (
                    <node.icon className="w-5 h-5 text-white" />
                  )}
                  {/* Inner glow ring */}
                  <div className="absolute inset-0 rounded-full border border-white/[0.08] group-hover:border-white/20 transition-all duration-300" />
                </div>

                <span className="text-[9px] font-mono text-zinc-500 group-hover:text-zinc-300 transition-colors duration-300 tracking-wider">
                  {node.action === 'copy' && copied ? 'Copied!' : node.label}
                </span>
              </button>

              {/* Holographic tooltip */}
              {hovered === node.label && (
                <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#02040a]/90 backdrop-blur-xl shadow-[0_0_20px_rgba(0,0,0,0.6)] whitespace-nowrap z-20" style={{ animation: 'fadeIn 0.15s ease-out' }}>
                  <span className="text-[8px] font-mono text-cyan-400/80">{node.handle}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Copied notification */}
        {copied && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-green-500/20 bg-green-500/10 text-[9px] font-mono text-green-400" style={{ animation: 'fadeLog 0.3s ease-out' }}>
            <Copy className="w-3 h-3" />
            Email copied
          </div>
        )}
      </div>
    </div>
  )
}
