import { useState } from 'react'

const QA = [
  ['Comment ma réservation est-elle confirmée ?', 'Après votre demande sur le site, un message WhatsApp part vers l’agence avec votre référence. L’agence vous répond, confirme, et la voiture est aussitôt bloquée à votre nom sur ces dates.'],
  ['Puis-je récupérer la voiture à l’aéroport ?', 'Oui. Choisissez « Aéroport Mohammed V » comme lieu de prise en charge et indiquez votre numéro de vol dans la remarque.'],
  ['Comment est calculé le prix ?', 'Prix par jour × nombre de jours (tranches de 24 h entre l’heure de départ et l’heure de retour). Le total s’affiche avant l’envoi.'],
  ['Je veux changer mes dates, comment faire ?', 'Écrivez-nous sur WhatsApp avec votre référence : l’agence ajuste la réservation si la voiture est libre.'],
  ['Quels documents dois-je préparer ?', 'Votre permis de conduire et une pièce d’identité. L’agence vous précise le reste lors de la confirmation.'],
]

export default function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="px-4 sm:px-6 md:px-10 py-16 sm:py-24 max-w-4xl mx-auto scroll-mt-16">
      <p className="reveal text-xs uppercase tracking-[0.2em] text-neutral-400 text-center">Questions fréquentes</p>
      <h2 className="reveal mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-neutral-900 text-center">Tout est simple.</h2>
      <div className="mt-10 divide-y divide-neutral-200 border-y border-neutral-200">
        {QA.map(([q, a], i) => (
          <div key={q} className="reveal">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center justify-between gap-6 py-5 text-left">
              <span className="text-base sm:text-lg font-medium text-neutral-900">{q}</span>
              <span className={`relative w-5 h-5 shrink-0 transition-transform duration-500 ${open === i ? 'rotate-45' : ''}`}>
                <span className="absolute left-0 top-1/2 w-5 h-[1.5px] bg-neutral-900" /><span className="absolute top-0 left-1/2 h-5 w-[1.5px] bg-neutral-900" />
              </span>
            </button>
            <div className={`grid transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${open === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
              <p className="overflow-hidden text-neutral-600 leading-relaxed pb-0 pr-10">{a}<span className="block h-5" /></p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
