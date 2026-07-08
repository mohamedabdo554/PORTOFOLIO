import { ShoppingCart, HeartPulse, TrendingUp, ShoppingBag, Stethoscope, CloudSun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface Project {
  id: string
  title: string
  tagline: string
  icon: LucideIcon
  color: string
  gradient: string
  techTags: string[]
  description: string
  features: string[]
  github?: string
  live?: string
  thumbnailEmoji: string
}

export const projects: Project[] = [
  {
    id: 'qr-menu',
    title: 'Smart QR Menu',
    tagline: 'Real-Time Ordering System',
    icon: ShoppingCart,
    color: '#22d3ee',
    gradient: 'from-cyan-600 to-blue-600',
    techTags: ['React', 'TypeScript', 'WebSocket', 'Node.js'],
    description: 'A real-time QR-based menu and ordering platform that enables customers to scan, browse, and order directly from their phones. Orders transmit instantly to the kitchen display system.',
    features: [
      'QR code scanning for instant menu access',
      'Real-time order transmission to kitchen',
      'Live order status tracking (PREPARING → READY)',
      'Multi-device synchronization',
      'Dual-pane customer/kitchen interface',
    ],
    live: 'https://qrmenu.bytelogs.com',
    thumbnailEmoji: '📱',
  },
  {
    id: 'hehia',
    title: 'Hehia Care CRM',
    tagline: 'Medical Dashboard & Queue Management',
    icon: HeartPulse,
    color: '#f97316',
    gradient: 'from-orange-600 to-amber-500',
    techTags: ['React', 'Canvas API', 'Supabase', 'TypeScript'],
    description: 'A comprehensive medical practice management system featuring real-time patient queue tracking, doctor availability management, and patient intake monitoring.',
    features: [
      'Real-time patient queue with auto-shift',
      'Doctor availability status toggles',
      'Patient intake rate chart (Canvas)',
      'Data permission access logging',
      'Live demo deployment',
    ],
    live: 'https://hihya-care.vercel.app',
    thumbnailEmoji: '🏥',
  },
  {
    id: 'ecommerce',
    title: 'Tech Store',
    tagline: 'E-Commerce Product Grid',
    icon: ShoppingBag,
    color: '#22d3ee',
    gradient: 'from-indigo-600 to-purple-600',
    techTags: ['React', 'TypeScript', 'Tailwind CSS'],
    description: 'An interactive tech product showcase with 8 curated products, gradient thumbnails, and a slide-out cart with real-time quantity controls and total calculation.',
    features: [
      '8 tech products with custom gradient thumbnails',
      'Slide-out cart sidebar with qty controls',
      'Real-time total calculation',
      'Product category tags',
      'Responsive grid layout',
    ],
    live: 'https://e-commerce-mauve-psi.vercel.app',
    thumbnailEmoji: '🛒',
  },
  {
    id: 'crypto',
    title: 'Crypto Tracker',
    tagline: 'Live Market Dashboard',
    icon: TrendingUp,
    color: '#4ade80',
    gradient: 'from-green-600 to-emerald-500',
    techTags: ['React', 'Canvas API', 'Chart.js'],
    description: 'A financial dashboard featuring 5 major cryptocurrencies with live price charts, market sentiment news, and a simulated 2FA security gate.',
    features: [
      '5 coins with price and change data',
      'Canvas-based live price chart',
      'Market news sidebar (CryptoPanic)',
      'Mock 2FA security login gate',
      'Random walk price simulation',
    ],
    live: 'https://my-old-project-trade.vercel.app',
    thumbnailEmoji: '₿',
  },
  {
    id: 'vetclinic',
    title: 'VetClinic CRM',
    tagline: 'Veterinary Practice Management',
    icon: Stethoscope,
    color: '#d946ef',
    gradient: 'from-fuchsia-600 to-purple-600',
    techTags: ['React', 'Canvas API', 'Drag & Drop', 'TypeScript'],
    description: 'A veterinary practice management system with biometric pet profiles, auto-shifting queue, and dual-mode X-Ray/Biometric visualization.',
    features: [
      '5 pet patient records with BiometricAvatar',
      'Auto-shifting live queue (6s cycle)',
      'Revenue & patient count mini charts',
      'X-Ray/Biometric toggle with SVG silhouette',
      'Drag-and-drop queue reorder',
    ],
    thumbnailEmoji: '🐾',
  },
  {
    id: 'weather',
    title: 'Weather Vite',
    tagline: 'Dynamic Forecast App',
    icon: CloudSun,
    color: '#f97316',
    gradient: 'from-sky-600 to-cyan-500',
    techTags: ['React', 'Vite', 'Canvas API'],
    description: 'A weather visualization app with 6 dynamic weather states, adaptive gradient backgrounds, 24-hour canvas chart, and a 7-day forecast grid.',
    features: [
      '6 weather states with dynamic gradients',
      '24-hour canvas temperature chart',
      '7-day forecast grid',
      'Performance badge display',
      'Animated weather icons',
    ],
    live: 'https://weather-app-five-khaki-28.vercel.app',
    thumbnailEmoji: '⛅',
  },
]
