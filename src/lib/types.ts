export type Car = {
  id: string
  name: string
  brand: string
  category: string
  gearbox: string
  fuel: string
  seats: number
  price_per_day: number
  image: string
  description: string
  active: boolean
  sort: number
}

export type Booking = {
  id: number
  ref: string
  car_id: string
  car_name?: string
  start_date: string
  end_date: string
  pickup_time: string
  return_time: string
  pickup_location: string
  customer_name: string
  customer_phone: string
  days: number
  total: number
  status: 'pending' | 'confirmed' | 'cancelled'
  note: string | null
  created_at: string
}
