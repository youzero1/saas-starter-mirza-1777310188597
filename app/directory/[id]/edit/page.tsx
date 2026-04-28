'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { Users, CheckCircle, AlertCircle, ArrowLeft, X } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';
import type { PersonFormData, PersonListing } from '@/types';
import PersonForm from '@/components/PersonForm';

export default function EditPersonPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [person, setPerson] = useState<PersonListing | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPerson() {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setServerError('Database connection not configured.');
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from('people_listings')
        .select('*')
        .eq('id', id)
        .single();
      if (error || !data) {
        setNotFound(true);
      } else {
        setPerson(data as PersonListing);
      }
      setLoading(false);
    }
    fetchPerson();
  }, [id]);

  async function handleSubmit(data: PersonFormData) {
    setServerError(null);
    setSubmitting(true);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setServerError('Database connection not configured.');
      setSubmitting(false);
      return;
    }

    const payload = {
      name: data.name.trim(),
      title: data.title.trim() || null,
      bio: data.bio.trim() || null,
      email: data.email.trim() || null,
      phone: data.phone.trim() || null,
      website: data.website.trim() || null,
      photo_url: data.photo_url.trim() || null,
    };

    const { error } = await supabase
      .from('people_listings')
      .update(payload)
      .eq('id', id);

    if (error) {
      setServerError('Failed to update listing. Please try again.');
    } else {
      setSaved(true);
    }
    setSubmitting(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-gray-400 text-lg">Loading…</div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <X className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Person Not Found</h2>
        <p className="text-gray-500 mb-6">This listing does not exist or has been deleted.</p>
        <Link href="/directory" className="btn-primary">Back to Directory</Link>
      </div>
    );
  }

  if (saved) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <Users className="w-7 h-7 text-brand-600" />
              <span className="text-xl font-bold text-gray-900">PeopleDirectory</span>
            </Link>
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="max-w-md w-full text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-3">Changes Saved!</h1>
            <p className="text-gray-600 mb-8">The listing has been updated successfully.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/directory" className="btn-primary">View Directory</Link>
              <button onClick={() => setSaved(false)} className="btn-secondary">Keep Editing</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const initialData: PersonFormData = {
    name: person?.name || '',
    title: person?.title || '',
    bio: person?.bio || '',
    email: person?.email || '',
    phone: person?.phone || '',
    website: person?.website || '',
    photo_url: person?.photo_url || '',
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <Users className="w-7 h-7 text-brand-600" />
              <span className="text-xl font-bold text-gray-900">PeopleDirectory</span>
            </Link>
            <Link href="/directory" className="text-gray-600 hover:text-brand-600 font-medium text-sm transition-colors">
              Browse Directory
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link href="/directory" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-brand-600 transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Directory
        </Link>
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-1">Edit Person</h1>
          <p className="text-gray-500">Update the details for <span className="font-semibold text-gray-700">{person?.name}</span>.</p>
        </div>
        {serverError && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span className="text-sm">{serverError}</span>
          </div>
        )}
        <PersonForm
          initialData={initialData}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel="Save Changes"
        />
      </main>
    </div>
  );
}
