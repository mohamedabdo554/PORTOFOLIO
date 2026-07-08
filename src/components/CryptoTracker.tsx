import { useState, useEffect, useRef } from 'react'
import { TrendingUp, TrendingDown, Lock, Eye, ExternalLink } from 'lucide-react'

interface Coin {
  id: string
  name: string
  symbol: string
  price: number
  change: number
  color: string
}

const coins: Coin[] = [
  { id: 'btc', name: 'Bitcoin', symbol: 'BTC', price: 67245, change: 3.2, color: 'from-orange-500 to-amber-400' },
  { id: 'eth', name: 'Ethereum', symbol: 'ETH', price: 3489, change: -1.8, color: 'from-blue-500 to-indigo-400' },
  { id: 'sol', name: 'Solana', symbol: 'SOL', price: 187, change: 7.5, color: 'from-fuchsia-500 to-purple-400' },
  { id: 'ada', name: 'Cardano', symbol: 'ADA', price: 0.62, change: -0.4, color: 'from-sky-500 to-cyan-400' },
  { id: 'dot', name: 'Polkadot', symbol: 'DOT', price: 7.89, change: 2.1, color: 'from-pink-500 to-rose-400' },
]

const newsItems = [
  { title: 'Bitcoin ETF Inflows Surge Past $500M Weekly', source: 'CryptoPanic', time: '12m ago', sentiment: 'bullish' },
  { title: 'Ethereum Layer-2 TVL Reaches All-Time High', source: 'CryptoPanic', time: '28m ago', sentiment: 'bullish' },
  { title: 'SEC Delays Decision on Spot ETH ETF', source: 'CryptoPanic', time: '1h ago', sentiment: 'bearish' },
  { title: 'Solana Overtakes BNB in Market Cap Rank', source: 'CryptoPanic', time: '2h ago', sentiment: 'bullish' },
  { title: 'Regulatory Clarity Boosts Institutional Adoption', source: 'CryptoPanic', time: '3h ago', sentiment: 'neutral' },
  { title: 'DeFi Protocols Total Value Locked Exceeds $80B', source: 'CryptoPanic', time: '4h ago', sentiment: 'bullish' },
]

export default function CryptoTracker({ onLog }: { onLog?: (msg: string) => void }) {
  const [selected, setSelected] = useState(coins[0])
  const [priceHistory, setPriceHistory] = useState<number[]>([])
  const [loggedIn, setLoggedIn] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    onLog?.(`Switched to ${selected.name} — ${selected.symbol} live feed active`)
    setPriceHistory(Array.from({ length: 50 }, () => selected.price * (0.95 + Math.random() * 0.1)))
  }, [selected.id, selected.name, selected.symbol, selected.price, onLog])

  useEffect(() => {
    const t = setInterval(() => {
      setPriceHistory(prev => {
        const next = [...prev, prev[prev.length - 1] * (1 + (Math.random() - 0.48) * 0.02)]
        return next.slice(-60)
      })
    }, 800)
    return () => clearInterval(t)
  }, [])

  // Draw chart
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx || priceHistory.length === 0) return
    const w = canvas.width, h = canvas.height
    ctx.clearRect(0, 0, w, h)

    const min = Math.min(...priceHistory)
    const max = Math.max(...priceHistory)
    const range = max - min || 1

    ctx.beginPath()
    ctx.strokeStyle = selected.change >= 0 ? 'rgba(34,211,238,0.8)' : 'rgba(251,113,133,0.8)'
    ctx.lineWidth = 2
    priceHistory.forEach((v, i) => {
      const x = (i / (priceHistory.length - 1)) * w
      const y = h - ((v - min) / range) * (h - 20) - 10
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()

    // Gradient fill
    const grad = ctx.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, selected.change >= 0 ? 'rgba(34,211,238,0.15)' : 'rgba(251,113,133,0.15)')
    grad.addColorStop(1, 'rgba(34,211,238,0)')
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.closePath()
    ctx.fillStyle = grad
    ctx.fill()
  }, [priceHistory, selected])

  const formatPrice = (p: number) => p < 1 ? `$${p.toFixed(4)}` : `$${p.toLocaleString()}`

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.06]">
        <TrendingUp className="w-4 h-4 text-cyan-400" />
        <span className="text-[11px] font-mono text-zinc-300 font-semibold">Crypto Tracker</span>
        <span className="text-[9px] font-mono text-zinc-700 ml-auto">Live</span>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main chart area */}
        <div className="flex-1 p-3 space-y-3 overflow-y-auto scrollbar-thin">
          {/* Coin selector */}
          <div className="flex gap-1.5 flex-wrap">
            {coins.map(c => (
              <button
                key={c.id}
                onClick={() => { setSelected(c); onLog?.(`Crypto: Switched to ${c.name} — ${formatPrice(c.price)}`) }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[9px] font-mono border transition-all ${
                  selected.id === c.id
                    ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300'
                    : 'border-white/[0.06] bg-white/[0.02] text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <div className={`w-2 h-2 rounded-full bg-gradient-to-br ${c.color}`} />
                {c.symbol}
              </button>
            ))}
          </div>

          {/* Price display */}
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-mono font-bold text-zinc-100">{formatPrice(selected.price)}</span>
            <span className={`flex items-center gap-1 text-xs font-mono ${selected.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {selected.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(selected.change)}%
            </span>
          </div>

          {/* Chart */}
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2">
            <canvas ref={canvasRef} width={500} height={200} className="w-full h-40" />
          </div>

          {/* Coin list */}
          <div className="space-y-1">
            {coins.map(c => (
              <div key={c.id} className="flex items-center justify-between px-3 py-2 rounded-lg border border-white/[0.04] bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full bg-gradient-to-br ${c.color}`} />
                  <span className="text-[10px] font-mono text-zinc-300">{c.name}</span>
                  <span className="text-[9px] font-mono text-zinc-700">{c.symbol}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-zinc-200">{formatPrice(c.price)}</span>
                  <span className={`ml-2 text-[9px] font-mono ${c.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {c.change >= 0 ? '+' : ''}{c.change}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right sidebar — Market News + Security Gate */}
        <div className="w-56 border-l border-white/[0.06] flex flex-col">
          {/* Market News */}
          <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-2">
            <p className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider mb-2">Market News</p>
            {newsItems.map((item, i) => (
              <div key={i} className="p-2 rounded-lg border border-white/[0.04] bg-white/[0.02]">
                <div className="flex items-start gap-1.5">
                  <span className={`mt-0.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                    item.sentiment === 'bullish' ? 'bg-green-500' : item.sentiment === 'bearish' ? 'bg-red-500' : 'bg-zinc-600'
                  }`} />
                  <div>
                    <p className="text-[9px] font-sans text-zinc-400 leading-tight">{item.title}</p>
                    <p className="text-[8px] font-mono text-zinc-700 mt-0.5">{item.source} · {item.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Security Gate */}
          <div className="p-3 border-t border-white/[0.06]">
            <div className="p-2.5 rounded-lg border border-cyan-500/20 bg-cyan-500/[0.03] space-y-2">
              <div className="flex items-center gap-1.5">
                {loggedIn ? <Eye className="w-3 h-3 text-green-400" /> : <Lock className="w-3 h-3 text-cyan-400" />}
                <span className="text-[9px] font-mono text-zinc-500">{loggedIn ? 'Authenticated' : 'Secure Gate'}</span>
              </div>
              {loggedIn ? (
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[9px] font-mono text-green-400">2FA Active · Session Valid</span>
                </div>
              ) : (
                <button
                  onClick={() => { setLoggedIn(true); onLog?.('Crypto: Secure authentication gate — 2FA verified') }}
                  className="w-full py-1.5 rounded text-[9px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition-all"
                >
                  <Lock className="w-3 h-3 inline mr-1" /> Authenticate
                </button>
              )}
            </div>
          </div>
        </div>
        <a
          href="https://my-old-project-trade.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 px-3 py-2 text-[9px] font-mono text-orange-500/40 hover:text-orange-300 hover:bg-orange-500/[0.04] transition-all border-t border-white/[0.04]"
        >
          <ExternalLink className="w-2.5 h-2.5" />
          Live Demo — my-old-project-trade.vercel.app
        </a>
      </div>
    </div>
  )
}
