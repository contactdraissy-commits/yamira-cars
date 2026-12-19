import { neon } from '@neondatabase/serverless'
import { FALLBACK_CARS } from '../../src/lib/fallbackCars.js'

const env = process.env
const url = env.DATABASE_URL || env.POSTGRES_URL ||
  Object.entries(env).find(([k, v]) => /(DATABASE_URL|POSTGRES_URL)$/.test(k) && v)?.[1] || ''
export const hasDb = Boolean(url)
export const sql = neon(url || 'postgresql://user:pass@localhost/db')

let ready: Promise<void> | null = null
export function ensureSchema() {
  if (!ready) {
    ready = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS cars (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, brand TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT '',
        gearbox TEXT NOT NULL DEFAULT '', fuel TEXT NOT NULL DEFAULT '', seats INT NOT NULL DEFAULT 5,
        price_per_day INT NOT NULL, image TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '',
        active BOOLEAN NOT NULL DEFAULT TRUE, sort INT NOT NULL DEFAULT 0)`
      await sql`CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY, ref TEXT UNIQUE NOT NULL, car_id TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
        start_date DATE NOT NULL, end_date DATE NOT NULL, pickup_time TEXT NOT NULL DEFAULT '10:00',
        return_time TEXT NOT NULL DEFAULT '10:00', pickup_location TEXT NOT NULL DEFAULT '',
        customer_name TEXT NOT NULL, customer_phone TEXT NOT NULL, days INT NOT NULL, total INT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending', note TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`
      await sql`CREATE INDEX IF NOT EXISTS bookings_car_dates ON bookings (car_id, start_date, end_date)`
      const [{ n }] = (await sql`SELECT COUNT(*)::int AS n FROM cars`) as { n: number }[]
      if (n === 0) {
        for (const c of FALLBACK_CARS) {
          await sql`INSERT INTO cars (id,name,brand,category,gearbox,fuel,seats,price_per_day,image,description,active,sort)
            VALUES (${c.id},${c.name},${c.brand},${c.category},${c.gearbox},${c.fuel},${c.seats},${c.price_per_day},${c.image},${c.description},${c.active},${c.sort})`
        }
      }
    })().catch((e) => { ready = null; throw e })
  }
  return ready
}

export const isDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
export const isTime = (s: unknown): s is string => typeof s === 'string' && /^\d{2}:\d{2}$/.test(s)

export function rentalDays(start: string, st: string, end: string, et: string) {
  const a = new Date(`${start}T${st}:00Z`).getTime()
  const b = new Date(`${end}T${et}:00Z`).getTime()
  if (!(b > a)) return 0
  return Math.max(1, Math.ceil((b - a) / 86_400_000 - 0.04))
}
