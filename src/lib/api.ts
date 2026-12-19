import type { Booking, Car } from './types'
import { FALLBACK_CARS } from './fallbackCars'

async function j<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => null)
  if (!data) throw new Error('Serveur indisponible')
  if (!res.ok) throw new Error((data as { error?: string }).error || 'Erreur serveur')
  return data as T
}

export async function getCars(): Promise<Car[]> {
  try {
    const r = await fetch('/api/cars')
    const d = await j<{ cars: Car[] }>(r)
    return Array.isArray(d.cars) && d.cars.length ? d.cars : FALLBACK_CARS
  } catch {
    return FALLBACK_CARS
  }
}

export type BlockedRange = { start_date: string; end_date: string }
export async function getAvailability(carId: string): Promise<BlockedRange[]> {
  try {
    const r = await fetch(`/api/availability?car=${encodeURIComponent(carId)}`)
    const b = (await j<{ blocked: BlockedRange[] }>(r)).blocked
    return Array.isArray(b) ? b : []
  } catch {
    return []
  }
}

export async function createBooking(body: Record<string, unknown>) {
  const r = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return j<{ booking: Booking }>(r)
}

// ----- admin -----
const adminHeaders = (pw: string) => ({ 'Content-Type': 'application/json', 'x-admin-password': pw })

export async function adminList(pw: string) {
  const r = await fetch('/api/admin', { headers: adminHeaders(pw) })
  return j<{ bookings: Booking[]; cars: Car[] }>(r)
}

export async function adminAction(pw: string, body: Record<string, unknown>) {
  const r = await fetch('/api/admin', { method: 'POST', headers: adminHeaders(pw), body: JSON.stringify(body) })
  return j<{ ok: true }>(r)
}
