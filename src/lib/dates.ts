export const toISO = (d: Date) => {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}
export const parseISO = (s: string) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }

/** Nombre de jours facturés : tranches de 24h, minimum 1 */
export function rentalDays(start: string, startTime: string, end: string, endTime: string) {
  if (!start || !end) return 0
  const a = new Date(`${start}T${startTime || '10:00'}:00`).getTime()
  const b = new Date(`${end}T${endTime || '10:00'}:00`).getTime()
  if (b <= a) return 0
  return Math.max(1, Math.ceil((b - a) / 86_400_000 - 0.04)) // 1h de tolérance
}

/** La plage [start,end] (dates de calendrier inclusives) chevauche-t-elle une plage bloquée ? */
export const overlaps = (s1: string, e1: string, s2: string, e2: string) => s1.slice(0, 10) <= e2.slice(0, 10) && s2.slice(0, 10) <= e1.slice(0, 10)

export const fmtDate = (s: string) =>
  parseISO(s).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
