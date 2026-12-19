import type { VercelRequest, VercelResponse } from '@vercel/node'
import { ensureSchema, hasDb, isDate, sql } from './_lib/db.js'
import { clearLimit, clientIp, rateLimited, safeEqual, sameOriginJson, serverError } from './_lib/security.js'

const isId = (v: unknown) => Number.isInteger(Number(v)) && Number(v) > 0
const okImage = (v: unknown) => typeof v === 'string' && (v === '' || /^https:\/\/[^\s"'<>]+$/.test(v) || /^\/[\w\-./]+$/.test(v))

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const pw = process.env.ADMIN_PASSWORD
  if (!pw) return res.status(503).json({ error: 'ADMIN_PASSWORD n’est pas défini sur Vercel' })
  if (!hasDb) return res.status(503).json({ error: 'Base de données non configurée' })
  res.setHeader('Cache-Control', 'no-store')
  if (req.method === 'POST' && !sameOriginJson(req, res)) return

  try {
    await ensureSchema()
    // anti force brute : 5 essais ratés par 15 minutes et par IP
    const key = `admin:${clientIp(req)}`
    if (await rateLimited(key, 5, 900, false))
      return res.status(429).json({ error: 'Trop d’essais. Réessayez dans 15 minutes.' })
    const given = String(req.headers['x-admin-password'] || '')
    if (!given || !safeEqual(given, pw)) {
      await rateLimited(key, 5, 900, true)
      return res.status(401).json({ error: 'Mot de passe incorrect' })
    }
    await clearLimit(key)
    if (req.method === 'GET') {
      const bookings = await sql`SELECT b.id, b.ref, b.car_id, to_char(b.start_date,'YYYY-MM-DD') AS start_date, to_char(b.end_date,'YYYY-MM-DD') AS end_date,
          b.pickup_time, b.return_time, b.pickup_location, b.customer_name, b.customer_phone, b.days, b.total, b.status, b.note, b.created_at, c.name AS car_name
        FROM bookings b JOIN cars c ON c.id = b.car_id ORDER BY b.created_at DESC LIMIT 500`
      const cars = await sql`SELECT * FROM cars ORDER BY sort, name`
      return res.json({ bookings, cars })
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée' })
    const b = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>
    if (['confirm', 'cancel', 'pending', 'delete'].includes(b.action) && !isId(b.id)) return res.status(400).json({ error: 'Identifiant invalide' })

    switch (b.action) {
      case 'confirm': {
        const [bk] = (await sql`SELECT car_id, to_char(start_date,'YYYY-MM-DD') AS start_date, to_char(end_date,'YYYY-MM-DD') AS end_date FROM bookings WHERE id = ${b.id}`) as { car_id: string; start_date: string; end_date: string }[]
        if (!bk) return res.status(404).json({ error: 'Réservation introuvable' })
        const clash = await sql`SELECT ref FROM bookings WHERE car_id = ${bk.car_id} AND status = 'confirmed' AND id <> ${b.id}
          AND start_date <= ${bk.end_date} AND end_date >= ${bk.start_date} LIMIT 1`
        if (clash.length) return res.status(409).json({ error: `Conflit avec la réservation ${(clash[0] as { ref: string }).ref}` })
        await sql`UPDATE bookings SET status = 'confirmed' WHERE id = ${b.id}`
        return res.json({ ok: true })
      }
      case 'cancel':
        await sql`UPDATE bookings SET status = 'cancelled' WHERE id = ${b.id}`
        return res.json({ ok: true })
      case 'pending':
        await sql`UPDATE bookings SET status = 'pending' WHERE id = ${b.id}`
        return res.json({ ok: true })
      case 'delete':
        await sql`DELETE FROM bookings WHERE id = ${b.id}`
        return res.json({ ok: true })
      case 'block': {
        if (typeof b.car_id !== 'string') return res.status(400).json({ error: 'Voiture invalide' })
        // Bloquer des dates à la main (réservation faite par téléphone, entretien...)
        if (!isDate(b.start_date) || !isDate(b.end_date) || b.end_date < b.start_date) return res.status(400).json({ error: 'Dates invalides' })
        const clash = await sql`SELECT ref FROM bookings WHERE car_id = ${b.car_id} AND status = 'confirmed'
          AND start_date <= ${b.end_date} AND end_date >= ${b.start_date} LIMIT 1`
        if (clash.length) return res.status(409).json({ error: `Déjà réservé (${(clash[0] as { ref: string }).ref})` })
        const ref = 'YC-M' + Date.now().toString(36).slice(-4).toUpperCase()
        await sql`INSERT INTO bookings (ref,car_id,start_date,end_date,customer_name,customer_phone,days,total,status,note,pickup_location)
          VALUES (${ref},${b.car_id},${b.start_date},${b.end_date},${String(b.label || 'Bloqué par l’agence')},${String(b.phone || '-')},
          ${Math.max(1, Math.round((Date.parse(b.end_date) - Date.parse(b.start_date)) / 86_400_000) + 1)},${Number(b.total) || 0},'confirmed',${b.note || null},'Agence')`
        return res.json({ ok: true })
      }
      case 'saveCar': {
        const c = b.car || {}
        const id = String(c.id || c.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
        if (!id || !c.name || !(Number(c.price_per_day) > 0)) return res.status(400).json({ error: 'Nom et prix obligatoires' })
        if (!okImage(c.image)) return res.status(400).json({ error: 'Lien de photo invalide (doit commencer par https://)' })
        for (const k of ['name', 'brand', 'category', 'gearbox', 'fuel']) if (String(c[k] || '').length > 80) return res.status(400).json({ error: `Champ trop long : ${k}` })
        if (String(c.description || '').length > 400) return res.status(400).json({ error: 'Description trop longue' })
        await sql`INSERT INTO cars (id,name,brand,category,gearbox,fuel,seats,price_per_day,image,description,active,sort)
          VALUES (${id},${c.name},${c.brand || ''},${c.category || ''},${c.gearbox || ''},${c.fuel || ''},${Number(c.seats) || 5},${Number(c.price_per_day)},${c.image || ''},${c.description || ''},${c.active !== false},${Number(c.sort) || 99})
          ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, brand=EXCLUDED.brand, category=EXCLUDED.category, gearbox=EXCLUDED.gearbox,
          fuel=EXCLUDED.fuel, seats=EXCLUDED.seats, price_per_day=EXCLUDED.price_per_day, image=EXCLUDED.image,
          description=EXCLUDED.description, active=EXCLUDED.active, sort=EXCLUDED.sort`
        return res.json({ ok: true })
      }
      case 'deleteCar':
        await sql`DELETE FROM cars WHERE id = ${b.id}`
        return res.json({ ok: true })
      default:
        return res.status(400).json({ error: 'Action inconnue' })
    }
  } catch (e) {
    return serverError(res, e)
  }
}
