import { useState } from 'react'

interface SkillBar {
  name: string
  level: number
  sub: string
}

interface Category {
  title: string
  icon: string
  color: string
  barColor: string
  skills: SkillBar[]
}

const categories: Category[] = [
  {
    title: 'Backend Engines',
    icon: '⚙',
    color: 'text-orange-400',
    barColor: 'bg-gradient-to-r from-orange-500 to-amber-400',
    skills: [
      { name: 'Laravel (PHP)', level: 85, sub: 'Built multi-tenant SaaS & Secure REST APIs' },
      { name: 'Node.js', level: 88, sub: 'Event-driven microservices & real-time WebSocket servers' },
      { name: 'RESTful APIs', level: 92, sub: 'Designed HATEOAS-compliant APIs serving 10K+ req/s' },
      { name: 'Webhooks', level: 80, sub: 'Stripe, Twilio, and custom webhook orchestration pipelines' },
    ],
  },
  {
    title: 'Frontend Interfaces',
    icon: '◇',
    color: 'text-cyan-400',
    barColor: 'bg-gradient-to-r from-cyan-500 to-indigo-400',
    skills: [
      { name: 'React.js', level: 90, sub: 'Component architecture with Suspense, RSC, and state machines' },
      { name: 'TypeScript', level: 86, sub: 'Strict typing with branded types & advanced generics' },
      { name: 'Vite', level: 82, sub: 'Custom plugin development & lightning-fast HMR tuning' },
      { name: 'Tailwind CSS', level: 88, sub: 'Design-system generation & custom plugin ecosystem' },
    ],
  },
  {
    title: 'Databases & Live Data',
    icon: '⛁',
    color: 'text-green-400',
    barColor: 'bg-gradient-to-r from-green-500 to-emerald-400',
    skills: [
      { name: 'Supabase', level: 78, sub: 'RLS policies, real-time subscriptions, edge functions' },
      { name: 'PostgreSQL', level: 82, sub: 'Query optimization, indexing strategies, & PL/pgSQL' },
      { name: 'MySQL', level: 76, sub: 'Replication clustering & InnoDB performance tuning' },
      { name: 'Redis (Caching)', level: 72, sub: 'Rate-limiting, session stores, and pub/sub messaging' },
    ],
  },
  {
    title: 'Mobile Apps',
    icon: '▣',
    color: 'text-fuchsia-400',
    barColor: 'bg-gradient-to-r from-fuchsia-500 to-purple-400',
    skills: [
      { name: 'Flutter (Dart)', level: 74, sub: 'Cross-platform widgets with BLoC/Riverpod state management' },
      { name: 'Android & iOS', level: 70, sub: 'Native module bridging & platform channel integration' },
    ],
  },
]

function SkillBarRow({ skill, barColor }: { skill: SkillBar; barColor: string }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className="space-y-0.5 relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex justify-between text-[10px] font-mono">
        <span className="text-zinc-400">{skill.name}</span>
        <span className="text-zinc-600">{skill.level}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-zinc-900 overflow-hidden border border-white/[0.04]">
        <div
          className={`h-full rounded-full ${barColor} transition-all duration-700`}
          style={{
            width: `${skill.level}%`,
            boxShadow: hovered ? '0 0 8px rgba(255,255,255,0.1)' : 'none',
          }}
        />
      </div>
      {/* Tooltip */}
      {hovered && (
        <div className="absolute -top-8 left-0 z-20 px-2 py-1 rounded bg-zinc-900 border border-white/[0.08] text-[9px] font-mono text-zinc-400 whitespace-nowrap shadow-lg animate-in" style={{ animation: 'tooltipIn 0.15s ease-out' }}>
          {skill.sub}
        </div>
      )}
    </div>
  )
}

export default function TechStackContent() {
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 border-b border-white/[0.04] pb-3">
        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Hardware Diagnostic</span>
        <span className="text-[10px] font-mono text-zinc-700">· Engine Proficiency Scan</span>
        <span className="ml-auto text-[9px] font-mono text-green-500/60 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          ONLINE
        </span>
      </div>

      {categories.map((cat) => (
        <div key={cat.title} className="rounded-lg border border-white/[0.04] bg-white/[0.02] p-3">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm">{cat.icon}</span>
            <span className={`text-[10px] font-mono font-semibold ${cat.color} uppercase tracking-wider`}>
              {cat.title}
            </span>
            <span className="text-[9px] font-mono text-zinc-700">
              ({Math.round(cat.skills.reduce((s, sk) => s + sk.level, 0) / cat.skills.length)}% avg)
            </span>
          </div>
          <div className="space-y-2">
            {cat.skills.map((sk) => (
              <SkillBarRow key={sk.name} skill={sk} barColor={cat.barColor} />
            ))}
          </div>
        </div>
      ))}

      <div className="text-[9px] font-mono text-zinc-700 text-center pt-2 border-t border-white/[0.04]">
        Hover any skill for detailed expertise breakdown
      </div>

      <style>{`
        @keyframes tooltipIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
