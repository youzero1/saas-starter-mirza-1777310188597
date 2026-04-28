-- Create the people_listings table
CREATE TABLE IF NOT EXISTS people_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) <= 100),
  title TEXT CHECK (char_length(title) <= 120),
  bio TEXT CHECK (char_length(bio) <= 2000),
  email TEXT,
  phone TEXT CHECK (char_length(phone) <= 30),
  website TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on row changes
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER people_listings_updated_at
  BEFORE UPDATE ON people_listings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE people_listings ENABLE ROW LEVEL SECURITY;

-- Allow anyone (anon) to read all listings
CREATE POLICY "people_listings_anon_select"
  ON people_listings
  FOR SELECT
  TO anon
  USING (true);

-- Allow anyone (anon) to insert new listings
CREATE POLICY "people_listings_anon_insert"
  ON people_listings
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow anyone (anon) to update any listing
CREATE POLICY "people_listings_anon_update"
  ON people_listings
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Allow anyone (anon) to delete any listing
CREATE POLICY "people_listings_anon_delete"
  ON people_listings
  FOR DELETE
  TO anon
  USING (true);
