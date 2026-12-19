import { useEffect, useState } from 'react'
import Logo from './Logo'

const EASE = 'ease-[cubic-bezier(0.16,1,0.3,1)]'
const LINKS = [
  { label: 'Accueil', href: '/#top' },
  { label: 'Nos voitures', href: '/#flotte' },
  { label: 'Comment ça marche', href: '/#etapes' },
  { label: 'L’agence', href: '/#agence' },
  { label: 'Contact', href: '/#contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 sm:px-6 md:px-10 py-4 sm:py-5 transition-colors duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-md' : ''}`}>
        <Logo />
        <button aria-label="Open menu" onClick={() => setOpen(true)} className="group absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-[5px] p-3">
          <span className="block w-6 h-[1.5px] bg-neutral-900 rounded-full transition-all duration-300 group-hover:w-5" />
          <span className="block w-6 h-[1.5px] bg-neutral-900 rounded-full transition-all duration-300 group-hover:w-5" />
        </button>
        <a href="/#flotte" className="hidden sm:inline-block text-sm font-medium text-white bg-neutral-900 rounded-full px-5 py-2.5 hover:bg-neutral-800 transition-colors">
          Réserver une voiture
        </a>
        <div className="w-7 sm:hidden" />
      </header>

      <div onClick={() => setOpen(false)} className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] transition-all duration-500 ${EASE} ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} />

      <aside className={`fixed z-[70] bg-white inset-0 sm:inset-auto sm:top-0 sm:right-0 sm:h-full sm:w-full sm:max-w-sm flex flex-col px-6 sm:px-8 py-5 transition-all duration-500 ${EASE}
        ${open ? 'opacity-100 translate-y-0 sm:translate-x-0' : 'opacity-0 translate-y-full sm:translate-y-0 sm:translate-x-full pointer-events-none'}`}>
        <div className="flex justify-between items-center">
          <Logo />
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="relative w-10 h-10 rounded-full hover:bg-neutral-100 flex items-center justify-center">
            <span className={`absolute w-5 h-[1.5px] bg-neutral-900 rounded-full transition-all duration-500 ${EASE} ${open ? 'rotate-45' : 'rotate-0 -translate-y-[3px]'}`} />
            <span className={`absolute w-5 h-[1.5px] bg-neutral-900 rounded-full transition-all duration-500 ${EASE} ${open ? '-rotate-45' : 'rotate-0 translate-y-[3px]'}`} />
          </button>
        </div>
        <nav className="mt-14 flex flex-col">
          {LINKS.map((l, i) => (
            <a key={l.label} href={l.href} onClick={() => setOpen(false)}
              style={{ transitionDelay: open ? `${150 + i * 60}ms` : '0ms' }}
              className={`text-3xl font-medium text-neutral-900 py-3 hover:text-neutral-500 transition-all duration-500 ${EASE} ${open ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'}`}>
              {l.label}
            </a>
          ))}
        </nav>
        <div style={{ transitionDelay: open ? '400ms' : '0ms' }} className={`pt-12 transition-all duration-500 ${EASE} ${open ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <a href="/#flotte" onClick={() => setOpen(false)} className="inline-block text-sm font-medium text-white bg-neutral-900 rounded-full px-6 py-3 hover:bg-neutral-800">
            Réserver une voiture
          </a>
        </div>
        <p className="mt-auto text-xs text-neutral-400">Casablanca • Rabat • Marrakech — Service 24h/24</p>
      </aside>
    </>
  )
}
