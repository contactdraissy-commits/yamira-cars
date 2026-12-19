import type { VercelRequest, VercelResponse } from '@vercel/node'
import { ensureSchema, hasDb, sql } from './_lib/db.js'
import { serverError } from './_lib/security.js'

// Renvoie les plages réservées (confirmées) d'une voiture, à partir d'aujourd'hui
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!hasDb) return res.json({ blocked: [] })
  const car = String(req.query.car || '').slice(0, 80)
  if (!car) return res.status(400).json({ error: 'Paramètre car manquant' })
  try {
    await ensureSchema()
    const blocked = await sql`SELECT to_char(start_date,'YYYY-MM-DD') AS start_date, to_char(end_date,'YYYY-MM-DD') AS end_date
      FROM bookings WHERE car_id = ${car} AND status = 'confirmed' AND end_date >= CURRENT_DATE ORDER BY start_date`
    res.setHeader('Cache-Control', 'no-store')
    return res.json({ blocked })
  } catch (e) {
    return serverError(res, e)
  }
}
