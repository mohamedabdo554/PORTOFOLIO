import { useState } from 'react'
import { ArrowLeft, ExternalLink, Code2, Folder, ChevronRight } from 'lucide-react'
import { projects, type Project } from '../lib/projectData'

export default function ProjectExplorer({ onOpenProject }: { onOpenProject?: (id: string, title: string) => void }) {
  const [selected, setSelected] = useState<Project | null>(null)
  const [transitioning, setTransitioning] = useState(false)

  const openDetail = (p: Project) => {
    setTransitioning(true)
    setTimeout(() => {
      setSelected(p)
      setTransitioning(false)
    }, 200)
  }

  const backToGrid = () => {
    setTransitioning(true)
    setTimeout(() => {
      setSelected(null)
      setTransitioning(false)
    }, 200)
  }

  // Detail view
  if (selected) {
    return (
      <div className={`h-full flex flex-col transition-opacity duration-300 ${transitioning ? 'opacity-0' : 'opacity-100'}`}>
        {/* Header */}
        <div className="flex items-center gap-2 px-4 py-2 border-b border-white/[0.06] bg-gradient-to-r from-white/[0.01] to-transparent shrink-0">
          <button
            onClick={backToGrid}
            className="flex items-center gap-1 text-[10px] font-mono text-zinc-500 hover:text-cyan-400 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Projects
          </button>
        </div>

        {/* Banner */}
        <div className={`h-28 bg-gradient-to-br ${selected.gradient} flex items-center justify-center shrink-0 relative overflow-hidden`}>
          <div className="absolute inset-0 bg-black/20" />
          <span className="text-5xl relative z-10">{selected.thumbnailEmoji}</span>
          <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#02040a] to-transparent" />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto scrollbar-cyber p-4 space-y-4">
          <div>
            <h2 className="text-sm font-mono font-bold text-white">{selected.title}</h2>
            <p className="text-[10px] font-sans text-cyan-400/80 mt-0.5">{selected.tagline}</p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {selected.techTags.map(t => (
              <span key={t} className="px-2 py-0.5 rounded-full text-[9px] font-mono border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                {t}
              </span>
            ))}
          </div>

          <p className="text-[11px] font-sans text-zinc-400 leading-relaxed">{selected.description}</p>

          <div>
            <p className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider mb-2">Key Features</p>
            <div className="space-y-1.5">
              {selected.features.map((f, i) => (
                <p key={i} className="text-[10px] font-sans text-zinc-500 flex items-start gap-2">
                  <ChevronRight className="w-3 h-3 text-cyan-500/60 mt-0.5 shrink-0" />
                  {f}
                </p>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 pt-2">
            {selected.github && (
              <a
                href={selected.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-mono border border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:text-zinc-200 hover:border-white/[0.15] transition-all"
              >
                <Code2 className="w-3.5 h-3.5" />
                GitHub Repo
              </a>
            )}
            {selected.live && (
              <a
                href={selected.live}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-mono bg-gradient-to-r from-cyan-600 to-indigo-600 text-white hover:shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Live Demo
              </a>
            )}
            <button
              onClick={() => onOpenProject?.(selected.id, selected.title)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-mono border border-cyan-500/20 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-all ml-auto"
            >
              Open Sandbox
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Grid view
  return (
    <div className={`h-full flex flex-col transition-opacity duration-300 ${transitioning ? 'opacity-0' : 'opacity-100'}`}>
      <div className="flex items-center gap-2 px-4 py-2 border-b border-white/[0.06] bg-gradient-to-r from-white/[0.01] to-transparent shrink-0">
        <Folder className="w-3.5 h-3.5 text-fuchsia-400" />
        <span className="text-[11px] font-mono text-zinc-300 font-semibold">Flagship_Projects</span>
        <span className="ml-auto text-[9px] font-mono text-zinc-600">{projects.length} items</span>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-cyber p-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 auto-rows-min">
          {projects.map(p => (
            <button
              key={p.id}
              onClick={() => openDetail(p)}
              className="group rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden hover:border-cyan-500/20 hover:bg-white/[0.04] transition-all duration-300 text-left flex flex-col"
            >
              {/* Thumbnail */}
              <div className={`h-20 bg-gradient-to-br ${p.gradient} flex items-center justify-center relative overflow-hidden`}>
                <span className="text-3xl group-hover:scale-110 transition-transform duration-300">{p.thumbnailEmoji}</span>
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
              </div>
              {/* Info */}
              <div className="p-3 flex-1 flex flex-col">
                <p className="text-[10px] font-mono font-semibold text-zinc-200 group-hover:text-zinc-100 transition-colors truncate">{p.title}</p>
                <p className="text-[8px] font-sans text-zinc-600 mt-0.5 truncate">{p.tagline}</p>
                <div className="flex flex-wrap gap-1 mt-2 mt-auto pt-2">
                  {p.techTags.slice(0, 2).map(t => (
                    <span key={t} className="px-1.5 py-0.5 rounded text-[7px] font-mono border border-white/[0.06] text-zinc-500">
                      {t}
                    </span>
                  ))}
                  {p.techTags.length > 2 && (
                    <span className="text-[7px] font-mono text-zinc-700">+{p.techTags.length - 2}</span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
