import type { VercelRequest, VercelResponse } from '@vercel/node'
import { ensureSchema, hasDb, isDate, isTime, rentalDays, sql } from './_lib/db.js'
import { clientIp, rateLimited, sameOriginJson, serverError } from './_lib/security.js'

const LOCATIONS = ['Agence Casablanca', 'Aéroport Mohammed V', 'Rabat', 'Marrakech', 'Livraison à domicile']

function makeRef() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = 'YC-'
  for (let i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)]
  return s
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée' })
  if (!hasDb) return res.status(503).json({ error: 'Base de données non configurée' })
  if (!sameOriginJson(req, res)) return
  const b = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>
  // champ piège invisible : rempli uniquement par les robots
  if (b.website) return res.status(201).json({ booking: { ref: '', days: 0, total: 0 } })
  const { car_id, start_date, end_date, pickup_time, return_time, pickup_location, customer_name, customer_phone, note } = b
  if (typeof car_id !== 'string' || car_id.length > 80 || !isDate(start_date) || !isDate(end_date) || !isTime(pickup_time) || !isTime(return_time))
    return res.status(400).json({ error: 'Dates ou heures invalides' })
  const name = String(customer_name || '').trim().slice(0, 80)
  const phone = String(customer_phone || '').replace(/[^\d+ ]/g, '').trim().slice(0, 20)
  if (name.length < 2 || phone.replace(/\D/g, '').length < 9) return res.status(400).json({ error: 'Nom ou téléphone invalide' })
  const today = new Date().toISOString().slice(0, 10)
  if (start_date < today) return res.status(400).json({ error: 'La date de départ est déjà passée' })
  const days = rentalDays(start_date, pickup_time, end_date, return_time)
  if (days < 1 || days > 90) return res.status(400).json({ error: 'Durée de location invalide' })

  const location = LOCATIONS.includes(String(pickup_location)) ? String(pickup_location) : LOCATIONS[0]

  try {
    await ensureSchema()
    // anti-spam : 6 demandes par heure et par adresse IP, 3 demandes en attente max par téléphone
    if (await rateLimited(`book:${clientIp(req)}`, 6, 3600))
      return res.status(429).json({ error: 'Trop de demandes. Contactez-nous directement sur WhatsApp.' })
    const digits = phone.replace(/\D/g, '')
    const [{ n: pendingForPhone }] = (await sql`SELECT COUNT(*)::int AS n FROM bookings
      WHERE status = 'pending' AND regexp_replace(customer_phone, '\D', '', 'g') = ${digits}`) as { n: number }[]
    if (pendingForPhone >= 3)
      return res.status(429).json({ error: 'Vous avez déjà des demandes en attente. L’agence vous recontacte sur WhatsApp.' })
    const cars = (await sql`SELECT * FROM cars WHERE id = ${car_id} AND active = TRUE`) as { name: string; price_per_day: number }[]
    if (!cars.length) return res.status(404).json({ error: 'Voiture introuvable' })
    const clash = await sql`SELECT 1 FROM bookings WHERE car_id = ${car_id} AND status = 'confirmed'
      AND start_date <= ${end_date} AND end_date >= ${start_date} LIMIT 1`
    if (clash.length) return res.status(409).json({ error: 'Cette voiture est déjà réservée sur ces dates. Choisissez d’autres dates.' })
    const total = days * cars[0].price_per_day
    let row: Record<string, unknown> | undefined
    for (let i = 0; i < 4 && !row; i++) {
      const ref = makeRef()
      const r = await sql`INSERT INTO bookings (ref,car_id,start_date,end_date,pickup_time,return_time,pickup_location,customer_name,customer_phone,days,total,note)
        VALUES (${ref},${car_id},${start_date},${end_date},${pickup_time},${return_time},${location},${name},${phone},${days},${total},${note ? String(note).slice(0, 300) : null})
        ON CONFLICT (ref) DO NOTHING RETURNING id, ref, days, total, status`
      row = r[0]
    }
    return res.status(201).json({ booking: { ...row, car_name: cars[0].name } })
  } catch (e) {
    return serverError(res, e)
  }
}
