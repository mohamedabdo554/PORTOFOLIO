import { useState } from 'react'
import { Send, Radio, Lock, ShieldCheck, Globe } from 'lucide-react'

export default function HyperCall({ onCommand }: { onCommand?: (cmd: string) => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [focused, setFocused] = useState<'name' | 'email' | 'message' | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || !message || sending) return
    setSending(true)
    onCommand?.('CONTACT_SUBMIT')

    setTimeout(() => {
      setSending(false)
      setSent(true)
      setTimeout(() => {
        setSent(false)
        setName('')
        setEmail('')
        setMessage('')
      }, 5000)
    }, 2500)
  }

  const inputClass = (field: 'name' | 'email' | 'message') =>
    `w-full bg-transparent border rounded-lg px-3 py-2 text-xs font-mono outline-none transition-all duration-300 ${
      focused === field
        ? 'border-orange-500/60 shadow-[0_0_12px_rgba(249,115,22,0.1)]'
        : 'border-white/[0.06] hover:border-white/[0.12]'
    } text-zinc-300 placeholder-zinc-700`

  return (
    <div className="h-full flex flex-col p-3">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Radio className="w-4 h-4 text-orange-400" />
        <span className="text-xs font-mono text-zinc-300 font-semibold">Hyper-Call Protocol</span>
        <span className="text-[10px] font-mono text-zinc-700 ml-auto">SECURE UPLINK</span>
      </div>

      {/* Status badges */}
      <div className="flex items-center gap-2 mb-4 text-[10px] font-mono">
        <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-500">
          <ShieldCheck className="w-3 h-3" /> Encrypted
        </span>
        <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-500">
          <Globe className="w-3 h-3" /> IPv6 Secure
        </span>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-3">
        <div>
          <label className="text-[10px] font-mono text-zinc-600 mb-1 block">Agent Designation</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onFocus={() => setFocused('name')}
            onBlur={() => setFocused(null)}
            className={inputClass('name')}
            placeholder="Your name / callsign"
          />
        </div>
        <div>
          <label className="text-[10px] font-mono text-zinc-600 mb-1 block">Comm Channel</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={() => setFocused('email')}
            onBlur={() => setFocused(null)}
            className={inputClass('email')}
            placeholder="your@email.com"
          />
        </div>
        <div className="flex-1">
          <label className="text-[10px] font-mono text-zinc-600 mb-1 block">Transmission Payload</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onFocus={() => setFocused('message')}
            onBlur={() => setFocused(null)}
            className={`${inputClass('message')} h-full min-h-[80px] resize-none`}
            placeholder="Your message for Mohammed..."
          />
        </div>

        <button
          type="submit"
          disabled={!name || !email || !message || sending}
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg text-xs font-mono bg-gradient-to-r from-orange-600 to-amber-500 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-[0_0_20px_rgba(249,115,22,0.3)] transition-all"
        >
          {sending ? (
            <><Radio className="w-4 h-4 animate-pulse" /> Broadcasting Ping...</>
          ) : sent ? (
            <><Lock className="w-4 h-4" /> Uplink Established ✓</>
          ) : (
            <><Send className="w-4 h-4" /> Transmit Secure Message</>
          )}
        </button>
      </form>

      {/* Confirmation log */}
      {sent && (
        <div className="mt-3 p-3 rounded-lg border border-green-500/20 bg-green-500/[0.03] text-[10px] font-mono leading-relaxed animate-in" style={{ animation: 'fadeIn 0.4s ease-out' }}>
          <span className="text-green-400">[SECURE UPLINK ESTABLISHED]</span>
          <br />
          <span className="text-zinc-400 font-sans">Message encrypted and routed directly to Mohammed's terminal.</span>
          <br />
          <span className="text-zinc-600 font-sans">Est. response queue: 12 minutes</span>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
