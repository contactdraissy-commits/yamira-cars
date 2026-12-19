import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CarMarquee from '../components/CarMarquee'
import Footer from '../components/Footer'
import { getCars } from '../lib/api'
import { FALLBACK_CARS } from '../lib/fallbackCars'
import { waLink } from '../lib/config'
import type { Car } from '../lib/types'
import { useReveal } from '../lib/useReveal'

const STEPS = [
  { n: '01', t: 'Choisissez', d: 'Parcourez la flotte et ouvrez la voiture qui vous plaît. Les jours déjà réservés sont grisés.' },
  { n: '02', t: 'Réservez', d: 'Choisissez vos dates, vos heures et le lieu de prise en charge. Le prix total s’affiche instantanément.' },
  { n: '03', t: 'Confirmez', d: 'Votre demande part sur WhatsApp. L’agence confirme et la voiture est bloquée à votre nom.' },
]

function FleetCard({ c }: { c: Car }) {
  return (
    <Link to={`/voiture/${c.id}`} className="reveal group block">
      <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-neutral-100">
        <img src={c.image} alt={c.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]" />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 backdrop-blur px-3 py-1 text-xs font-medium text-neutral-900">{c.category}</span>
        <span className="absolute bottom-3 right-3 rounded-full bg-neutral-900 text-white px-4 py-2 text-sm font-medium translate-y-2 opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:translate-y-0">Réserver →</span>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-neutral-900">{c.name}</h3>
          <p className="mt-1 text-sm text-neutral-500">{c.gearbox} · {c.fuel} · {c.seats} places</p>
        </div>
        <p className="text-right whitespace-nowrap"><span className="text-xl font-semibold text-neutral-900">{c.price_per_day}</span><span className="text-sm text-neutral-500"> DH/jour</span></p>
      </div>
    </Link>
  )
}

export default function Home() {
  const [cars, setCars] = useState<Car[]>(FALLBACK_CARS)
  const [filter, setFilter] = useState('Toutes')
  useEffect(() => { getCars().then(setCars) }, [])
  useReveal([cars, filter])

  const cats = useMemo(() => ['Toutes', ...Array.from(new Set(cars.map((c) => c.category)))], [cars])
  const shown = filter === 'Toutes' ? cars : cars.filter((c) => c.category === filter)
  const minPrice = Math.min(...cars.map((c) => c.price_per_day))

  return (
    <div id="top" className="min-h-screen bg-white overflow-hidden">
      {/* HERO */}
      <section className="pt-24 sm:pt-28 pb-1 text-center px-4 sm:px-6">
        <p className="reveal inline-flex items-center gap-2 text-xs sm:text-sm text-neutral-500">
          <span className="w-1.5 h-1.5 rounded-full bg-gold-500" /> Casablanca • Rabat • Marrakech — 24h/24
        </p>
        <h1 className="reveal mt-4 text-4xl sm:text-5xl md:text-7xl lg:text-[5.5rem] font-semibold tracking-tight text-neutral-900 leading-[1.05] max-w-4xl mx-auto">
          La route vous attend.<br /><span className="gold-text">Yamira Cars</span>
        </h1>
        <p className="reveal mt-4 sm:mt-6 text-base sm:text-lg md:text-xl text-neutral-900 max-w-xl mx-auto leading-relaxed">
          Choisissez votre voiture, vos dates, et voyez le prix tout de suite.
        </p>
      </section>

      <CarMarquee cars={cars} />

      <section className="text-center px-4 sm:px-6 pt-2 pb-12 sm:pb-16 max-w-2xl mx-auto">
        <p className="text-base sm:text-lg md:text-xl text-neutral-900 leading-relaxed">
          Des voitures récentes, propres et assurées, livrées à l’aéroport ou à votre porte. À partir de {minPrice} DH par jour, sans mauvaise surprise.
        </p>
        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
          <a href="#flotte" className="text-neutral-900 font-semibold underline underline-offset-4 decoration-neutral-400 hover:decoration-neutral-900 transition-colors">Réserver maintenant</a>
          <a href={waLink('Salam Yamira Cars, j’ai une question :')} target="_blank" rel="noreferrer" className="text-neutral-900 font-semibold underline underline-offset-4 decoration-neutral-400 hover:decoration-neutral-900 transition-colors">Poser une question</a>
        </div>
      </section>

      {/* FLOTTE */}
      <section id="flotte" className="px-4 sm:px-6 md:px-10 py-16 sm:py-24 max-w-6xl mx-auto scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="reveal">
            <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">La flotte</p>
            <h2 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-neutral-900">Choisissez votre voiture</h2>
          </div>
          <div className="reveal flex flex-wrap gap-2">
            {cats.map((c) => (
              <button key={c} onClick={() => setFilter(c)}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${filter === c ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'}`}>{c}</button>
            ))}
          </div>
        </div>
        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => <FleetCard key={c.id} c={c} />)}
        </div>
      </section>

      {/* ETAPES */}
      <section id="etapes" className="px-4 sm:px-6 md:px-10 py-16 sm:py-24 bg-neutral-50 scroll-mt-16">
        <div className="max-w-6xl mx-auto">
          <p className="reveal text-xs uppercase tracking-[0.2em] text-neutral-400">Comment ça marche</p>
          <h2 className="reveal mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-neutral-900 max-w-2xl">Trois étapes, et les clés sont à vous.</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.n} className="reveal border-t border-neutral-300 pt-6" style={{ transitionDelay: `${i * 120}ms` }}>
                <p className="gold-text text-5xl font-semibold tracking-tight">{s.n}</p>
                <h3 className="mt-4 text-xl font-semibold text-neutral-900">{s.t}</h3>
                <p className="mt-2 text-neutral-600 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BRANDING */}
      <section id="agence" className="relative bg-[#0b0b0b] text-white px-4 sm:px-6 md:px-10 py-20 sm:py-28 overflow-hidden scroll-mt-16">
        <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-[radial-gradient(circle,rgba(201,162,75,.22),transparent_60%)]" />
        <div className="relative max-w-6xl mx-auto grid items-center gap-14 md:grid-cols-2">
          <div className="reveal flex justify-center">
            <img src="/logo.jpg" alt="Yamira Cars" className="w-64 sm:w-80 md:w-[420px] rounded-[2rem] shadow-[0_40px_120px_-30px_rgba(201,162,75,.45)]" />
          </div>
          <div>
            <p className="reveal text-xs uppercase tracking-[0.2em] text-gold-400">L’agence</p>
            <h2 className="reveal mt-3 text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">Plus qu’une location,<br /><span className="gold-text">une signature.</span></h2>
            <p className="reveal mt-6 text-white/70 text-lg leading-relaxed max-w-md">Yamira Cars, c’est une équipe disponible jour et nuit, des véhicules entretenus avec soin et un accueil personnalisé dès votre arrivée au Maroc.</p>
            <div className="reveal mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
              {[['24/24', 'Service'], ['Aéroport', 'Livraison CMN'], ['100%', 'Confiance']].map(([a, b]) => (
                <div key={b}><p className="text-2xl sm:text-3xl font-semibold gold-text">{a}</p><p className="mt-1 text-sm text-white/60">{b}</p></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 sm:px-6 py-20 sm:py-28 text-center">
        <h2 className="reveal text-3xl sm:text-5xl font-semibold tracking-tight text-neutral-900 max-w-2xl mx-auto">Votre prochaine voiture est à un clic.</h2>
        <div className="reveal mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a href="#flotte" className="text-sm font-medium text-white bg-neutral-900 rounded-full px-6 py-3 hover:bg-neutral-800 transition-colors">Voir les voitures</a>
          <a href={waLink('Salam Yamira Cars, j’ai une question :')} target="_blank" rel="noreferrer" className="text-sm font-medium text-neutral-900 rounded-full px-6 py-3 ring-1 ring-neutral-300 hover:ring-neutral-900 transition">Écrire sur WhatsApp</a>
        </div>
      </section>

      <Footer />
    </div>
  )
}
