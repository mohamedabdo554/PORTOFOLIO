import { useState } from 'react'
import { Download, FileText, Award, Briefcase, Calendar, CheckCircle } from 'lucide-react'

export default function CvViewer({ onLog }: { onLog?: (msg: string) => void }) {
  const [downloading, setDownloading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)

  const handleDownload = () => {
    if (downloading || done) return
    setDownloading(true)
    setProgress(0)
    onLog?.('Initiating secure CV download from Mohammed\'s CDN')

    const interval = setInterval(() => {
      setProgress(p => {
        const next = p + Math.random() * 15 + 5
        if (next >= 100) {
          clearInterval(interval)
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
    }, 200)
  }

  return (
    <div className="p-5 space-y-4">
      <button
        onClick={handleDownload}
        disabled={downloading}
        className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg text-[11px] font-mono bg-gradient-to-r from-cyan-600 to-indigo-600 text-white disabled:opacity-70 transition-all hover:shadow-[0_0_20px_rgba(34,211,238,0.3)] animate-glitch-hover"
      >
        {downloading ? (
          <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Fetching Resume from Secure Server...</>
        ) : done ? (
          <><CheckCircle className="w-4 h-4 text-green-400" /> Resume Downloaded ✓</>
        ) : (
          <><Download className="w-4 h-4" /> Download CV.pdf</>
        )}
      </button>

      {downloading && (
        <div className="space-y-1">
          <div className="flex justify-between text-[9px] font-mono text-zinc-600">
            <span>Decrypting secure payload...</span>
            <span className="text-green-400">{Math.floor(progress)}%</span>
          </div>
          <div className="h-2 rounded-full bg-zinc-900 overflow-hidden border border-white/[0.04]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-150"
              style={{ width: `${progress}%`, boxShadow: '0 0 8px rgba(74,222,128,0.3)' }}
            />
          </div>
        </div>
      )}

      <div className="p-4 rounded-lg border border-white/[0.06] bg-white/[0.02] space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          <div>
            <p className="text-[11px] font-mono font-bold text-zinc-200">Mohammed</p>
            <p className="text-[9px] font-mono text-cyan-400">Senior Full-Stack Engineer</p>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Highlights</p>
          {[
            { icon: Award, text: '15+ years architecting distributed systems' },
            { icon: Briefcase, text: 'Expert: React, Node.js, Laravel, Rust' },
            { icon: Calendar, text: '10K+ concurrent requests · sub-5ms latency' },
          ].map(item => (
            <div key={item.text} className="flex items-center gap-2 text-[10px] font-sans text-zinc-400">
              <item.icon className="w-3 h-3 text-orange-400 shrink-0" />
              <span>{item.text}</span>
            </div>
          ))}
        </div>

        <p className="text-[9px] font-mono text-zinc-700 text-center pt-2 border-t border-white/[0.04]">
          {downloading
            ? 'Establishing secure connection...'
            : done
              ? 'Resume delivered. Check your downloads folder.'
              : 'Click to initiate secure download from Mohammed\'s CDN'}
        </p>
      </div>
    </div>
  )
}
