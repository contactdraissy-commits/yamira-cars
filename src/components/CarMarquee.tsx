import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Car } from '../lib/types'

const SPEED = 0.8

export default function CarMarquee({ cars }: { cars: Car[] }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const nav = useNavigate()
  const st = useRef({ offset: 0, velocity: 0, dragging: false, startX: 0, startOffset: 0, lastX: 0, lastT: 0, moved: 0 })

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const t = trackRef.current, s = st.current
      if (t) {
        if (!s.dragging) {
          if (Math.abs(s.velocity) > 0.1) { s.offset += s.velocity; s.velocity *= 0.95 }
          else { s.velocity = 0; s.offset -= SPEED }
        }
        const half = t.scrollWidth / 2
        if (half > 0) {
          if (s.offset <= -half) { s.offset += half; s.startOffset += half }
          if (s.offset > 0) { s.offset -= half; s.startOffset -= half }
        }
        t.style.transform = `translate3d(${s.offset}px,0,0)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const down = (e: React.PointerEvent) => {
    const s = st.current
    s.dragging = true; s.velocity = 0; s.moved = 0
    s.startX = s.lastX = e.clientX; s.startOffset = s.offset; s.lastT = performance.now()
    trackRef.current?.setPointerCapture(e.pointerId)
    trackRef.current?.classList.add('cursor-grabbing')
  }
  const move = (e: React.PointerEvent) => {
    const s = st.current
    if (!s.dragging) return
    const now = performance.now(), dt = Math.max(1, now - s.lastT), dx = e.clientX - s.lastX
    s.velocity = (dx / dt) * 16
    s.lastX = e.clientX; s.lastT = now
    s.moved = Math.max(s.moved, Math.abs(e.clientX - s.startX))
    s.offset = s.startOffset + (e.clientX - s.startX)
  }
  const up = (e: React.PointerEvent) => {
    const s = st.current
    if (!s.dragging) return
    s.dragging = false
    trackRef.current?.classList.remove('cursor-grabbing')
    if (s.moved < 6) {
      // simple clic → ouvrir la voiture
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-car]') as HTMLElement | null
      if (el?.dataset.car) nav(`/voiture/${el.dataset.car}`)
    }
  }

  const items = [...cars, ...cars, ...cars, ...cars].slice(0, Math.max(8, cars.length * 2))
  const loop = [...items, ...items]

  return (
    <section className="relative py-4 overflow-hidden">
      <div className="pointer-events-none absolute top-0 left-0 right-0 h-[80px] sm:h-[100px] z-10">
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="w-full h-full"><path d="M0 0H1440V50C1440 50 1200 100 720 100C240 100 0 50 0 50V0Z" fill="white" /></svg>
      </div>
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[80px] sm:h-[100px] z-10">
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="w-full h-full"><path d="M0 100H1440V50C1440 50 1200 0 720 0C240 0 0 50 0 50V100Z" fill="white" /></svg>
      </div>
      <div ref={trackRef} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className="flex w-max gap-3 sm:gap-4 py-4 select-none cursor-grab touch-pan-y" style={{ willChange: 'transform' }}>
        {loop.map((c, i) => (
          <div key={i} data-car={c.id} className="group relative w-60 h-80 sm:w-80 sm:h-[32rem] flex-shrink-0 rounded-2xl overflow-hidden bg-neutral-100">
            <img src={c.image} alt="" loading="lazy" draggable={false} className="w-full h-full object-cover pointer-events-none transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="pointer-events-none absolute left-4 right-4 bottom-[96px] sm:bottom-[124px] flex items-end justify-between text-white">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-white/70">{c.category}</p>
                <p className="text-lg sm:text-xl font-semibold tracking-tight">{c.name}</p>
              </div>
              <p className="text-sm font-medium whitespace-nowrap"><span className="text-gold-300">{c.price_per_day}</span> DH/j</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
