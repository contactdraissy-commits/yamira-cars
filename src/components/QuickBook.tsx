import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Car } from '../lib/types'
import { addDays, rentalDays, toISO } from '../lib/dates'

const field = 'w-full bg-transparent text-[15px] font-medium text-neutral-900 outline-none'

export default function QuickBook({ cars }: { cars: Car[] }) {
  const nav = useNavigate()
  const today = toISO(new Date())
  const [carId, setCarId] = useState(cars[0]?.id || '')
  const [from, setFrom] = useState(toISO(addDays(new Date(), 1)))
  const [to, setTo] = useState(toISO(addDays(new Date(), 4)))
  const car = cars.find((c) => c.id === carId) || cars[0]
  const days = useMemo(() => rentalDays(from, '10:00', to, '10:00'), [from, to])

  return (
    <div className="reveal relative z-20 mx-auto max-w-5xl px-4 sm:px-6 -mt-2">
      <form onSubmit={(e) => { e.preventDefault(); nav(`/voiture/${car.id}?du=${from}&au=${to}`) }}
        className="grid grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_auto] items-stretch gap-px overflow-hidden rounded-[1.75rem] bg-neutral-200 ring-1 ring-neutral-200 shadow-[0_30px_80px_-40px_rgba(0,0,0,.35)]">
        <label className="col-span-2 md:col-span-1 bg-white px-5 py-3.5">
          <span className="block text-[11px] uppercase tracking-[0.16em] text-neutral-400">Voiture</span>
          <select value={carId} onChange={(e) => setCarId(e.target.value)} className={field}>
            {cars.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.price_per_day} DH/j</option>)}
          </select>
        </label>
        <label className="bg-white px-5 py-3.5">
          <span className="block text-[11px] uppercase tracking-[0.16em] text-neutral-400">Départ</span>
          <input type="date" min={today} value={from} onChange={(e) => { setFrom(e.target.value); if (e.target.value >= to) setTo(toISO(addDays(new Date(e.target.value), 1))) }} className={field} />
        </label>
        <label className="bg-white px-5 py-3.5">
          <span className="block text-[11px] uppercase tracking-[0.16em] text-neutral-400">Retour</span>
          <input type="date" min={from} value={to} onChange={(e) => setTo(e.target.value)} className={field} />
        </label>
        <div className="col-span-2 md:col-span-1 bg-white p-2 flex items-center gap-3">
          <div className="pl-3 md:hidden lg:block min-w-[7.5rem]">
            <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-400">{days} jour{days > 1 ? 's' : ''}</p>
            <p className="text-lg font-semibold text-neutral-900">{car ? days * car.price_per_day : 0} DH</p>
          </div>
          <button className="ml-auto h-full min-h-[52px] rounded-[1.25rem] bg-neutral-900 px-6 text-sm font-medium text-white hover:bg-neutral-800 transition-colors whitespace-nowrap">Vérifier la dispo →</button>
        </div>
      </form>
    </div>
  )
}
