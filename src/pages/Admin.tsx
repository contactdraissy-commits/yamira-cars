import { useCallback, useEffect, useMemo, useState } from 'react'
import { adminAction, adminList } from '../lib/api'
import { addDays, fmtDate, parseISO, toISO } from '../lib/dates'
import type { Booking, Car } from '../lib/types'

const KEY = 'yc_admin_pw'
const STATUS: Record<Booking['status'], [string, string]> = {
  pending: ['En attente', 'bg-amber-100 text-amber-800'],
  confirmed: ['Confirmée', 'bg-emerald-100 text-emerald-800'],
  cancelled: ['Annulée', 'bg-neutral-200 text-neutral-600'],
}
const input = 'rounded-xl border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-900'
const emptyCar: Partial<Car> = { name: '', brand: '', category: 'Citadine', gearbox: 'Manuelle', fuel: 'Diesel', seats: 5, price_per_day: 300, image: '', description: '', active: true, sort: 99 }

export default function Admin() {
  const [pw, setPw] = useState(() => sessionStorage.getItem(KEY) || '')
  const [typed, setTyped] = useState('')
  const [data, setData] = useState<{ bookings: Booking[]; cars: Car[] } | null>(null)
  const [err, setErr] = useState('')
  const [tab, setTab] = useState<'res' | 'cal' | 'cars'>('res')
  const [filter, setFilter] = useState<'all' | Booking['status']>('pending')
  const [editing, setEditing] = useState<Partial<Car> | null>(null)
  const [blk, setBlk] = useState({ car_id: '', start_date: '', end_date: '', label: '' })

  const load = useCallback(async (p = pw) => {
    if (!p) return
    try { setData(await adminList(p)); setErr(''); sessionStorage.setItem(KEY, p); setPw(p) }
    catch (e) { setErr((e as Error).message); if (/incorrect|Trop/.test((e as Error).message)) { sessionStorage.removeItem(KEY); setPw('') } }
  }, [pw])
  useEffect(() => { load() }, [load])

  const act = async (body: Record<string, unknown>) => {
    try { await adminAction(pw, body); await load() } catch (e) { alert((e as Error).message) }
  }

  const list = useMemo(() => (data?.bookings || []).filter((b) => filter === 'all' || b.status === filter), [data, filter])
  const counts = useMemo(() => {
    const c = { pending: 0, confirmed: 0, cancelled: 0 } as Record<string, number>
    data?.bookings.forEach((b) => c[b.status]++)
    return c
  }, [data])

  if (!pw || !data) return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <form onSubmit={(e) => { e.preventDefault(); load(typed) }} className="w-full max-w-sm text-center">
        <img src="/logo.jpg" alt="" className="w-16 h-16 rounded-full mx-auto" />
        <h1 className="mt-4 text-2xl font-semibold">Espace agence</h1>
        <input type="password" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Mot de passe" className={input + ' w-full mt-6 py-3'} autoFocus />
        {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
        <button className="mt-4 w-full rounded-full bg-neutral-900 text-white py-3 font-medium">Entrer</button>
      </form>
    </div>
  )

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-tight">Espace agence</h1>
          <div className="flex gap-2">
            <button onClick={() => load()} className="rounded-full bg-white ring-1 ring-neutral-200 px-4 py-2 text-sm">Actualiser</button>
            <button onClick={() => { sessionStorage.removeItem(KEY); setPw(''); setData(null) }} className="rounded-full bg-white ring-1 ring-neutral-200 px-4 py-2 text-sm">Déconnexion</button>
          </div>
        </div>
        <div className="mt-6 flex gap-2">
          {([['res', `Réservations${counts.pending ? ` (${counts.pending})` : ''}`], ['cal', 'Calendrier'], ['cars', 'Voitures']] as const).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-2 text-sm ${tab === k ? 'bg-neutral-900 text-white' : 'bg-white ring-1 ring-neutral-200'}`}>{l}</button>
          ))}
        </div>

        {tab === 'res' && (
          <div className="mt-6">
            <div className="flex flex-wrap gap-2 text-sm">
              {(['pending', 'confirmed', 'cancelled', 'all'] as const).map((s) => (
                <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-3 py-1.5 ${filter === s ? 'bg-neutral-200 font-medium' : 'text-neutral-500'}`}>
                  {s === 'all' ? 'Toutes' : STATUS[s][0]} {s !== 'all' && `(${counts[s]})`}
                </button>
              ))}
            </div>
            <div className="mt-4 space-y-3">
              {list.length === 0 && <p className="text-neutral-500 py-10 text-center">Aucune réservation ici.</p>}
              {list.map((b) => (
                <div key={b.id} className="rounded-2xl bg-white ring-1 ring-neutral-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{b.car_name}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs ${STATUS[b.status][1]}`}>{STATUS[b.status][0]}</span>
                      <span className="text-xs text-neutral-400">{b.ref}</span>
                    </div>
                    <p className="mt-1 text-sm text-neutral-700">{fmtDate(b.start_date)} {b.pickup_time} → {fmtDate(b.end_date)} {b.return_time} · {b.days} j · <b>{b.total} DH</b></p>
                    <p className="text-sm text-neutral-500">{b.customer_name} · {b.customer_phone} · {b.pickup_location}{b.note ? ` · ${b.note}` : ''}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {b.customer_phone !== '-' && (
                      <a target="_blank" rel="noreferrer" className="rounded-full bg-[#25D366] text-white px-3 py-1.5 text-sm"
                        href={`https://wa.me/${b.customer_phone.replace(/\D/g, '').replace(/^0/, '212')}?text=${encodeURIComponent(`Bonjour ${b.customer_name}, votre réservation ${b.ref} (${b.car_name}) est confirmée ✅ Yamira Cars`)}`}>WhatsApp client</a>
                    )}
                    {b.status !== 'confirmed' && <button onClick={() => act({ action: 'confirm', id: b.id })} className="rounded-full bg-neutral-900 text-white px-3 py-1.5 text-sm">Confirmer</button>}
                    {b.status !== 'cancelled' && <button onClick={() => act({ action: 'cancel', id: b.id })} className="rounded-full ring-1 ring-neutral-300 px-3 py-1.5 text-sm">Annuler</button>}
                    {b.status === 'cancelled' && <button onClick={() => confirm('Supprimer définitivement ?') && act({ action: 'delete', id: b.id })} className="rounded-full ring-1 ring-red-300 text-red-600 px-3 py-1.5 text-sm">Supprimer</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'cal' && (
          <div className="mt-6 space-y-6">
            <form onSubmit={(e) => { e.preventDefault(); act({ action: 'block', ...blk }).then(() => setBlk({ ...blk, start_date: '', end_date: '', label: '' })) }}
              className="rounded-2xl bg-white ring-1 ring-neutral-200 p-4 flex flex-wrap items-end gap-3">
              <p className="w-full font-medium">Bloquer des dates à la main (client par téléphone, entretien…)</p>
              <select required value={blk.car_id} onChange={(e) => setBlk({ ...blk, car_id: e.target.value })} className={input}><option value="">Voiture…</option>{data.cars.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <input required type="date" value={blk.start_date} onChange={(e) => setBlk({ ...blk, start_date: e.target.value })} className={input} />
              <input required type="date" value={blk.end_date} onChange={(e) => setBlk({ ...blk, end_date: e.target.value })} className={input} />
              <input value={blk.label} onChange={(e) => setBlk({ ...blk, label: e.target.value })} placeholder="Nom / motif" className={input} />
              <button className="rounded-full bg-neutral-900 text-white px-4 py-2 text-sm">Bloquer</button>
            </form>
            <Timeline cars={data.cars} bookings={data.bookings.filter((b) => b.status === 'confirmed')} />
          </div>
        )}

        {tab === 'cars' && (
          <div className="mt-6">
            <button onClick={() => setEditing({ ...emptyCar })} className="rounded-full bg-neutral-900 text-white px-4 py-2 text-sm">+ Ajouter une voiture</button>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.cars.map((c) => (
                <div key={c.id} className="rounded-2xl bg-white ring-1 ring-neutral-200 overflow-hidden">
                  <img src={c.image} alt="" className={`w-full aspect-[4/3] object-cover ${c.active ? '' : 'grayscale opacity-50'}`} />
                  <div className="p-4 flex items-center justify-between">
                    <div><p className="font-semibold">{c.name}</p><p className="text-sm text-neutral-500">{c.price_per_day} DH/j {c.active ? '' : '· masquée'}</p></div>
                    <button onClick={() => setEditing({ ...c })} className="rounded-full ring-1 ring-neutral-300 px-3 py-1.5 text-sm">Modifier</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[80] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-6" onClick={() => setEditing(null)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={async (e) => { e.preventDefault(); await act({ action: 'saveCar', car: editing }); setEditing(null) }}
            className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-6 max-h-[90vh] overflow-auto grid grid-cols-2 gap-3">
            <p className="col-span-2 text-xl font-semibold">{editing.id ? 'Modifier' : 'Nouvelle voiture'}</p>
            {([['name', 'Nom (ex: Renault Clio 5)', 2], ['brand', 'Marque', 1], ['category', 'Catégorie', 1], ['gearbox', 'Boîte', 1], ['fuel', 'Carburant', 1], ['seats', 'Places', 1], ['price_per_day', 'Prix / jour (DH)', 1], ['image', 'Lien de la photo (https://… ou /cars/…)', 2], ['description', 'Description', 2], ['sort', 'Ordre d’affichage', 1]] as const).map(([k, l, span]) => (
              <label key={k} className={`text-xs text-neutral-500 ${span === 2 ? 'col-span-2' : ''}`}>{l}
                <input required={k === 'name' || k === 'price_per_day'} value={String(editing[k] ?? '')} type={['seats', 'price_per_day', 'sort'].includes(k) ? 'number' : 'text'}
                  onChange={(e) => setEditing({ ...editing, [k]: e.target.value })} className={input + ' w-full mt-1 text-[15px]'} />
              </label>
            ))}
            <label className="col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={editing.active !== false} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Visible sur le site</label>
            <div className="col-span-2 flex justify-between gap-2 pt-2">
              {editing.id ? <button type="button" onClick={async () => { if (confirm('Supprimer cette voiture et ses réservations ?')) { await act({ action: 'deleteCar', id: editing.id }); setEditing(null) } }} className="text-sm text-red-600">Supprimer</button> : <span />}
              <div className="flex gap-2"><button type="button" onClick={() => setEditing(null)} className="rounded-full ring-1 ring-neutral-300 px-4 py-2 text-sm">Fermer</button><button className="rounded-full bg-neutral-900 text-white px-4 py-2 text-sm">Enregistrer</button></div>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

function Timeline({ cars, bookings }: { cars: Car[]; bookings: Booking[] }) {
  const [from, setFrom] = useState(() => toISO(new Date()))
  const days = Array.from({ length: 21 }, (_, i) => toISO(addDays(parseISO(from), i)))
  return (
    <div className="rounded-2xl bg-white ring-1 ring-neutral-200 p-4 overflow-x-auto">
      <div className="flex items-center gap-2 mb-3">
        <button onClick={() => setFrom(toISO(addDays(parseISO(from), -7)))} className="rounded-full ring-1 ring-neutral-200 w-8 h-8">‹</button>
        <button onClick={() => setFrom(toISO(addDays(parseISO(from), 7)))} className="rounded-full ring-1 ring-neutral-200 w-8 h-8">›</button>
        <span className="text-sm text-neutral-500">21 jours à partir du {fmtDate(from)}</span>
      </div>
      <table className="text-xs border-separate border-spacing-0.5">
        <thead><tr><th className="text-left pr-3 font-medium sticky left-0 bg-white">Voiture</th>{days.map((d) => <th key={d} className="w-8 font-normal text-neutral-500">{parseISO(d).getDate()}</th>)}</tr></thead>
        <tbody>
          {cars.map((c) => (
            <tr key={c.id}>
              <td className="pr-3 whitespace-nowrap font-medium sticky left-0 bg-white">{c.name}</td>
              {days.map((d) => {
                const b = bookings.find((x) => x.car_id === c.id && x.start_date <= d && x.end_date >= d)
                return <td key={d} title={b ? `${b.ref} · ${b.customer_name}` : ''} className={`h-8 rounded ${b ? 'bg-neutral-900' : 'bg-neutral-100'}`} />
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
