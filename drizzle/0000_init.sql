CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE user_role AS ENUM('guest','owner','admin');
CREATE TYPE unit_type AS ENUM('tent','cabin','dome','a_frame');
CREATE TYPE booking_status AS ENUM('pending','confirmed','cancelled');
CREATE TYPE service_period AS ENUM('night','stay','person');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'guest',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
    token TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE glampings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES users(id),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    lat DOUBLE PRECISION,
    lng DOUBLE PRECISION,
    cover_url TEXT,
    gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
    amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
    check_in_time TEXT NOT NULL DEFAULT '15:00',
    check_out_time TEXT NOT NULL DEFAULT '12:00',
    min_nights INT NOT NULL DEFAULT 1,
    pricing_rules JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_glampings_city ON glampings(city);

CREATE TABLE units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    glamping_id UUID NOT NULL REFERENCES glampings(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type unit_type NOT NULL,
    capacity INT NOT NULL,
    base_price_rub INT NOT NULL,
    cover_url TEXT
);

CREATE TABLE seasons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    glamping_id UUID NOT NULL REFERENCES glampings(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    date_from DATE NOT NULL,
    date_to DATE NOT NULL,
    price_modifier NUMERIC(5,2) NOT NULL,
    min_nights INT NOT NULL DEFAULT 1
);

CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    glamping_id UUID NOT NULL REFERENCES glampings(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price_rub INT NOT NULL,
    per service_period NOT NULL
);

CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    unit_id UUID NOT NULL REFERENCES units(id),
    guest_id UUID NOT NULL REFERENCES users(id),
    date_from DATE NOT NULL,
    date_to DATE NOT NULL,
    guests INT NOT NULL,
    total_rub INT NOT NULL,
    status booking_status NOT NULL DEFAULT 'pending',
    yookassa_payment_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT valid_date_range CHECK (date_to > date_from),
    CONSTRAINT guests_positive CHECK (guests > 0),
    CONSTRAINT total_positive CHECK (total_rub >= 0),
    EXCLUDE USING gist (
        unit_id WITH =,
        daterange(date_from, date_to, '[)') WITH &&
    )
);

CREATE INDEX idx_bookings_unit_id_date_from ON bookings(unit_id, date_from);

CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    guest_id UUID NOT NULL REFERENCES users(id),
    glamping_id UUID NOT NULL REFERENCES glampings(id),
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    body TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_reviews_glamping_id ON reviews(glamping_id);
