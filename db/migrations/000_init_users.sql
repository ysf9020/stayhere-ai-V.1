CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT,
  free_trips_used INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS guest_trips (
  id SERIAL PRIMARY KEY,
  guest_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_trips (
  id SERIAL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  trip_name TEXT,
  from_city TEXT,
  to_city TEXT,
  start_date DATE,
  end_date DATE,
  budget INTEGER,
  travellers JSONB,
  styles TEXT[],
  preferences JSONB,
  trip_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
