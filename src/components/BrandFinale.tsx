import { INSTAGRAM_URL, waLink } from '../lib/config'
import type { Car } from '../lib/types'

export default function BrandFinale({ cars }: { cars: Car[] }) {
  return (
    <section id="marque" className="relative overflow-hidden bg-[#070707] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,162,75,.18),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/60 to-transparent" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 md:px-10 pt-20 sm:pt-28">
        <div className="grid gap-12 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="reveal text-xs uppercase tracking-[0.25em] text-gold-400">Yamira Cars — depuis Casablanca</p>
            <h2 className="reveal mt-5 text-4xl sm:text-6xl md:text-7xl font-semibold tracking-tight leading-[1.02]">
              Conduire, <span className="gold-text">en toute confiance.</span>
            </h2>
            <p className="reveal mt-6 max-w-lg text-lg text-white/60 leading-relaxed">Une flotte suivie de près, une équipe joignable à toute heure, et une voiture qui vous attend à l’aéroport comme devant chez vous.</p>
          </div>
          <div className="reveal flex flex-col sm:flex-row md:flex-col gap-3">
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="rounded-full bg-white text-neutral-900 px-6 py-3 text-sm font-medium text-center hover:bg-neutral-200 transition-colors">Suivre @yamiracar_</a>
            <a href={waLink('Salam Yamira Cars 👋')} target="_blank" rel="noreferrer" className="rounded-full ring-1 ring-white/25 px-6 py-3 text-sm font-medium text-center hover:ring-white transition">Parler à l’agence</a>
          </div>
        </div>

        {/* valeurs */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 border-t border-white/10">
          {[
            ['Accueil aéroport', 'Remise des clés à Mohammed V, à votre arrivée.'],
            ['Disponible 24h/24', 'Une vraie personne répond, jour et nuit.'],
            ['Voitures récentes', 'Modèles récents, propres et contrôlés.'],
            ['Prix clair', 'Le total s’affiche avant de réserver.'],
          ].map(([t, d], i) => (
            <div key={t} className={`reveal py-8 pr-6 ${i % 2 ? 'pl-6 border-l border-white/10' : ''} md:pl-6 md:first:pl-0 ${i ? 'md:border-l md:border-white/10' : ''}`} style={{ transitionDelay: `${i * 90}ms` }}>
              <p className="text-gold-300 text-sm">0{i + 1}</p>
              <p className="mt-3 font-semibold">{t}</p>
              <p className="mt-1.5 text-sm text-white/50 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>

        {/* bande photos */}
        <div className="mt-6 grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
          {cars.slice(0, 6).map((c, i) => (
            <a key={c.id} href={`/voiture/${c.id}`} className="reveal group relative aspect-square overflow-hidden rounded-xl sm:rounded-2xl bg-white/5" style={{ transitionDelay: `${i * 60}ms` }}>
              <img src={c.image} alt={c.name} loading="lazy" className="w-full h-full object-cover opacity-80 grayscale-[35%] transition duration-700 group-hover:opacity-100 group-hover:grayscale-0 group-hover:scale-105" />
            </a>
          ))}
        </div>
      </div>

      {/* signature géante */}
      <div className="relative mt-16 sm:mt-24 select-none">
        <div className="flex items-center justify-center gap-4 sm:gap-8 px-4">
          <img src="/logo.jpg" alt="" className="w-14 h-14 sm:w-24 sm:h-24 rounded-full ring-1 ring-gold-500/40" />
          <span className="h-px flex-1 max-w-[18rem] bg-gradient-to-r from-gold-500/60 to-transparent" />
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.35em] text-white/40 whitespace-nowrap">Location de voitures</span>
        </div>
        <p aria-hidden className="mt-4 text-center font-extrabold tracking-[-0.06em] leading-[0.8] text-[22vw] gold-text opacity-90 translate-y-[12%]">YAMIRA</p>
      </div>
    </section>
  )
}
