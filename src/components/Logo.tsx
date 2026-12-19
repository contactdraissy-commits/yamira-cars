export default function Logo({ size = 36 }: { size?: number }) {
  return (
    <a href="/" className="flex items-center gap-2.5" aria-label="Yamira Cars — accueil">
      <img src="/logo.jpg" alt="Yamira Cars" width={size} height={size} className="rounded-full ring-1 ring-black/10 object-cover" style={{ width: size, height: size }} />
      <span className="hidden sm:block text-[15px] font-semibold tracking-tight text-neutral-900">
        Yamira <span className="gold-text">Cars</span>
      </span>
    </a>
  )
}
