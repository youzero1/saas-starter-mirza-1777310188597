'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Users, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';
import type { PersonFormData } from '@/types';
import PersonForm from '@/components/PersonForm';

const INITIAL_FORM: PersonFormData = {
  name: '',
  title: '',
  bio: '',
  email: '',
  phone: '',
  website: '',
  photo_url: '',
};

export default function NewPersonPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  async function handleSubmit(data: PersonFormData) {
    setServerError(null);
    setSubmitting(true);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setServerError('Database connection not configured. Please set up your Supabase environment variables.');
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

    const { error } = await supabase.from('people_listings').insert([payload]);

    if (error) {
      setServerError('Failed to create listing. Please try again.');
    } else {
      setSubmitted(true);
    }
    setSubmitting(false);
  }

  if (submitted) {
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
            <h1 className="text-2xl font-bold text-gray-900 mb-3">Person Added!</h1>
            <p className="text-gray-600 mb-8">
              The listing has been created successfully and is now visible in the directory.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/directory" className="btn-primary">View Directory</Link>
              <button
                onClick={() => { setSubmitted(false); }}
                className="btn-secondary"
              >
                Add Another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
          <h1 className="text-3xl font-extrabold text-gray-900 mb-1">Add a Person</h1>
          <p className="text-gray-500">Fill in the details below and the listing will appear immediately.</p>
        </div>
        {serverError && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span className="text-sm">{serverError}</span>
          </div>
        )}
        <PersonForm
          initialData={INITIAL_FORM}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel="Add Person"
        />
      </main>
    </div>
  );
}
