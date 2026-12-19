import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import RangeCalendar from '../components/RangeCalendar'
import { WaIcon } from '../components/WhatsAppFab'
import { createBooking, getAvailability, getCars, type BlockedRange } from '../lib/api'
import { LOCATIONS, waLink } from '../lib/config'
import { fmtDate, overlaps, rentalDays } from '../lib/dates'
import { FALLBACK_CARS } from '../lib/fallbackCars'
import type { Booking, Car } from '../lib/types'

const HOURS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)
const inputCls = 'w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-[15px] text-neutral-900 outline-none focus:border-neutral-900 transition-colors'

export default function CarPage() {
  const { id } = useParams()
  const [cars, setCars] = useState<Car[]>(FALLBACK_CARS)
  const [blocked, setBlocked] = useState<BlockedRange[]>([])
  const [qs] = useSearchParams()
  const today = new Date().toISOString().slice(0, 10)
  const okDate = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= today ? v : '')
  const [start, setStart] = useState(() => okDate(qs.get('du')))
  const [end, setEnd] = useState(() => (okDate(qs.get('du')) && okDate(qs.get('au')) > okDate(qs.get('du')) ? okDate(qs.get('au')) : ''))
  const [pt, setPt] = useState('10:00')
  const [rt, setRt] = useState('10:00')
  const [loc, setLoc] = useState(LOCATIONS[0])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')
  const [website, setWebsite] = useState('') // champ piège anti-robots
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState<{ booking: Partial<Booking>; link: string } | null>(null)

  useEffect(() => { getCars().then(setCars) }, [])
  useEffect(() => {
    if (!id) return
    window.scrollTo(0, 0)
    getAvailability(id).then((b) => {
      setBlocked(b)
      setStart((s) => { if (s && end && b.some((r) => overlaps(s, end, r.start_date, r.end_date))) { setEnd(''); setErr('Ces dates ne sont plus libres pour cette voiture, choisissez-en d’autres.'); return '' } return s })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const car = cars.find((c) => c.id === id)
  const days = rentalDays(start, pt, end, rt)
  const total = car ? days * car.price_per_day : 0
  const others = useMemo(() => cars.filter((c) => c.id !== id).slice(0, 3), [cars, id])

  if (!car) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-2xl font-semibold">Voiture introuvable</p>
      <Link to="/" className="underline underline-offset-4">Retour à l’accueil</Link>
    </div>
  )

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    if (!start || !end) return setErr('Choisissez la date de départ et la date de retour sur le calendrier.')
    if (days < 1) return setErr('L’heure de retour doit être après l’heure de départ.')
    if (name.trim().length < 2) return setErr('Indiquez votre nom complet.')
    if (phone.replace(/\D/g, '').length < 9) return setErr('Indiquez un numéro de téléphone valide.')
    setBusy(true)
    let booking: Partial<Booking> = { ref: '', days, total }
    try {
      booking = (await createBooking({ car_id: car.id, start_date: start, end_date: end, pickup_time: pt, return_time: rt, pickup_location: loc, customer_name: name, customer_phone: phone, note, website })).booking
    } catch (ex) {
      const msg = (ex as Error).message
      if (/réservée|invalide|passée|introuvable|Trop|attente/i.test(msg)) { setBusy(false); setErr(msg); getAvailability(car.id).then(setBlocked); return }
      // base indisponible : on envoie quand même la demande sur WhatsApp
    }
    const lines = [
      `Salam Yamira Cars 👋`,
      `Je souhaite réserver :`,
      `🚗 ${car.name}`,
      `📅 Du ${fmtDate(start)} à ${pt} au ${fmtDate(end)} à ${rt}`,
      `📍 ${loc}`,
      `⏱️ ${booking.days ?? days} jour(s) — Total : ${booking.total ?? total} DH`,
      `👤 ${name}`,
      `📞 ${phone}`,
      note ? `📝 ${note}` : '',
      booking.ref ? `Réf : ${booking.ref}` : '',
      `Merci de confirmer la disponibilité.`,
    ].filter(Boolean)
    const link = waLink(lines.join('\n'))
    setDone({ booking, link })
    setBusy(false)
    window.location.href = link
  }

  if (done) return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-24 pb-16">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto w-16 h-16 rounded-full bg-neutral-900 text-white flex items-center justify-center text-2xl">✓</div>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">Demande enregistrée</h1>
        {done.booking.ref && <p className="mt-2 text-neutral-500">Référence <span className="font-semibold text-neutral-900">{done.booking.ref}</span></p>}
        <p className="mt-4 text-neutral-600 leading-relaxed">Envoyez le message WhatsApp pour finaliser. Dès que l’agence confirme, la {car.name} est bloquée à votre nom du {fmtDate(start)} au {fmtDate(end)}.</p>
        <a href={done.link} className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#25D366] text-white px-6 py-3.5 font-medium hover:brightness-95"><WaIcon className="w-5 h-5" /> Envoyer sur WhatsApp</a>
        <div className="mt-6"><Link to="/" className="text-sm underline underline-offset-4 text-neutral-500 hover:text-neutral-900">Retour à l’accueil</Link></div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10 pt-24 sm:pt-28 pb-24">
        <Link to="/#flotte" className="text-sm text-neutral-500 hover:text-neutral-900">← Toutes les voitures</Link>
        <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_1fr]">
          {/* visuel */}
          <div>
            <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] rounded-3xl overflow-hidden bg-neutral-100">
              <img src={car.image} alt={car.name} className="w-full h-full object-cover" />
            </div>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[['Catégorie', car.category], ['Boîte', car.gearbox], ['Carburant', car.fuel], ['Places', String(car.seats)]].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-neutral-50 px-4 py-3"><p className="text-[11px] uppercase tracking-[0.15em] text-neutral-400">{k}</p><p className="mt-1 text-sm font-medium text-neutral-900">{v}</p></div>
              ))}
            </div>
          </div>

          {/* réservation */}
          <form onSubmit={submit} className="lg:sticky lg:top-24 self-start">
            <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">{car.brand}</p>
            <h1 className="mt-2 text-4xl sm:text-5xl font-semibold tracking-tight text-neutral-900">{car.name}</h1>
            <p className="mt-3 text-neutral-600 leading-relaxed">{car.description}</p>
            <p className="mt-4"><span className="text-3xl font-semibold">{car.price_per_day}</span> <span className="text-neutral-500">DH / jour</span></p>

            <div className="mt-8 rounded-3xl border border-neutral-200 p-4 sm:p-6">
              <p className="font-semibold text-neutral-900">1. Vos dates</p>
              <p className="text-sm text-neutral-500 mb-4">{start ? (end ? `${fmtDate(start)} → ${fmtDate(end)}` : 'Choisissez maintenant la date de retour') : 'Touchez la date de départ puis la date de retour'}</p>
              <RangeCalendar blocked={blocked} start={start} end={end} onChange={(s, e) => { setStart(s); setEnd(e) }} />
              <div className="mt-5 grid grid-cols-2 gap-3">
                <label className="text-sm text-neutral-500">Heure de départ
                  <select value={pt} onChange={(e) => setPt(e.target.value)} className={inputCls + ' mt-1'}>{HOURS.map((h) => <option key={h}>{h}</option>)}</select>
                </label>
                <label className="text-sm text-neutral-500">Heure de retour
                  <select value={rt} onChange={(e) => setRt(e.target.value)} className={inputCls + ' mt-1'}>{HOURS.map((h) => <option key={h}>{h}</option>)}</select>
                </label>
              </div>
            </div>

            <div className="mt-4 rounded-3xl border border-neutral-200 p-4 sm:p-6 space-y-3">
              <p className="font-semibold text-neutral-900">2. Vos informations</p>
              <select value={loc} onChange={(e) => setLoc(e.target.value)} className={inputCls} aria-label="Lieu de prise en charge">{LOCATIONS.map((l) => <option key={l}>{l}</option>)}</select>
              <input value={website} onChange={(e) => setWebsite(e.target.value)} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom complet" autoComplete="name" className={inputCls} />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Téléphone / WhatsApp" type="tel" autoComplete="tel" className={inputCls} />
              <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Remarque (numéro de vol, siège bébé...) — facultatif" rows={2} className={inputCls + ' resize-none'} />
            </div>

            <div className="mt-4 rounded-3xl bg-neutral-900 text-white p-5 sm:p-6">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-sm text-white/60">{days > 0 ? `${days} jour${days > 1 ? 's' : ''} × ${car.price_per_day} DH` : 'Total estimé'}</p>
                  <p className="mt-1 text-4xl font-semibold tracking-tight"><span className="gold-text">{total}</span> <span className="text-lg text-white/70">DH</span></p>
                </div>
                <p className="text-xs text-white/50 text-right max-w-[9rem]">Paiement à la remise des clés</p>
              </div>
              {err && <p className="mt-4 rounded-xl bg-red-500/15 text-red-200 px-4 py-3 text-sm">{err}</p>}
              <button disabled={busy} className="mt-5 w-full flex items-center justify-center gap-2 rounded-full bg-white text-neutral-900 py-3.5 font-semibold hover:bg-neutral-100 disabled:opacity-60 transition-colors">
                <WaIcon className="w-5 h-5 text-[#25D366]" /> {busy ? 'Envoi…' : 'Réserver et confirmer sur WhatsApp'}
              </button>
              <p className="mt-3 text-center text-xs text-white/50">La voiture est bloquée pour vous dès la confirmation de l’agence.</p>
            </div>
          </form>
        </div>

        {others.length > 0 && (
          <div className="mt-24">
            <h2 className="text-2xl font-semibold tracking-tight">Autres voitures</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              {others.map((c) => (
                <Link key={c.id} to={`/voiture/${c.id}`} className="group">
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-neutral-100"><img src={c.image} alt={c.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>
                  <p className="mt-3 font-semibold">{c.name}</p><p className="text-sm text-neutral-500">{c.price_per_day} DH/jour</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
