import { useState } from 'react'
import { Terminal as TerminalIcon, Monitor, ChevronDown } from 'lucide-react'
import ProjectCard from './ProjectCard'

const projects = [
  {
    title: 'Neural Network Visualizer',
    desc: 'Real-time 3D visualization of deep neural network training with interactive layer inspection.',
    tags: ['React', 'Three.js', 'Python', 'TensorFlow', 'WebGL'],
    github: 'https://github.com',
    live: 'https://example.com',
  },
  {
    title: 'Quantum Chat Protocol',
    desc: 'End-to-end encrypted messaging with quantum-resistant key exchange and perfect forward secrecy.',
    tags: ['Rust', 'WebAssembly', 'TypeScript', 'gRPC', 'Noise Protocol'],
    github: 'https://github.com',
  },
  {
    title: 'DevOS Terminal',
    desc: 'Browser-based operating system simulation with window manager, file system, and multi-threading.',
    tags: ['React', 'TypeScript', 'XState', 'CSS Houdini', 'IndexedDB'],
    github: 'https://github.com',
    live: 'https://example.com',
  },
  {
    title: 'Cyberpunk Dashboard',
    desc: 'Real-time system monitoring dashboard with animated data streams and threat detection.',
    tags: ['React', 'D3.js', 'WebSocket', 'Node.js', 'InfluxDB'],
    github: 'https://github.com',
  },
  {
    title: 'AI Code Assistant',
    desc: 'Context-aware code completion engine with multi-language support and local LLM integration.',
    tags: ['Python', 'PyTorch', 'FastAPI', 'VSCode Extension'],
    live: 'https://example.com',
  },
  {
    title: 'Blockchain Explorer',
    desc: 'Visual blockchain explorer with transaction graph analysis and smart contract debugging.',
    tags: ['React', 'GraphQL', 'Solidity', 'Ethers.js', 'Docker'],
    github: 'https://github.com',
    live: 'https://example.com',
  },
]

const codeLines = [
  { text: '// Initializing Dev-OS environment...', color: 'text-zinc-500' },
  { text: '', color: '' },
  { text: '> const developer = {', color: 'text-green-400' },
  { text: "    name: 'John Doe',", color: 'text-zinc-300' },
  { text: "    title: 'Full-Stack Engineer',", color: 'text-zinc-300' },
  { text: "    focus: 'Cyber-Physical Systems',", color: 'text-zinc-300' },
  { text: '    stack: [', color: 'text-zinc-300' },
  { text: "      'React', 'TypeScript', 'Rust',", color: 'text-cyan-400' },
  { text: "      'Python', 'Go', 'Solidity'", color: 'text-cyan-400' },
  { text: '    ],', color: 'text-zinc-300' },
  { text: '    status: () => <span class="text-green-400">"online"</span>', color: 'text-zinc-300' },
  { text: '  }', color: 'text-green-400' },
  { text: '', color: '' },
  { text: '> export default developer', color: 'text-green-400' },
  { text: '', color: '' },
  { text: '// ⚡ System ready | 0 vulnerabilities', color: 'text-zinc-500' },
  { text: '// Open ports: creative, analytical, curious', color: 'text-zinc-500' },
  { text: '', color: '' },
  { text: '> _', color: 'text-green-400 animate-pulse' },
]

export default function SplitSandbox() {
  const [activeTab, setActiveTab] = useState<'terminal' | 'preview'>('terminal')

  return (
    <div className="flex flex-col h-full">
      {/* Tab bar */}
      <div className="flex items-center gap-0 border-b border-zinc-800 bg-zinc-900/50">
        <button
          onClick={() => setActiveTab('terminal')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono border-r border-zinc-800 transition-colors ${
            activeTab === 'terminal'
              ? 'bg-zinc-800/50 text-cyan-400 border-b-2 border-b-cyan-500'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <TerminalIcon className="w-3.5 h-3.5" />
          terminal.sh
        </button>
        <button
          onClick={() => setActiveTab('preview')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono border-r border-zinc-800 transition-colors ${
            activeTab === 'preview'
              ? 'bg-zinc-800/50 text-fuchsia-400 border-b-2 border-b-fuchsia-500'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          projects.hex
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'terminal' ? (
          <div className="h-full overflow-auto p-4 font-mono text-xs leading-relaxed bg-zinc-950/50">
            {codeLines.map((line, i) => (
              <div key={i} className={line.color || ''}>
                {line.text || '\u00A0'}
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full overflow-auto p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {projects.map((p, i) => (
                <ProjectCard key={i} project={p} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-4 py-1.5 border-t border-zinc-800 bg-zinc-900/50 text-[10px] font-mono text-zinc-600">
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
          SESSION_ACTIVE
        </span>
        <span className="flex items-center gap-1">
          <ChevronDown className="w-3 h-3" />
          {projects.length} PROJECTS INDEXED
        </span>
        <span>UPTIME: 00:04:20</span>
      </div>
    </div>
  )
}
