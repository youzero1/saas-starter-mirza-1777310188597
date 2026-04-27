import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

function isValidUrl(str: string): boolean {
  try {
    new URL(str);
    return true;
  } catch {
    return false;
  }
}

export async function GET() {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  const { data, error } = await supabase
    .from('job_listings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch listings' }, { status: 500 });
  }

  return NextResponse.json({ listings: data }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { title, company, location, description, employment_type, application_url } = body as {
    title: string;
    company: string;
    location?: string;
    description: string;
    employment_type: string;
    application_url?: string;
  };

  const validTypes = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Remote'];
  const fieldErrors: Record<string, string> = {};

  if (!title || typeof title !== 'string' || !title.trim())
    fieldErrors.title = 'Job title is required.';
  else if (title.trim().length > 120)
    fieldErrors.title = 'Title must be 120 characters or fewer.';

  if (!company || typeof company !== 'string' || !company.trim())
    fieldErrors.company = 'Company name is required.';
  else if (company.trim().length > 100)
    fieldErrors.company = 'Company name must be 100 characters or fewer.';

  if (location && typeof location === 'string' && location.trim().length > 100)
    fieldErrors.location = 'Location must be 100 characters or fewer.';

  if (!description || typeof description !== 'string' || !description.trim())
    fieldErrors.description = 'Description is required.';
  else if (description.trim().length < 50)
    fieldErrors.description = 'Description must be at least 50 characters.';
  else if (description.trim().length > 5000)
    fieldErrors.description = 'Description must be 5,000 characters or fewer.';

  if (!employment_type || !validTypes.includes(employment_type as string))
    fieldErrors.employment_type = 'A valid employment type is required.';

  if (application_url && typeof application_url === 'string' && application_url.trim()) {
    if (!isValidUrl(application_url.trim()))
      fieldErrors.application_url = 'Application URL must be a valid URL.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json({ errors: fieldErrors }, { status: 422 });
  }

  const payload = {
    title: (title as string).trim(),
    company: (company as string).trim(),
    location: location && (location as string).trim() ? (location as string).trim() : null,
    description: (description as string).trim(),
    employment_type,
    application_url:
      application_url && (application_url as string).trim()
        ? (application_url as string).trim()
        : null,
  };

  const { data, error } = await supabase.from('job_listings').insert([payload]).select();

  if (error) {
    return NextResponse.json({ error: 'Failed to create listing' }, { status: 500 });
  }

  return NextResponse.json({ listing: data[0] }, { status: 201 });
}
