import { INSTAGRAM_URL, MAPS_URL, PHONE_DISPLAY, waLink } from '../lib/config'

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-neutral-200 px-4 sm:px-6 md:px-10 py-14">
      <div className="max-w-6xl mx-auto grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="" className="w-12 h-12 rounded-full" />
            <p className="text-xl font-semibold tracking-tight">Yamira <span className="gold-text">Cars</span></p>
          </div>
          <p className="mt-4 max-w-sm text-neutral-500 leading-relaxed">Location de voitures premium et économiques. Livraison à l’aéroport Mohammed V et à domicile, service 24h/24.</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">Contact</p>
          <ul className="mt-4 space-y-2 text-neutral-900">
            <li><a className="hover:text-gold-600" href={`tel:+212606009836`}>{PHONE_DISPLAY}</a></li>
            <li><a className="hover:text-gold-600" href={waLink('Salam Yamira Cars')} target="_blank" rel="noreferrer">WhatsApp</a></li>
            <li><a className="hover:text-gold-600" href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Instagram @yamiracar_</a></li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">Agence</p>
          <ul className="mt-4 space-y-2 text-neutral-900">
            <li>Casablanca • Rabat • Marrakech</li>
            <li>Ouvert 24h/24, 7j/7</li>
            <li><a className="underline underline-offset-4 decoration-neutral-300 hover:decoration-neutral-900" href={MAPS_URL} target="_blank" rel="noreferrer">Voir sur Google Maps</a></li>
          </ul>
        </div>
      </div>
      <p className="max-w-6xl mx-auto mt-12 text-xs text-neutral-400">© {new Date().getFullYear()} Yamira Cars. Tous droits réservés.</p>
    </footer>
  )
}
