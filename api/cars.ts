import type { VercelRequest, VercelResponse } from '@vercel/node'
import { ensureSchema, hasDb, sql } from './_lib/db.js'
import { serverError } from './_lib/security.js'

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  if (!hasDb) return res.status(503).json({ error: 'Base de données non configurée' })
  try {
    await ensureSchema()
    const cars = await sql`SELECT * FROM cars WHERE active = TRUE ORDER BY sort, name`
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=120')
    return res.json({ cars })
  } catch (e) {
    return serverError(res, e)
  }
}
