import { ExternalLink, GitBranch, Code2 } from 'lucide-react'

interface Project {
  title: string
  desc: string
  tags: string[]
  github?: string
  live?: string
}

const glowColor = (i: number) => {
  const colors = ['shadow-cyan-500/50', 'shadow-fuchsia-500/50', 'shadow-green-500/50', 'shadow-yellow-500/50']
  return colors[i % colors.length]
}

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <div
      className="group relative border border-zinc-800 rounded-lg p-5 bg-zinc-900/50 hover:bg-zinc-900/80 transition-all duration-300 hover:scale-[1.02] cursor-default overflow-hidden"
    >
      {/* Hover glow */}
      <div
        className={`absolute -inset-0.5 rounded-lg opacity-0 group-hover:opacity-100 blur transition duration-500 ${glowColor(index)}`}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <Code2 className="w-5 h-5 text-cyan-400 shrink-0 mt-1" />
          <div className="flex gap-2">
            {project.github && (
              <a href={project.github} target="_blank" className="text-zinc-500 hover:text-cyan-400 transition-colors">
                <GitBranch className="w-4 h-4" />
              </a>
            )}
            {project.live && (
              <a href={project.live} target="_blank" className="text-zinc-500 hover:text-fuchsia-400 transition-colors">
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        <h3 className="text-sm font-semibold text-zinc-100 mb-1 group-hover:text-cyan-300 transition-colors">
          {project.title}
        </h3>
        <p className="text-xs text-zinc-500 mb-3 leading-relaxed">{project.desc}</p>

        <div className="flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-2 py-0.5 rounded-full border border-zinc-700 text-zinc-400 bg-zinc-800/50"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
