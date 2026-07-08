import { useState } from 'react'
import { Plus, Minus, Send, RotateCcw, ExternalLink } from 'lucide-react'
import type { OrderItem } from '../types'

const menu: OrderItem[] = [
  { id: '1', name: 'Margherita Pizza', price: 12.99, category: 'Main', quantity: 1 },
  { id: '2', name: 'Pepperoni Pizza', price: 14.99, category: 'Main', quantity: 1 },
  { id: '3', name: 'Caesar Salad', price: 8.99, category: 'Appetizer', quantity: 1 },
  { id: '4', name: 'Garlic Bread', price: 4.99, category: 'Appetizer', quantity: 1 },
  { id: '5', name: 'Spaghetti Carbonara', price: 13.99, category: 'Main', quantity: 1 },
  { id: '6', name: 'Tiramisu', price: 6.99, category: 'Dessert', quantity: 1 },
  { id: '7', name: 'Espresso', price: 2.99, category: 'Beverage', quantity: 1 },
  { id: '8', name: 'Lemonade', price: 3.49, category: 'Beverage', quantity: 1 },
]

export default function QrMenuSandbox({
  onTransmit,
  onLog,
}: {
  onTransmit?: (order: OrderItem[]) => void
  onLog?: (msg: string) => void
}) {
  const [cart, setCart] = useState<Map<string, number>>(new Map())
  const [kitchenOrders, setKitchenOrders] = useState<{ id: string; items: { name: string; qty: number }[]; ts: Date; status: 'PREPARING' | 'READY' }[]>([])
  const [successFlash, setSuccessFlash] = useState(false)

  const addToCart = (item: OrderItem) => {
    setCart(prev => new Map(prev).set(item.id, (prev.get(item.id) || 0) + 1))
  }

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const next = new Map(prev)
      const current = next.get(id) || 0
      if (current <= 1) next.delete(id)
      else next.set(id, current - 1)
      return next
    })
  }

  const transmitOrder = () => {
    const items: OrderItem[] = []
    cart.forEach((qty, id) => {
      const item = menu.find(m => m.id === id)
      if (item) items.push({ ...item, quantity: qty })
    })
    if (items.length === 0) return

    onTransmit?.(items)
    onLog?.(`QR Menu: Order transmitted - ${items.map(i => `${i.quantity}x ${i.name}`).join(', ')}`)
    const orderId = `ORD-${String(Date.now()).slice(-6)}`
    setKitchenOrders(prev => [
      {
        id: orderId,
        items: items.map(i => ({ name: i.name, qty: i.quantity })),
        ts: new Date(),
        status: 'PREPARING',
      },
      ...prev,
    ])
    setSuccessFlash(true)
    setTimeout(() => setSuccessFlash(false), 3000)

    // auto-ready after 4s
    setTimeout(() => {
      setKitchenOrders(prev =>
        prev.map(o => (o.id === orderId ? { ...o, status: 'READY' as const } : o))
      )
    }, 4000)

    setCart(new Map())
  }

  const resetDemo = () => {
    setKitchenOrders([])
    setCart(new Map())
  }

  const total = Array.from(cart.entries()).reduce((sum, [id, qty]) => {
    const item = menu.find(m => m.id === id)
    return sum + (item ? item.price * qty : 0)
  }, 0)

  return (
    <div className="flex h-full overflow-hidden">
      {/* Customer side */}
      <div className="flex-1 flex flex-col border-r border-white/[0.04]">
        <div className="px-3 py-2 border-b border-white/[0.04] flex items-center gap-2">
          <div className="w-6 h-6 rounded-full overflow-hidden border border-cyan-500/30 shrink-0">
            <img
              src="https://i.postimg.cc/DyFzVDHj/Screenshot-2026-07-08-084151-(1).png"
              alt="ByteLogs"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">📱 Customer View</span>
        </div>

        {/* Success overlay */}
        {successFlash && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm animate-in" style={{ animation: 'fadeIn 0.3s ease-out' }}>
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-3">
              <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-sm font-mono text-green-400 font-bold">Order Received!</p>
            <p className="text-[10px] font-sans text-zinc-500 mt-1">Kitchen is preparing your meal</p>
            <button
              onClick={() => setSuccessFlash(false)}
              className="mt-4 px-4 py-1.5 text-[10px] font-mono rounded bg-zinc-800 text-zinc-400 hover:text-zinc-300 transition-colors"
            >
              Continue Ordering
            </button>
          </div>
        )}

        {successFlash && (
          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
          `}</style>
        )}

        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-thin">
          {menu.map(item => (
            <div key={item.id} className="flex items-center justify-between px-2 py-1.5 rounded bg-white/[0.02] border border-white/[0.04]">
              <div className="min-w-0">
                <p className="text-[10px] font-sans text-zinc-300 truncate">{item.name}</p>
                <p className="text-[9px] font-mono text-zinc-600">{item.category} · ${item.price.toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => removeFromCart(item.id)} className="p-2.5 rounded active:scale-90 transition-transform text-zinc-500">
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-[10px] font-mono text-zinc-300 w-4 text-center">{cart.get(item.id) || 0}</span>
                <button onClick={() => addToCart(item)} className="p-2.5 rounded active:scale-90 transition-transform text-zinc-500">
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cart footer */}
        <div className="px-3 py-2 border-t border-white/[0.04] space-y-1.5">
          <div className="flex justify-between text-[10px] font-mono">
            <span className="text-zinc-500">Total</span>
            <span className="text-zinc-200 font-bold">${total.toFixed(2)}</span>
          </div>
          <button
            onClick={transmitOrder}
            disabled={cart.size === 0}
            className="flex items-center justify-center gap-2 w-full px-3 py-1.5 rounded text-[10px] font-mono bg-gradient-to-r from-orange-500 to-amber-500 text-white disabled:opacity-30 transition-all hover:shadow-[0_0_12px_rgba(255,165,0,0.2)] animate-glitch-hover"
          >
            <Send className="w-3 h-3" />
            Transmit Order
          </button>
        </div>
      </div>

      {/* Kitchen side */}
      <div className="flex-1 flex flex-col">
        <div className="px-3 py-2 border-b border-white/[0.04] flex items-center justify-between">
          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">🍳 Kitchen View</span>
          <span className="text-[9px] font-mono text-zinc-700">{kitchenOrders.length} orders</span>
        </div>

        {kitchenOrders.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-[10px] font-sans text-zinc-500">Awaiting incoming orders...</p>
              <p className="text-[9px] font-sans text-zinc-600 mt-1">Use customer panel to place an order</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin">
            {kitchenOrders.map(order => (
              <div
                key={order.id}
                className={`p-2 rounded border text-[9px] font-mono ${
                  order.status === 'PREPARING'
                    ? 'border-orange-500/20 bg-orange-500/[0.03]'
                    : 'border-green-500/20 bg-green-500/[0.03]'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-zinc-400 font-bold">{order.id}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[8px] uppercase font-bold tracking-wider ${
                      order.status === 'PREPARING' ? 'bg-orange-500/20 text-orange-400' : 'bg-green-500/20 text-green-400'
                    }`}
                  >
                    {order.status === 'PREPARING' ? '⚡ PREPARING' : '✅ READY'}
                  </span>
                </div>
                {order.items.map((item, i) => (
                  <div key={i} className="text-zinc-600">{item.qty}x {item.name}</div>
                ))}
                <div className="text-zinc-800 mt-1">{order.ts.toLocaleTimeString()}</div>
              </div>
            ))}
          </div>
        )}

        <div className="px-3 py-2 border-t border-white/[0.04]">
          <button
            onClick={resetDemo}
            className="flex items-center justify-center gap-2 w-full px-3 py-1.5 rounded text-[10px] font-mono text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04] transition-all"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Demo
          </button>
          <a
            href="https://qrmenu.bytelogs.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 w-full mt-1 px-3 py-1.5 rounded text-[9px] font-mono text-cyan-500/40 hover:text-cyan-300 hover:bg-cyan-500/[0.04] transition-all"
          >
            <ExternalLink className="w-2.5 h-2.5" />
            Live Demo — qrmenu.bytelogs.com
          </a>
        </div>
      </div>
    </div>
  )
}
