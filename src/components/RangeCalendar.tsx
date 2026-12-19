import { useMemo, useState } from 'react'
import { addDays, overlaps, parseISO, toISO } from '../lib/dates'
import type { BlockedRange } from '../lib/api'

type Props = {
  blocked: BlockedRange[]
  start: string
  end: string
  onChange: (start: string, end: string) => void
  months?: number
}

const WD = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

export default function RangeCalendar({ blocked, start, end, onChange, months = 2 }: Props) {
  const today = toISO(new Date())
  const [base, setBase] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [hover, setHover] = useState('')

  const isBlocked = useMemo(() => {
    const set = new Set<string>()
    blocked.forEach((b) => {
      for (let d = parseISO(b.start_date); toISO(d) <= b.end_date; d = addDays(d, 1)) set.add(toISO(d))
    })
    return (iso: string) => set.has(iso)
  }, [blocked])

  const click = (iso: string) => {
    if (iso < today || isBlocked(iso)) return
    if (!start || (start && end) || iso < start) return onChange(iso, '')
    // empêcher de traverser une période réservée
    if (blocked.some((b) => overlaps(start, iso, b.start_date, b.end_date))) return onChange(iso, '')
    onChange(start, iso)
  }

  const rangeEnd = end || (start && hover > start && !blocked.some((b) => overlaps(start, hover, b.start_date, b.end_date)) ? hover : '')

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button type="button" onClick={() => setBase(new Date(base.getFullYear(), base.getMonth() - 1, 1))}
          disabled={base <= new Date(new Date().getFullYear(), new Date().getMonth(), 1)}
          className="w-9 h-9 rounded-full hover:bg-neutral-100 disabled:opacity-30" aria-label="Mois précédent">‹</button>
        <div className="flex-1" />
        <button type="button" onClick={() => setBase(new Date(base.getFullYear(), base.getMonth() + 1, 1))}
          className="w-9 h-9 rounded-full hover:bg-neutral-100" aria-label="Mois suivant">›</button>
      </div>
      <div className={`grid gap-8 ${months > 1 ? 'md:grid-cols-2' : ''}`}>
        {Array.from({ length: months }).map((_, mi) => {
          const m = new Date(base.getFullYear(), base.getMonth() + mi, 1)
          const lead = (m.getDay() + 6) % 7
          const dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()
          return (
            <div key={mi} className={mi > 0 ? 'hidden md:block' : ''}>
              <p className="text-center font-semibold text-neutral-900 capitalize mb-3">{m.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</p>
              <div className="grid grid-cols-7 text-center text-[11px] text-neutral-400 mb-1">{WD.map((w, i) => <span key={i}>{w}</span>)}</div>
              <div className="grid grid-cols-7 gap-y-1" onMouseLeave={() => setHover('')}>
                {Array.from({ length: lead }).map((_, i) => <span key={'l' + i} />)}
                {Array.from({ length: dim }).map((_, i) => {
                  const iso = toISO(new Date(m.getFullYear(), m.getMonth(), i + 1))
                  const past = iso < today, bl = isBlocked(iso)
                  const isS = iso === start, isE = iso === rangeEnd
                  const inR = start && rangeEnd && iso > start && iso < rangeEnd
                  return (
                    <button type="button" key={iso} onClick={() => click(iso)} onMouseEnter={() => setHover(iso)} disabled={past || bl}
                      title={bl ? 'Déjà réservé' : undefined}
                      className={`relative h-10 text-sm transition-colors
                        ${inR ? 'bg-neutral-100' : ''}
                        ${isS && rangeEnd ? 'rounded-l-full bg-neutral-100' : ''} ${isE && start ? 'rounded-r-full bg-neutral-100' : ''}`}>
                      <span className={`mx-auto flex items-center justify-center w-10 h-10 rounded-full
                        ${isS || isE ? 'bg-neutral-900 text-white font-semibold' : ''}
                        ${!isS && !isE && !past && !bl ? 'hover:ring-1 hover:ring-neutral-900' : ''}
                        ${past ? 'text-neutral-300' : ''}
                        ${bl ? 'text-neutral-300 line-through decoration-red-400' : ''}`}>{i + 1}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-neutral-500">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-neutral-900" /> Votre sélection</span>
        <span className="flex items-center gap-1.5"><span className="line-through decoration-red-400 text-neutral-400">12</span> Déjà réservé</span>
      </div>
    </div>
  )
}
