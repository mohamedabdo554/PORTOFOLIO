import { useState } from 'react'
import { ShoppingCart, Plus, Minus, Trash2, X, ExternalLink } from 'lucide-react'

interface Product {
  id: string
  name: string
  category: string
  price: number
  color: string
  emoji: string
  tags: string[]
}

const products: Product[] = [
  { id: 'p1', name: 'Neural Headphones', category: 'Audio', price: 299, color: 'from-cyan-500 to-blue-600', emoji: '🎧', tags: ['Wireless', 'Noise Cancel'] },
  { id: 'p2', name: 'Quantum Mouse', category: 'Peripherals', price: 149, color: 'from-fuchsia-500 to-purple-600', emoji: '🖱️', tags: ['8K DPI', 'RGB'] },
  { id: 'p3', name: 'Holographic Display', category: 'Monitors', price: 899, color: 'from-emerald-500 to-teal-600', emoji: '🖥️', tags: ['4K', '120Hz'] },
  { id: 'p4', name: 'Cyber Keyboard', category: 'Peripherals', price: 199, color: 'from-orange-500 to-amber-600', emoji: '⌨️', tags: ['Mechanical', 'Hotswap'] },
  { id: 'p5', name: 'AI Webcam', category: 'Cameras', price: 179, color: 'from-rose-500 to-pink-600', emoji: '📷', tags: ['4K', 'Auto-focus'] },
  { id: 'p6', name: 'Vapor Mouse Pad', category: 'Accessories', price: 39, color: 'from-indigo-500 to-violet-600', emoji: '🟣', tags: ['RGB', 'XL'] },
  { id: 'p7', name: 'USB-C Hub Pro', category: 'Accessories', price: 89, color: 'from-sky-500 to-cyan-600', emoji: '🔌', tags: ['Thunderbolt', '10Gbps'] },
  { id: 'p8', name: 'Stream Deck', category: 'Audio', price: 249, color: 'from-red-500 to-rose-600', emoji: '🎛️', tags: ['Macro', 'LCD'] },
]

interface CartItem {
  product: Product
  qty: number
}

export default function ECommerceStore({ onLog }: { onLog?: (msg: string) => void }) {
  const [cart, setCart] = useState<Map<string, CartItem>>(new Map())
  const [cartOpen, setCartOpen] = useState(false)

  const addToCart = (product: Product) => {
    setCart(prev => {
      const next = new Map(prev)
      const existing = next.get(product.id)
      next.set(product.id, { product, qty: existing ? existing.qty + 1 : 1 })
      return next
    })
    onLog?.(`E-Commerce: Added ${product.name} to cart — $${product.price}`)
  }

  const updateQty = (id: string, delta: number) => {
    setCart(prev => {
      const next = new Map(prev)
      const item = next.get(id)
      if (!item) return prev
      const newQty = item.qty + delta
      if (newQty <= 0) next.delete(id)
      else next.set(id, { ...item, qty: newQty })
      return next
    })
  }

  const removeItem = (id: string) => {
    const item = cart.get(id)
    if (item) onLog?.(`E-Commerce: Removed ${item.product.name} from cart`)
    setCart(prev => { const n = new Map(prev); n.delete(id); return n })
  }

  const total = Array.from(cart.values()).reduce((sum, item) => sum + item.product.price * item.qty, 0)
  const itemCount = Array.from(cart.values()).reduce((sum, item) => sum + item.qty, 0)

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-cyan-400" />
          <span className="text-[11px] font-mono text-zinc-300 font-semibold">E-Commerce Store</span>
        </div>
        <button
          onClick={() => setCartOpen(v => !v)}
          className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-mono bg-white/[0.04] hover:bg-white/[0.06] border border-white/[0.06] transition-all"
        >
          <ShoppingCart className="w-3 h-3 text-cyan-400" />
          <span className="text-zinc-400">Cart</span>
          {itemCount > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 text-[9px] font-bold">{itemCount}</span>
          )}
        </button>
      </div>

      {/* Product grid */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {products.map(p => (
            <div key={p.id} className="group rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden hover:border-cyan-500/20 hover:bg-white/[0.04] transition-all">
              <div className={`h-20 bg-gradient-to-br ${p.color} flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-300`}>
                {p.emoji}
              </div>
              <div className="p-2.5 space-y-1.5">
                <p className="text-[10px] font-mono font-semibold text-zinc-200 truncate">{p.name}</p>
                <p className="text-[9px] font-mono text-zinc-600">{p.category}</p>
                <div className="flex flex-wrap gap-1">
                  {p.tags.map(t => (
                    <span key={t} className="px-1 py-0.5 rounded text-[8px] font-mono bg-white/[0.04] text-zinc-600">{t}</span>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] font-mono font-bold text-cyan-400">${p.price}</span>
                  <button
                    onClick={() => addToCart(p)}
                    className="flex items-center gap-1 px-2 py-1 rounded text-[9px] font-mono bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 border border-cyan-500/20 transition-all"
                  >
                    <Plus className="w-2.5 h-2.5" /> Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tech badge */}
      <div className="px-4 py-2 border-t border-white/[0.06]">
        <p className="text-[9px] font-mono text-zinc-700 text-center">
          Hosted on Vercel | Pixel Perfect UI | React & Tailwind
        </p>
      </div>

      {/* Slide-out cart */}
      <div className={`fixed top-0 right-0 h-full w-80 bg-[#02040a]/98 backdrop-blur-2xl border-l border-white/[0.08] shadow-2xl z-50 transition-transform duration-300 ${cartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">Cart ({itemCount})</span>
          <button onClick={() => setCartOpen(false)} className="p-1 rounded hover:bg-white/[0.06] text-zinc-600 hover:text-zinc-300">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-2" style={{ height: 'calc(100% - 130px)' }}>
          {cart.size === 0 ? (
            <div className="flex items-center justify-center h-full text-[10px] font-mono text-zinc-700">
              Your cart is empty
            </div>
          ) : (
            Array.from(cart.values()).map(item => (
              <div key={item.product.id} className="flex items-center gap-2 p-2 rounded-lg border border-white/[0.06] bg-white/[0.02]">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${item.product.color} flex items-center justify-center text-sm shrink-0`}>
                  {item.product.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-mono text-zinc-300 truncate">{item.product.name}</p>
                  <p className="text-[9px] font-mono text-cyan-400">${item.product.price}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateQty(item.product.id, -1)} className="p-0.5 rounded hover:bg-white/[0.06] text-zinc-600 hover:text-zinc-300">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-[10px] font-mono text-zinc-300 w-4 text-center">{item.qty}</span>
                  <button onClick={() => updateQty(item.product.id, 1)} className="p-0.5 rounded hover:bg-white/[0.06] text-zinc-600 hover:text-zinc-300">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <button onClick={() => removeItem(item.product.id)} className="p-0.5 rounded hover:bg-red-500/20 text-zinc-600 hover:text-red-400">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))
          )}
        </div>
        <div className="px-4 py-3 border-t border-white/[0.06] space-y-2">
          <div className="flex justify-between text-[11px] font-mono">
            <span className="text-zinc-500">Total</span>
            <span className="text-cyan-300 font-bold">${total.toFixed(2)}</span>
          </div>
            <button className="w-full py-2 rounded-lg text-[10px] font-mono bg-gradient-to-r from-cyan-600 to-indigo-600 text-white hover:shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all">
            Checkout — ${total.toFixed(2)}
          </button>
          <a
            href="https://e-commerce-mauve-psi.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 mt-2 py-1.5 rounded text-[9px] font-mono text-fuchsia-500/40 hover:text-fuchsia-300 hover:bg-fuchsia-500/[0.04] transition-all"
          >
            <ExternalLink className="w-2.5 h-2.5" />
            Live Demo — e-commerce-mauve-psi.vercel.app
          </a>
        </div>
      </div>
    </div>
  )
}
