import { ShoppingCart, HeartPulse, CloudSun, Bitcoin, ShoppingBag, Activity, ExternalLink } from 'lucide-react'

interface Project {
  id: string; label: string; desc: string; url: string
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  hex: string; border: string
}

const projects: Project[] = [
  { id: 'qr-menu', label: 'Smart QR Menu Sandbox', desc: 'Real-Time Ordering · Dual-Pane Demo', url: 'https://qrmenu.bytelogs.com', icon: ShoppingCart, hex: '#22d3ee', border: 'rgba(34,211,238,' },
  { id: 'ecommerce', label: 'E-Commerce Store', desc: 'Tech Products · Cart System · Checkout Flow', url: 'https://e-commerce-mauve-psi.vercel.app', icon: ShoppingBag, hex: '#d946ef', border: 'rgba(217,70,239,' },
  { id: 'crypto', label: 'Crypto Tracker', desc: 'Live Feed · Coin Watchlist · Market Data', url: 'https://my-old-project-trade.vercel.app', icon: Bitcoin, hex: '#f97316', border: 'rgba(249,115,22,' },
  { id: 'weather', label: 'Weather Vite', desc: 'Dynamic Forecast · Interactive Conditions', url: 'https://weather-app-five-khaki-28.vercel.app', icon: CloudSun, hex: '#4ade80', border: 'rgba(74,222,128,' },
  { id: 'hehia', label: 'بيت الشفاء CRM', desc: 'Medical Dashboard · Live Queue · Doctor Status', url: 'https://hihya-care.vercel.app', icon: HeartPulse, hex: '#f97316', border: 'rgba(249,115,22,' },
  { id: 'vetclinic', label: 'VetClinic CRM', desc: 'Pet Queue · Check-ups · Vaccination Records', url: 'https://vet-clinic-psi.vercel.app', icon: Activity, hex: '#22d3ee', border: 'rgba(34,211,238,' },
]

interface ProjectsFolderProps {
  onOpenProject: (name: string) => void
}

export default function ProjectsFolder({ onOpenProject }: ProjectsFolderProps) {
  return (
    <div className="p-5 space-y-3 bg-gradient-to-b from-[#02040a] to-[#070b14]">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
        <p className="text-[10px] font-mono text-cyan-500/80 uppercase tracking-[0.2em] font-bold">Flagship Projects</p>
      </div>

      {projects.map((p) => {
        const Icon = p.icon
        return (
          <div key={p.id} className="group/card rounded-xl overflow-hidden transition-all duration-300 relative" style={{ border: `1px solid ${p.border}0.08)`, background: `${p.border}0.02)` }}>
            {p.id === 'qr-menu' && (
              <div className="absolute inset-0 opacity-[0.35] group-hover/card:opacity-[0.5] transition-opacity duration-500">
                <img src="/images/qr-menu-bg.png" alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#02040a] via-[#02040a]/70 to-transparent" />
              </div>
            )}
            <button
              onClick={() => onOpenProject(p.id)}
              className="relative z-10 flex items-center gap-3 w-full p-3 text-left transition-all duration-300"
              style={{ background: 'transparent' }}
              onMouseEnter={e => { (e.currentTarget.parentElement as HTMLDivElement).style.borderColor = `${p.border}0.3)`; (e.currentTarget.parentElement as HTMLDivElement).style.boxShadow = `0 0 30px ${p.border}0.06)` }}
              onMouseLeave={e => { (e.currentTarget.parentElement as HTMLDivElement).style.borderColor = `${p.border}0.08)`; (e.currentTarget.parentElement as HTMLDivElement).style.boxShadow = 'none' }}
            >
              <div className="p-2.5 rounded-lg transition-all duration-300" style={{ background: `${p.border}0.12)`, border: `1px solid ${p.border}0.25)` }}>
                <Icon className="w-5 h-5" style={{ color: p.hex }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-mono font-bold tracking-wide truncate transition-colors duration-300" style={{ color: '#e4e4e7' }}>{p.label}</p>
                <p className="text-[9px] font-sans mt-0.5 truncate" style={{ color: `${p.border}0.5)` }}>{p.desc}</p>
              </div>
              <div className="w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-all duration-300 shrink-0" style={{ border: `1px solid ${p.border}0.3)` }}>
                <span className="text-[10px]" style={{ color: p.hex }}>→</span>
              </div>
            </button>
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-mono transition-all duration-300"
              style={{ borderTop: `1px solid ${p.border}0.06)`, color: `${p.border}0.4)` }}
              onMouseEnter={e => { e.currentTarget.style.color = p.hex; e.currentTarget.style.background = `${p.border}0.03)` }}
              onMouseLeave={e => { e.currentTarget.style.color = `${p.border}0.4)`; e.currentTarget.style.background = 'transparent' }}
            >
              <ExternalLink className="w-2.5 h-2.5" />
              <span className="truncate">{p.url.replace('https://', '')}</span>
              <span className="ml-auto text-[8px]" style={{ color: 'rgba(74,222,128,0.4)' }}>● live</span>
            </a>
          </div>
        )
      })}
    </div>
  )
}
