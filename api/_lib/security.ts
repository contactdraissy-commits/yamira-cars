import { createHash, timingSafeEqual } from 'node:crypto'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { sql } from './db.js'

export function clientIp(req: VercelRequest) {
  const h = req.headers
  const v = (h['x-vercel-forwarded-for'] || h['x-real-ip'] || h['x-forwarded-for'] || '') as string
  return String(v).split(',')[0].trim() || 'unknown'
}

/** Comparaison en temps constant (évite de deviner le mot de passe caractère par caractère) */
export function safeEqual(a: string, b: string) {
  const ha = createHash('sha256').update(a).digest()
  const hb = createHash('sha256').update(b).digest()
  return timingSafeEqual(ha, hb)
}

/** Refuse les requêtes venant d'un autre site et les corps non-JSON (anti-CSRF / anti-spam par formulaire externe) */
export function sameOriginJson(req: VercelRequest, res: VercelResponse) {
  const ct = String(req.headers['content-type'] || '')
  if (!ct.startsWith('application/json')) { res.status(415).json({ error: 'Format non accepté' }); return false }
  const origin = req.headers.origin
  const host = req.headers['x-forwarded-host'] || req.headers.host
  if (origin) {
    try {
      if (new URL(origin).host !== host) { res.status(403).json({ error: 'Origine refusée' }); return false }
    } catch { res.status(403).json({ error: 'Origine refusée' }); return false }
  }
  return true
}

let rlReady: Promise<unknown> | null = null
function ensureRl() {
  rlReady ||= sql`CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, window_start TIMESTAMPTZ NOT NULL, count INT NOT NULL)`
    .catch((e) => { rlReady = null; throw e })
  return rlReady
}

/** Limiteur simple stocké en base. Retourne true si la limite est dépassée. */
export async function rateLimited(key: string, max: number, windowSec: number, consume = true) {
  await ensureRl()
  const rows = (await sql`SELECT count, window_start FROM rate_limits WHERE key = ${key}`) as { count: number; window_start: string }[]
  const now = Date.now()
  const fresh = !rows.length || now - new Date(rows[0].window_start).getTime() > windowSec * 1000
  const count = fresh ? 0 : rows[0].count
  if (count >= max) return true
  if (consume) {
    if (fresh) await sql`INSERT INTO rate_limits (key, window_start, count) VALUES (${key}, now(), 1)
      ON CONFLICT (key) DO UPDATE SET window_start = now(), count = 1`
    else await sql`UPDATE rate_limits SET count = count + 1 WHERE key = ${key}`
  }
  return false
}

export async function clearLimit(key: string) {
  await ensureRl()
  await sql`DELETE FROM rate_limits WHERE key = ${key}`
}

export function serverError(res: VercelResponse, e: unknown) {
  console.error(e)
  return res.status(500).json({ error: 'Erreur serveur, réessayez dans un instant.' })
}
