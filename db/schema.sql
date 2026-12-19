-- Yamira Cars — schéma de la base (PostgreSQL / Neon)
-- Le site crée ces tables automatiquement au premier appel ; ce fichier sert de référence.

CREATE TABLE IF NOT EXISTS cars (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  brand         TEXT NOT NULL DEFAULT '',
  category      TEXT NOT NULL DEFAULT '',
  gearbox       TEXT NOT NULL DEFAULT '',
  fuel          TEXT NOT NULL DEFAULT '',
  seats         INT  NOT NULL DEFAULT 5,
  price_per_day INT  NOT NULL,
  image         TEXT NOT NULL DEFAULT '',
  description   TEXT NOT NULL DEFAULT '',
  active        BOOLEAN NOT NULL DEFAULT TRUE,
  sort          INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS bookings (
  id              SERIAL PRIMARY KEY,
  ref             TEXT UNIQUE NOT NULL,
  car_id          TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
  start_date      DATE NOT NULL,
  end_date        DATE NOT NULL,
  pickup_time     TEXT NOT NULL DEFAULT '10:00',
  return_time     TEXT NOT NULL DEFAULT '10:00',
  pickup_location TEXT NOT NULL DEFAULT '',
  customer_name   TEXT NOT NULL,
  customer_phone  TEXT NOT NULL,
  days            INT NOT NULL,
  total           INT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'pending', -- pending | confirmed | cancelled
  note            TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bookings_car_dates ON bookings (car_id, start_date, end_date);
