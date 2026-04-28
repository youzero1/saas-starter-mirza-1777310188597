import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

function isValidUrl(str: string): boolean {
  try { new URL(str); return true; } catch { return false; }
}

function isValidEmail(str: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const supabase = getSupabase();
  if (!supabase) return NextResponse.json({ error: 'Database not configured' }, { status: 503 });

  const { id } = params;
  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 }); }

  const { name, title, bio, email, phone, website, photo_url } = body as Record<string, string>;
  const fieldErrors: Record<string, string> = {};

  if (!name || !name.trim()) fieldErrors.name = 'Name is required.';
  else if (name.trim().length > 100) fieldErrors.name = 'Name must be 100 characters or fewer.';

  if (title && title.trim().length > 120) fieldErrors.title = 'Title must be 120 characters or fewer.';
  if (bio && bio.trim().length > 2000) fieldErrors.bio = 'Bio must be 2,000 characters or fewer.';
  if (email && email.trim() && !isValidEmail(email.trim())) fieldErrors.email = 'Invalid email address.';
  if (phone && phone.trim().length > 30) fieldErrors.phone = 'Phone must be 30 characters or fewer.';
  if (website && website.trim() && !isValidUrl(website.trim())) fieldErrors.website = 'Invalid website URL.';
  if (photo_url && photo_url.trim() && !isValidUrl(photo_url.trim())) fieldErrors.photo_url = 'Invalid photo URL.';

  if (Object.keys(fieldErrors).length > 0) return NextResponse.json({ errors: fieldErrors }, { status: 422 });

  const payload = {
    name: name.trim(),
    title: title?.trim() || null,
    bio: bio?.trim() || null,
    email: email?.trim() || null,
    phone: phone?.trim() || null,
    website: website?.trim() || null,
    photo_url: photo_url?.trim() || null,
  };

  const { data, error } = await supabase
    .from('people_listings')
    .update(payload)
    .eq('id', id)
    .select();

  if (error) return NextResponse.json({ error: 'Failed to update listing' }, { status: 500 });
  if (!data || data.length === 0) return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
  return NextResponse.json({ listing: data[0] }, { status: 200 });
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const supabase = getSupabase();
  if (!supabase) return NextResponse.json({ error: 'Database not configured' }, { status: 503 });

  const { id } = params;
  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

  const { error } = await supabase
    .from('people_listings')
    .delete()
    .eq('id', id);

  if (error) return NextResponse.json({ error: 'Failed to delete listing' }, { status: 500 });
  return NextResponse.json({ success: true }, { status: 200 });
}
