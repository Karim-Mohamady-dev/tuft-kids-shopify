import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import {
  ArrowRight, Check, Globe, Heart, Leaf, MagnifyingGlass,
  Minus, Plus, ShoppingBag, Trash, WashingMachine, X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n.ts'

type Kind = 'cardigan' | 'romper' | 'set' | 'bonnet' | 'dress' | 'booties'
type SizeId = 's0' | 's1' | 's2' | 's3'

interface Product {
  id: string
  price: number
  kind: Kind
  base: string
  deep: string
  accent: string
  bg: string
}

const PRODUCTS: Product[] = [
  { id: 'p1', price: 38, kind: 'cardigan', base: '#8fb8e8', deep: '#5b8fc4', accent: '#fff3c4', bg: '#dceafb' },
  { id: 'p2', price: 32, kind: 'romper', base: '#f6d365', deep: '#e0a92e', accent: '#ffffff', bg: '#fdf3cd' },
  { id: 'p3', price: 46, kind: 'set', base: '#fdf6e3', deep: '#e8d9b0', accent: '#a8c8e8', bg: '#f3e9d2' },
  { id: 'p4', price: 18, kind: 'bonnet', base: '#a8dcc0', deep: '#6fb894', accent: '#ffffff', bg: '#ddf3e6' },
  { id: 'p5', price: 42, kind: 'dress', base: '#f4b8c1', deep: '#dd8fa0', accent: '#fff3c4', bg: '#fbe3e8' },
  { id: 'p6', price: 22, kind: 'booties', base: '#fdf6e3', deep: '#e8d9b0', accent: '#f4b8c1', bg: '#f3e9d2' },
]

const SIZES: SizeId[] = ['s0', 's1', 's2', 's3']
const BAG_KEY = 'tuft-kids-shopify-bag'

interface BagItem {
  productId: string
  size: SizeId
  qty: number
}

function loadBag(): BagItem[] {
  try {
    const raw = localStorage.getItem(BAG_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as BagItem[]
    return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.productId === 'string' && typeof i.qty === 'number') : []
  } catch {
    return []
  }
}

/* ---------- SVG garment visuals (drawn, no photos) ---------- */

function GarmentSVG({ kind, base, deep, accent, bg }: { kind: Kind; base: string; deep: string; accent: string; bg: string }) {
  const rawId = useId().replace(/:/g, '')
  const clipId = `clip-${rawId}`
  const patId = `pat-${rawId}`

  const silhouette: Record<Kind, ReactNode> = {
    cardigan: (
      <>
        <path d="M128 108 L272 108 L296 152 L272 176 L272 322 Q272 340 254 340 L146 340 Q128 340 128 322 L128 176 L104 152 Z" />
        <path d="M128 118 L84 150 L62 262 Q58 280 76 282 L112 276 L136 180 Z" />
        <path d="M272 118 L316 150 L338 262 Q342 280 324 282 L288 276 L264 180 Z" />
      </>
    ),
    romper: (
      <>
        <path d="M138 96 L262 96 L262 168 Q306 190 306 246 L306 292 Q306 310 288 310 L238 310 L200 262 L162 310 L112 310 Q94 310 94 292 L94 246 Q94 190 138 168 Z" />
        <circle cx="200" cy="118" r="42" />
      </>
    ),
    set: (
      <>
        <path d="M128 92 L272 92 L292 128 L272 150 L272 218 Q272 232 258 232 L142 232 Q128 232 128 218 L128 150 L108 128 Z" />
        <path d="M150 252 L250 252 L262 336 Q264 352 246 352 L224 352 L200 288 L176 352 L154 352 Q136 352 138 336 Z" />
      </>
    ),
    bonnet: (
      <>
        <path d="M96 252 A104 104 0 0 1 304 252 L304 268 Q304 288 284 288 L116 288 Q96 288 96 268 Z" />
        <path d="M150 288 Q140 340 128 362 M250 288 Q260 340 272 362" strokeWidth="10" fill="none" strokeLinecap="round" />
      </>
    ),
    dress: (
      <>
        <path d="M150 92 L250 92 L262 152 L278 168 L326 300 Q334 322 310 322 L90 322 Q66 322 74 300 L122 168 L138 152 Z" />
        <circle cx="132" cy="128" r="26" />
        <circle cx="268" cy="128" r="26" />
      </>
    ),
    booties: (
      <>
        <path d="M104 190 Q104 150 146 150 L168 150 Q196 150 196 182 L196 252 Q196 300 150 300 L128 300 Q104 300 104 272 Z" />
        <path d="M204 190 Q204 150 246 150 L268 150 Q296 150 296 182 L296 252 Q296 300 250 300 L228 300 Q204 300 204 272 Z" />
        <ellipse cx="150" cy="300" rx="52" ry="16" />
        <ellipse cx="250" cy="300" rx="52" ry="16" />
      </>
    ),
  }

  const details: Record<Kind, ReactNode> = {
    cardigan: (
      <>
        <line x1="200" y1="108" x2="200" y2="340" stroke={deep} strokeWidth="4" />
        {[150, 195, 240, 285].map((y) => (
          <circle key={y} cx="200" cy={y} r="9" fill="#fff8ec" stroke={deep} strokeWidth="3" />
        ))}
        <path d="M128 108 L168 150 L200 118 L232 150 L272 108" fill="none" stroke={deep} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="152" cy="300" r="16" fill="none" stroke={deep} strokeWidth="4" />
        <circle cx="248" cy="300" r="16" fill="none" stroke={deep} strokeWidth="4" />
      </>
    ),
    romper: (
      <>
        <circle cx="200" cy="118" r="42" fill="none" stroke={deep} strokeWidth="5" />
        <circle cx="186" cy="112" r="5" fill={deep} />
        <circle cx="214" cy="112" r="5" fill={deep} />
        <path d="M188 128 Q200 138 212 128" fill="none" stroke={deep} strokeWidth="4" strokeLinecap="round" />
        {[180, 200, 220].map((x) => (
          <circle key={x} cx={x} cy="288" r="7" fill="#fff8ec" stroke={deep} strokeWidth="3" />
        ))}
        <path d="M120 250 L280 250" stroke={deep} strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />
      </>
    ),
    set: (
      <>
        <path d="M128 92 L168 132 L200 104 L232 132 L272 92" fill="none" stroke={deep} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="200" cy="170" r="9" fill="#fff8ec" stroke={deep} strokeWidth="3" />
        <path d="M150 252 L250 252" stroke={deep} strokeWidth="5" strokeLinecap="round" />
        <path d="M200 252 L200 288" stroke={deep} strokeWidth="4" />
      </>
    ),
    bonnet: (
      <>
        <path d="M96 252 A104 104 0 0 1 304 252" fill="none" stroke={deep} strokeWidth="6" strokeLinecap="round" />
        <circle cx="128" cy="362" r="10" fill={deep} />
        <circle cx="272" cy="362" r="10" fill={deep} />
        <circle cx="200" cy="168" r="12" fill={accent} stroke={deep} strokeWidth="3" />
      </>
    ),
    dress: (
      <>
        <path d="M150 92 L168 152 L232 152 L250 92" fill="none" stroke={deep} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M96 306 L304 306" stroke={deep} strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />
        <circle cx="200" cy="180" r="10" fill={accent} stroke={deep} strokeWidth="3" />
        <circle cx="168" cy="200" r="7" fill={accent} stroke={deep} strokeWidth="3" />
        <circle cx="232" cy="200" r="7" fill={accent} stroke={deep} strokeWidth="3" />
      </>
    ),
    booties: (
      <>
        <path d="M104 190 Q104 150 146 150 L168 150" fill="none" stroke={deep} strokeWidth="5" strokeLinecap="round" />
        <path d="M204 190 Q204 150 246 150 L268 150" fill="none" stroke={deep} strokeWidth="5" strokeLinecap="round" />
        <path d="M110 210 L190 210 M210 210 L290 210" stroke={deep} strokeWidth="4" strokeLinecap="round" />
        <circle cx="150" cy="238" r="9" fill={accent} stroke={deep} strokeWidth="3" />
        <circle cx="250" cy="238" r="9" fill={accent} stroke={deep} strokeWidth="3" />
      </>
    ),
  }

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" role="img" aria-label={`${kind} knit garment`}>
      <defs>
        <pattern id={patId} width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M14 5 L21 14 L14 23 L7 14 Z" fill="none" stroke={accent} strokeWidth="2.4" opacity="0.8" />
          <circle cx="14" cy="14" r="2.6" fill={accent} opacity="0.85" />
        </pattern>
        <clipPath id={clipId}>{silhouette[kind]}</clipPath>
      </defs>
      <circle cx="200" cy="200" r="168" fill={bg} />
      <circle cx="200" cy="200" r="168" fill="none" stroke="#ffffff" strokeWidth="6" opacity="0.7" />
      <g fill={base}>{silhouette[kind]}</g>
      <g clipPath={`url(#${clipId})`}>
        <rect x="40" y="60" width="320" height="320" fill={`url(#${patId})`} opacity="0.55" />
      </g>
      <g stroke={deep} strokeWidth="5" fill="none" strokeLinejoin="round" strokeLinecap="round" opacity="0.55">
        {kind === 'cardigan' && <path d="M128 108 L272 108 L296 152 L272 176 L272 322 Q272 340 254 340 L146 340 Q128 340 128 322 L128 176 L104 152 Z" />}
        {kind === 'romper' && <path d="M138 96 L262 96 L262 168 Q306 190 306 246 L306 292 Q306 310 288 310 L238 310 L200 262 L162 310 L112 310 Q94 310 94 292 L94 246 Q94 190 138 168 Z" />}
        {kind === 'set' && <path d="M128 92 L272 92 L292 128 L272 150 L272 218 Q272 232 258 232 L142 232 Q128 232 128 218 L128 150 L108 128 Z" />}
        {kind === 'bonnet' && <path d="M96 252 A104 104 0 0 1 304 252 L304 268 Q304 288 284 288 L116 288 Q96 288 96 268 Z" />}
        {kind === 'dress' && <path d="M150 92 L250 92 L262 152 L278 168 L326 300 Q334 322 310 322 L90 322 Q66 322 74 300 L122 168 L138 152 Z" />}
        {kind === 'booties' && <path d="M104 190 Q104 150 146 150 L168 150 Q196 150 196 182 L196 252 Q196 300 150 300 L128 300 Q104 300 104 272 Z" />}
      </g>
      {details[kind]}
    </svg>
  )
}

/* ---------- Magnifier: circular lens with 2.5x clone ---------- */

const ZOOM = 2.5
const LENS_R = 80

function MagnifierView({ product, hint, lensOnLabel, lensOffLabel }: { product: Product; hint: string; lensOnLabel: string; lensOffLabel: string }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 400, h: 400 })
  const [lens, setLens] = useState<{ x: number; y: number; visible: boolean } | null>(null)
  const [locked, setLocked] = useState(false)

  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      setBox({ w: r.width, h: r.height })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const pointFromEvent = (e: React.PointerEvent) => {
    const el = boxRef.current
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return
    const p = pointFromEvent(e)
    if (p) setLens({ ...p, visible: true })
  }

  const onDown = (e: React.PointerEvent) => {
    const p = pointFromEvent(e)
    if (!p) return
    if (e.pointerType === 'touch') {
      // touch: tap toggles the lens at that point
      setLens((prev) => (prev && prev.visible ? null : { ...p, visible: true }))
      setLocked((v) => !v)
    } else {
      setLens({ ...p, visible: true })
    }
  }

  return (
    <div>
      <div
        ref={boxRef}
        className="relative aspect-square w-full cursor-zoom-in touch-manipulation overflow-hidden rounded-[2rem] select-none"
        onPointerMove={onMove}
        onPointerDown={onDown}
        onPointerLeave={() => {
          if (!locked) setLens(null)
        }}
        role="img"
        aria-label={hint}
      >
        <GarmentSVG kind={product.kind} base={product.base} deep={product.deep} accent={product.accent} bg={product.bg} />
        {lens && lens.visible && (
          <div
            className="pointer-events-none absolute z-10 rounded-full border-4 border-white shadow-2xl"
            style={{
              width: LENS_R * 2,
              height: LENS_R * 2,
              left: lens.x,
              top: lens.y,
              transform: 'translate(-50%, -50%)',
              overflow: 'hidden',
              background: product.bg,
              boxShadow: '0 12px 32px rgba(61,58,54,0.35), inset 0 0 0 2px rgba(61,58,54,0.08)',
            }}
          >
            <div
              style={{
                width: box.w,
                height: box.h,
                transform: `translate(${LENS_R - lens.x * ZOOM}px, ${LENS_R - lens.y * ZOOM}px) scale(${ZOOM})`,
                transformOrigin: '0 0',
              }}
            >
              <GarmentSVG kind={product.kind} base={product.base} deep={product.deep} accent={product.accent} bg={product.bg} />
            </div>
          </div>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm text-[#8a7f74]">
          <MagnifyingGlass size={18} weight="bold" className="shrink-0" />
          {hint}
        </p>
        <button
          type="button"
          onClick={() => {
            setLocked((v) => !v)
            setLens((prev) => (prev && prev.visible ? null : { x: box.w / 2, y: box.h / 2, visible: true }))
          }}
          className="shrink-0 rounded-full border-2 border-[#3d3a36] px-3 py-1 text-xs font-bold"
          aria-pressed={locked}
        >
          {locked || (lens && lens.visible) ? lensOnLabel : lensOffLabel}
        </button>
      </div>
    </div>
  )
}

/* ---------- Size selector ---------- */

function SizePicker({ value, onChange, label, sizes }: { value: SizeId | null; onChange: (s: SizeId) => void; label: string; sizes: (s: SizeId) => string }) {
  return (
    <div>
      <p className="mb-2 text-xs font-bold tracking-wide text-[#8a7f74] uppercase">{label}</p>
      <div className="flex flex-wrap gap-2">
        {SIZES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onChange(s)}
            aria-pressed={value === s}
            className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition ${
              value === s
                ? 'bg-[#3d3a36] text-white shadow'
                : 'border-2 border-[#e8d9b0] bg-white text-[#3d3a36] hover:border-[#3d3a36]'
            }`}
          >
            {sizes(s)}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ---------- App ---------- */

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [bag, setBag] = useState<BagItem[]>(() => loadBag())
  const [bagOpen, setBagOpen] = useState(false)
  const [detail, setDetail] = useState<Product | null>(null)
  const [detailSize, setDetailSize] = useState<SizeId | null>(null)
  const [detailQty, setDetailQty] = useState(1)
  const [detailHint, setDetailHint] = useState(false)
  const [cardSize, setCardSize] = useState<Record<string, SizeId | null>>({})
  const [cardHint, setCardHint] = useState<string | null>(null)
  const [addedId, setAddedId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  // checkout state
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [nameErr, setNameErr] = useState('')
  const [emailErr, setEmailErr] = useState('')
  const [orderNo, setOrderNo] = useState<string | null>(null)

  // newsletter state
  const [newsEmail, setNewsEmail] = useState('')
  const [newsErr, setNewsErr] = useState('')
  const [newsDone, setNewsDone] = useState(false)

  const sizeLabel = (s: SizeId) => t(`products.sizes.${s}`)
  const bagCount = bag.reduce((n, i) => n + i.qty, 0)
  const subtotal = bag.reduce((n, i) => {
    const p = PRODUCTS.find((x) => x.id === i.productId)
    return n + (p ? p.price * i.qty : 0)
  }, 0)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('tuft-kids-shopify-lang', lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag))
    } catch {
      // storage unavailable
    }
  }, [bag])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(id)
  }, [toast])

  const addToBag = (product: Product, size: SizeId | null, qty: number) => {
    if (!size) return false
    setBag((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id && i.size === size)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], qty: next[idx].qty + qty }
        return next
      }
      return [...prev, { productId: product.id, size, qty }]
    })
    setAddedId(product.id)
    setToast(`${t(`${product.id}.name`)} — ${t('products.added')}`)
    setTimeout(() => setAddedId(null), 2000)
    return true
  }

  const setQty = (productId: string, size: SizeId, qty: number) => {
    setBag((prev) =>
      qty <= 0
        ? prev.filter((i) => !(i.productId === productId && i.size === size))
        : prev.map((i) => (i.productId === productId && i.size === size ? { ...i, qty } : i)),
    )
  }

  const removeItem = (productId: string, size: SizeId) => {
    setBag((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)))
  }

  const placeOrder = () => {
    let ok = true
    if (name.trim().length < 2) {
      setNameErr(t('checkout.invalidName'))
      ok = false
    } else setNameErr('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailErr(t('checkout.invalidEmail'))
      ok = false
    } else setEmailErr('')
    if (!ok) return
    setOrderNo(`TUFT-${Math.floor(100000 + Math.random() * 900000)}`)
    setBag([])
    setCheckoutOpen(false)
    setName('')
    setEmail('')
  }

  const subscribe = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsEmail.trim())) {
      setNewsErr(t('news.invalid'))
      return
    }
    setNewsErr('')
    setNewsDone(true)
  }

  const openDetail = (p: Product) => {
    setDetail(p)
    setDetailSize(cardSize[p.id] ?? null)
    setDetailQty(1)
    setDetailHint(false)
  }

  const isAr = lang === 'ar'

  return (
    <div className="min-h-screen bg-[#fff8ec] text-[#3d3a36]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b-2 border-[#fbeed3] bg-[#fff8ec]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#a8c8e8] font-display text-xl font-bold text-white">T</span>
            <span className="leading-none">
              <span className="block font-display text-2xl font-bold tracking-wide">{t('brand.name')}</span>
              <span className="block text-[11px] font-bold text-[#8a7f74]">{t('brand.tagline')}</span>
            </span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-bold md:flex">
            <a href="#shop" className="hover:text-[#6ea3d4]">{t('nav.shop')}</a>
            <a href="#pointelle" className="hover:text-[#6ea3d4]">{t('nav.pointelle')}</a>
            <a href="#about" className="hover:text-[#6ea3d4]">{t('nav.about')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(isAr ? 'en' : 'ar')}
              className="flex items-center gap-1.5 rounded-full border-2 border-[#e8d9b0] bg-white px-3 py-1.5 text-sm font-bold"
            >
              <Globe size={16} weight="bold" />
              {isAr ? 'English' : 'العربية'}
            </button>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="relative flex items-center gap-1.5 rounded-full bg-[#3d3a36] px-4 py-2 text-sm font-bold text-white"
              aria-label={t('nav.bag')}
            >
              <ShoppingBag size={18} weight="bold" />
              <span className="hidden sm:inline">{t('nav.bag')}</span>
              {bagCount > 0 && (
                <span className="absolute -top-2 -end-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#f6d365] text-xs font-extrabold text-[#3d3a36]">
                  {bagCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="rounded-full border-2 border-[#e8d9b0] bg-white px-3 py-1.5 text-sm font-bold md:hidden"
              aria-expanded={menuOpen}
            >
              {t('nav.menu')}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="flex flex-col gap-1 border-t-2 border-[#fbeed3] px-4 py-2 text-sm font-bold md:hidden">
            <a href="#shop" onClick={() => setMenuOpen(false)} className="rounded-lg px-2 py-2 hover:bg-[#fbeed3]">{t('nav.shop')}</a>
            <a href="#pointelle" onClick={() => setMenuOpen(false)} className="rounded-lg px-2 py-2 hover:bg-[#fbeed3]">{t('nav.pointelle')}</a>
            <a href="#about" onClick={() => setMenuOpen(false)} className="rounded-lg px-2 py-2 hover:bg-[#fbeed3]">{t('nav.about')}</a>
          </nav>
        )}
      </header>

      {/* Hero */}
      <section id="top" className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
        <div className="fade-up">
          <p className="mb-4 inline-block rounded-full bg-[#f6d365] px-4 py-1.5 text-xs font-extrabold tracking-wide uppercase">
            {t('hero.eyebrow')}
          </p>
          <h1 className="font-display text-5xl leading-[1.05] font-bold md:text-6xl">
            {t('hero.title1')}
            <br />
            <span className="text-[#6ea3d4] italic">{t('hero.title2')}</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-[#6b6156]">{t('hero.sub')}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#shop" className="flex items-center gap-2 rounded-full bg-[#3d3a36] px-6 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5">
              {t('hero.ctaShop')} <ArrowRight size={18} weight="bold" />
            </a>
            <a href="#pointelle" className="rounded-full border-2 border-[#3d3a36] bg-white px-6 py-3 font-bold transition hover:bg-[#fbeed3]">
              {t('hero.ctaPointelle')}
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {[t('hero.badge1'), t('hero.badge2'), t('hero.badge3')].map((b) => (
              <span key={b} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold shadow-sm">
                <Check size={14} weight="bold" className="text-[#6fb894]" /> {b}
              </span>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="float-soft">
            <GarmentSVG kind="cardigan" base="#8fb8e8" deep="#5b8fc4" accent="#fff3c4" bg="#dceafb" />
          </div>
          <div className="absolute bottom-2 start-2 max-w-[240px] rounded-3xl bg-white/95 p-4 shadow-xl backdrop-blur">
            <p className="text-xs font-bold text-[#8a7f74]">{t('hero.cardiganLabel')}</p>
            <p className="mt-1 text-sm font-bold">{t('hero.pointelleTitle')}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#6b6156]">{t('hero.pointelleText')}</p>
          </div>
          <div className="absolute top-4 end-2 rotate-6 rounded-full bg-[#f4b8c1] px-4 py-2 text-xs font-extrabold shadow-lg">
            {t('hero.pointelleTitle')} ✦
          </div>
        </div>
      </section>

      {/* Pointelle strip */}
      <section id="pointelle" className="bg-[#dceafb] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 text-center md:flex-row md:text-start">
          <div className="w-full max-w-[280px] shrink-0">
            <GarmentSVG kind="set" base="#fdf6e3" deep="#e8d9b0" accent="#a8c8e8" bg="#ffffff" />
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold md:text-4xl">{t('hero.pointelleTitle')}</h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-[#5b5348]">{t('hero.pointelleText')}</p>
            <p className="mt-3 text-sm font-bold text-[#6ea3d4]">{t('hero.cardiganLabel')}</p>
          </div>
        </div>
      </section>

      {/* Products */}
      <section id="shop" className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-center font-display text-4xl font-bold">{t('products.title')}</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-[#6b6156]">{t('products.subtitle')}</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p) => {
            const size = cardSize[p.id] ?? null
            return (
              <article key={p.id} className="overflow-hidden rounded-[2rem] bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl">
                <button type="button" onClick={() => openDetail(p)} className="block w-full cursor-pointer" aria-label={`${t(`${p.id}.name`)} — ${t('products.view')}`}>
                  <GarmentSVG kind={p.kind} base={p.base} deep={p.deep} accent={p.accent} bg={p.bg} />
                </button>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-bold">{t(`${p.id}.name`)}</h3>
                    <span className="rounded-full bg-[#fbeed3] px-3 py-1 text-sm font-extrabold">${p.price}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6b6156]">{t(`${p.id}.desc`)}</p>
                  <div className="mt-4">
                    <SizePicker
                      value={size}
                      onChange={(s) => {
                        setCardSize((prev) => ({ ...prev, [p.id]: s }))
                        setCardHint(null)
                      }}
                      label={t('products.sizeLabel')}
                      sizes={sizeLabel}
                    />
                  </div>
                  {cardHint === p.id && (
                    <p className="mt-2 text-sm font-bold text-[#c0564d]">{t('products.pickSize')}</p>
                  )}
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!addToBag(p, size, 1)) setCardHint(p.id)
                      }}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#3d3a36] px-4 py-2.5 font-bold text-white transition hover:bg-[#5b8fc4]"
                    >
                      <ShoppingBag size={18} weight="bold" />
                      {addedId === p.id ? t('products.added') : t('products.add')}
                    </button>
                    <button
                      type="button"
                      onClick={() => openDetail(p)}
                      className="rounded-full border-2 border-[#e8d9b0] px-4 py-2.5 font-bold transition hover:border-[#3d3a36]"
                    >
                      {t('products.view')}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Why Tuft + size guide */}
      <section id="about" className="bg-[#fbeed3] py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center font-display text-4xl font-bold">{t('why.title')}</h2>
          <p className="mt-3 text-center text-[#6b6156]">{t('why.subtitle')}</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { icon: <Leaf size={28} weight="fill" className="text-[#6fb894]" />, title: t('why.f1t'), text: t('why.f1d') },
              { icon: <Heart size={28} weight="fill" className="text-[#dd8fa0]" />, title: t('why.f2t'), text: t('why.f2d') },
              { icon: <WashingMachine size={28} weight="bold" className="text-[#6ea3d4]" />, title: t('why.f3t'), text: t('why.f3d') },
            ].map((f) => (
              <div key={f.title} className="rounded-[2rem] bg-white p-6 shadow-md">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#fff8ec]">{f.icon}</div>
                <h3 className="mt-4 font-display text-xl font-bold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6b6156]">{f.text}</p>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-12 max-w-2xl rounded-[2rem] bg-white p-6 shadow-md md:p-8">
            <h3 className="font-display text-2xl font-bold">{t('guide.title')}</h3>
            <p className="mt-1 text-sm text-[#6b6156]">{t('guide.subtitle')}</p>
            <table className="mt-5 w-full text-sm">
              <thead>
                <tr className="border-b-2 border-[#fbeed3] text-start text-xs font-bold tracking-wide text-[#8a7f74] uppercase">
                  <th className="py-2 text-start">{t('guide.colAge')}</th>
                  <th className="py-2 text-start">{t('guide.colHeight')}</th>
                  <th className="py-2 text-start">{t('guide.colWeight')}</th>
                </tr>
              </thead>
              <tbody>
                {(['r1', 'r2', 'r3', 'r4'] as const).map((r) => (
                  <tr key={r} className="border-b border-[#fbeed3] last:border-0">
                    <td className="py-3 font-bold">{t(`guide.${r}.age`)}</td>
                    <td className="py-3">{t(`guide.${r}.height`)}</td>
                    <td className="py-3">{t(`guide.${r}.weight`)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Footer + newsletter */}
      <footer className="bg-[#3d3a36] py-12 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <h3 className="font-display text-2xl font-bold">{t('news.title')}</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/70">{t('news.text')}</p>
              {newsDone ? (
                <p className="mt-4 flex items-center gap-2 rounded-full bg-[#6fb894]/20 px-4 py-3 text-sm font-bold text-[#a8dcc0]">
                  <Check size={18} weight="bold" /> {t('news.success')}
                </p>
              ) : (
                <form
                  className="mt-4 flex max-w-md gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    subscribe()
                  }}
                >
                  <label htmlFor="news-email" className="sr-only">{t('checkout.email')}</label>
                  <input
                    id="news-email"
                    type="email"
                    value={newsEmail}
                    onChange={(e) => setNewsEmail(e.target.value)}
                    placeholder={t('news.placeholder')}
                    className="min-w-0 flex-1 rounded-full bg-white px-4 py-2.5 text-sm text-[#3d3a36] outline-none"
                  />
                  <button type="submit" className="shrink-0 rounded-full bg-[#f6d365] px-5 py-2.5 text-sm font-extrabold text-[#3d3a36]">
                    {t('news.subscribe')}
                  </button>
                </form>
              )}
              {newsErr && <p className="mt-2 text-sm font-bold text-[#f4b8c1]">{newsErr}</p>}
            </div>
            <div className="flex gap-12 text-sm">
              <div>
                <p className="font-display text-lg font-bold">{t('footer.shop')}</p>
                <ul className="mt-3 space-y-2 text-white/70">
                  <li><a href="#shop" className="hover:text-white">{t('nav.shop')}</a></li>
                  <li><a href="#pointelle" className="hover:text-white">{t('nav.pointelle')}</a></li>
                  <li><a href="#about" className="hover:text-white">{t('nav.about')}</a></li>
                </ul>
              </div>
              <div>
                <p className="font-display text-lg font-bold">{t('footer.help')}</p>
                <ul className="mt-3 space-y-2 text-white/70">
                  <li>{t('footer.shipping')}</li>
                  <li>{t('footer.returns')}</li>
                  <li>{t('footer.contact')}</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-10 border-t border-white/15 pt-6 text-center text-xs leading-relaxed text-white/60">
            <p>{t('footer.demoNote')}</p>
            <p className="mt-1">© {new Date().getFullYear()} {t('footer.rights')}</p>
          </div>
        </div>
      </footer>

      {/* Product detail modal with magnifier */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6" onClick={() => setDetail(null)}>
          <div
            className="pop-in max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-[2rem] bg-[#fff8ec] p-5 shadow-2xl sm:rounded-[2rem] sm:p-7"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={t(`${detail.id}.name`)}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-3xl font-bold">{t(`${detail.id}.name`)}</h3>
              <button type="button" onClick={() => setDetail(null)} className="rounded-full bg-white p-2 shadow" aria-label={t('detail.close')}>
                <X size={20} weight="bold" />
              </button>
            </div>
            <p className="mt-1 text-sm text-[#6b6156]">{t(`${detail.id}.desc`)}</p>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              <MagnifierView
                product={detail}
                hint={t('detail.lensHint')}
                lensOnLabel={t('detail.lensOn')}
                lensOffLabel={t('detail.lensOff')}
              />
              <div className="flex flex-col gap-5">
                <p className="font-display text-3xl font-bold">${detail.price}</p>
                <SizePicker value={detailSize} onChange={(s) => { setDetailSize(s); setDetailHint(false) }} label={t('detail.sizeByAge')} sizes={sizeLabel} />
                {detailHint && <p className="text-sm font-bold text-[#c0564d]">{t('products.pickSize')}</p>}
                <div>
                  <p className="mb-2 text-xs font-bold tracking-wide text-[#8a7f74] uppercase">{t('detail.qty')}</p>
                  <div className="flex w-fit items-center gap-3 rounded-full border-2 border-[#e8d9b0] bg-white px-2 py-1">
                    <button type="button" onClick={() => setDetailQty((q) => Math.max(1, q - 1))} className="rounded-full p-1.5 hover:bg-[#fbeed3]" aria-label="decrease quantity">
                      <Minus size={16} weight="bold" />
                    </button>
                    <span className="w-6 text-center font-extrabold">{detailQty}</span>
                    <button type="button" onClick={() => setDetailQty((q) => Math.min(9, q + 1))} className="rounded-full p-1.5 hover:bg-[#fbeed3]" aria-label="increase quantity">
                      <Plus size={16} weight="bold" />
                    </button>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#8a7f74]">{t('detail.tapHint')}</p>
                <button
                  type="button"
                  onClick={() => {
                    if (!addToBag(detail, detailSize, detailQty)) {
                      setDetailHint(true)
                      return
                    }
                    setDetail(null)
                    setBagOpen(true)
                  }}
                  className="flex items-center justify-center gap-2 rounded-full bg-[#3d3a36] px-6 py-3 font-bold text-white transition hover:bg-[#5b8fc4]"
                >
                  <ShoppingBag size={18} weight="bold" />
                  {t('products.add')} — ${detail.price * detailQty}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bag drawer */}
      {bagOpen && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setBagOpen(false)}>
          <aside
            className="slide-in absolute top-0 end-0 flex h-full w-full max-w-md flex-col bg-[#fff8ec] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={t('bag.title')}
          >
            <div className="flex items-center justify-between border-b-2 border-[#fbeed3] px-5 py-4">
              <h3 className="font-display text-2xl font-bold">{t('bag.title')}</h3>
              <button type="button" onClick={() => setBagOpen(false)} className="rounded-full bg-white p-2 shadow" aria-label={t('ui.close')}>
                <X size={20} weight="bold" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {orderNo ? (
                <div className="rounded-[2rem] bg-white p-6 text-center shadow">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#a8dcc0]"><Check size={28} weight="bold" /></span>
                  <h4 className="mt-4 font-display text-2xl font-bold">{t('checkout.orderPlaced')}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#6b6156]">{t('checkout.orderThanks')}</p>
                  <p className="mt-4 rounded-full bg-[#fbeed3] px-4 py-2 text-sm font-extrabold">
                    {t('checkout.orderNumber')}: {orderNo}
                  </p>
                  <button
                    type="button"
                    onClick={() => { setOrderNo(null); setBagOpen(false) }}
                    className="mt-5 rounded-full bg-[#3d3a36] px-6 py-2.5 font-bold text-white"
                  >
                    {t('bag.continueShopping')}
                  </button>
                </div>
              ) : bag.length === 0 ? (
                <div className="py-10 text-center">
                  <ShoppingBag size={48} className="mx-auto text-[#d8c9a8]" />
                  <p className="mt-4 font-bold">{t('bag.empty')}</p>
                  <p className="mt-1 text-sm text-[#8a7f74]">{t('bag.emptyHint')}</p>
                  <button
                    type="button"
                    onClick={() => setBagOpen(false)}
                    className="mt-5 rounded-full bg-[#3d3a36] px-6 py-2.5 font-bold text-white"
                  >
                    {t('bag.continueShopping')}
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {bag.map((item) => {
                    const p = PRODUCTS.find((x) => x.id === item.productId)
                    if (!p) return null
                    return (
                      <li key={`${item.productId}-${item.size}`} className="flex gap-3 rounded-[1.5rem] bg-white p-3 shadow-sm">
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl">
                          <GarmentSVG kind={p.kind} base={p.base} deep={p.deep} accent={p.accent} bg={p.bg} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold">{t(`${p.id}.name`)}</p>
                          <p className="text-xs text-[#8a7f74]">{t('bag.size')}: {sizeLabel(item.size)}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <div className="flex items-center gap-2 rounded-full border-2 border-[#e8d9b0] px-1.5 py-0.5">
                              <button type="button" onClick={() => setQty(item.productId, item.size, item.qty - 1)} className="rounded-full p-1 hover:bg-[#fbeed3]" aria-label="decrease quantity">
                                <Minus size={14} weight="bold" />
                              </button>
                              <span className="w-5 text-center text-sm font-extrabold">{item.qty}</span>
                              <button type="button" onClick={() => setQty(item.productId, item.size, item.qty + 1)} className="rounded-full p-1 hover:bg-[#fbeed3]" aria-label="increase quantity">
                                <Plus size={14} weight="bold" />
                              </button>
                            </div>
                            <button type="button" onClick={() => removeItem(item.productId, item.size)} className="rounded-full p-1.5 text-[#c0564d] hover:bg-[#fbe3e8]" aria-label={t('bag.remove')}>
                              <Trash size={16} weight="bold" />
                            </button>
                          </div>
                        </div>
                        <span className="font-extrabold">${p.price * item.qty}</span>
                      </li>
                    )
                  })}
                </ul>
              )}

              {bag.length > 0 && !orderNo && (
                <div className="mt-6">
                  <div className="flex items-center justify-between border-t-2 border-[#fbeed3] pt-4 text-lg font-extrabold">
                    <span>{t('bag.subtotal')}</span>
                    <span>${subtotal}</span>
                  </div>
                  {checkoutOpen ? (
                    <form
                      className="mt-5 space-y-3 rounded-[1.5rem] bg-white p-4 shadow"
                      onSubmit={(e) => { e.preventDefault(); placeOrder() }}
                    >
                      <h4 className="font-display text-xl font-bold">{t('checkout.title')}</h4>
                      <div>
                        <label htmlFor="co-name" className="text-xs font-bold text-[#8a7f74]">{t('checkout.name')}</label>
                        <input
                          id="co-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t('checkout.namePlaceholder')}
                          className="mt-1 w-full rounded-full border-2 border-[#e8d9b0] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#6ea3d4]"
                        />
                        {nameErr && <p className="mt-1 text-xs font-bold text-[#c0564d]">{nameErr}</p>}
                      </div>
                      <div>
                        <label htmlFor="co-email" className="text-xs font-bold text-[#8a7f74]">{t('checkout.email')}</label>
                        <input
                          id="co-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder={t('checkout.emailPlaceholder')}
                          className="mt-1 w-full rounded-full border-2 border-[#e8d9b0] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#6ea3d4]"
                        />
                        {emailErr && <p className="mt-1 text-xs font-bold text-[#c0564d]">{emailErr}</p>}
                      </div>
                      <button type="submit" className="w-full rounded-full bg-[#3d3a36] py-3 font-bold text-white">
                        {t('checkout.placeOrder')}
                      </button>
                      <p className="text-center text-xs text-[#8a7f74]">{t('checkout.demoNote')}</p>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCheckoutOpen(true)}
                      className="mt-5 w-full rounded-full bg-[#3d3a36] py-3 font-bold text-white transition hover:bg-[#5b8fc4]"
                    >
                      {t('bag.checkout')}
                    </button>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#3d3a36] px-5 py-3 text-sm font-bold text-white shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  )
}
