-- Create the job_listings table
CREATE TABLE IF NOT EXISTS job_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(title) <= 120),
  company TEXT NOT NULL CHECK (char_length(company) <= 100),
  location TEXT CHECK (char_length(location) <= 100),
  description TEXT CHECK (char_length(description) <= 5000),
  employment_type TEXT NOT NULL CHECK (
    employment_type IN ('Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Remote')
  ),
  application_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE job_listings ENABLE ROW LEVEL SECURITY;

-- Allow anyone (anon) to read all listings
CREATE POLICY "job_listings_anon_select"
  ON job_listings
  FOR SELECT
  TO anon
  USING (true);

-- Allow anyone (anon) to insert new listings
CREATE POLICY "job_listings_anon_insert"
  ON job_listings
  FOR INSERT
  TO anon
  WITH CHECK (true);
