'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Briefcase, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';
import type { JobFormData } from '@/types';

const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Remote'];

const INITIAL_FORM: JobFormData = {
  title: '',
  company: '',
  location: '',
  description: '',
  employment_type: '',
  application_url: '',
};

function validateForm(data: JobFormData): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!data.title.trim()) errors.title = 'Job title is required.';
  else if (data.title.trim().length > 120) errors.title = 'Title must be 120 characters or fewer.';

  if (!data.company.trim()) errors.company = 'Company name is required.';
  else if (data.company.trim().length > 100) errors.company = 'Company name must be 100 characters or fewer.';

  if (data.location && data.location.trim().length > 100)
    errors.location = 'Location must be 100 characters or fewer.';

  if (!data.description.trim()) errors.description = 'Job description is required.';
  else if (data.description.trim().length < 50) errors.description = 'Description must be at least 50 characters.';
  else if (data.description.trim().length > 5000) errors.description = 'Description must be 5,000 characters or fewer.';

  if (!data.employment_type) errors.employment_type = 'Please select an employment type.';

  if (data.application_url && data.application_url.trim()) {
    try {
      new URL(data.application_url.trim());
    } catch {
      errors.application_url = 'Please enter a valid URL (include https://).';
    }
  }

  return errors;
}

export default function PostJobPage() {
  const [form, setForm] = useState<JobFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => { const next = { ...prev }; delete next[name]; return next; });
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setServerError('Database connection not configured. Please set up your Supabase environment variables.');
      setSubmitting(false);
      return;
    }

    const payload = {
      title: form.title.trim(),
      company: form.company.trim(),
      location: form.location.trim() || null,
      description: form.description.trim(),
      employment_type: form.employment_type,
      application_url: form.application_url.trim() || null,
    };

    const { error } = await supabase.from('job_listings').insert([payload]);

    if (error) {
      setServerError('Failed to submit your listing. Please try again.');
    } else {
      setSubmitted(true);
    }

    setSubmitting(false);
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Briefcase className="w-7 h-7 text-brand-600" />
              <span className="text-xl font-bold text-gray-900">JobBoard</span>
            </Link>
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="max-w-md w-full text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-3">Listing Published!</h1>
            <p className="text-gray-600 mb-8">
              Your job listing has been submitted successfully. It is now live and visible to all visitors.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/jobs" className="btn-primary">
                View All Listings
              </Link>
              <button
                onClick={() => { setSubmitted(false); setForm(INITIAL_FORM); }}
                className="btn-secondary"
              >
                Post Another Job
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <Briefcase className="w-7 h-7 text-brand-600" />
              <span className="text-xl font-bold text-gray-900">JobBoard</span>
            </Link>
            <Link href="/jobs" className="text-gray-600 hover:text-brand-600 font-medium text-sm transition-colors">
              Browse Jobs
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link href="/jobs" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-brand-600 transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Listings
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-1">Post a Job</h1>
          <p className="text-gray-500">Fill in the details below and your listing goes live immediately — for free.</p>
        </div>

        {serverError && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span className="text-sm">{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-6">
          {/* Title */}
          <div>
            <label htmlFor="title" className="label">Job Title <span className="text-red-500">*</span></label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="e.g. Senior Frontend Engineer"
              value={form.title}
              onChange={handleChange}
              maxLength={120}
              className={`input-field ${errors.title ? 'border-red-400 focus:ring-red-400' : ''}`}
            />
            {errors.title && <p className="mt-1.5 text-sm text-red-500">{errors.title}</p>}
          </div>

          {/* Company */}
          <div>
            <label htmlFor="company" className="label">Company Name <span className="text-red-500">*</span></label>
            <input
              id="company"
              name="company"
              type="text"
              placeholder="e.g. Acme Corp"
              value={form.company}
              onChange={handleChange}
              maxLength={100}
              className={`input-field ${errors.company ? 'border-red-400 focus:ring-red-400' : ''}`}
            />
            {errors.company && <p className="mt-1.5 text-sm text-red-500">{errors.company}</p>}
          </div>

          {/* Location & Type row */}
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="location" className="label">Location</label>
              <input
                id="location"
                name="location"
                type="text"
                placeholder="e.g. New York, NY or Remote"
                value={form.location}
                onChange={handleChange}
                maxLength={100}
                className={`input-field ${errors.location ? 'border-red-400 focus:ring-red-400' : ''}`}
              />
              {errors.location && <p className="mt-1.5 text-sm text-red-500">{errors.location}</p>}
            </div>
            <div>
              <label htmlFor="employment_type" className="label">Employment Type <span className="text-red-500">*</span></label>
              <select
                id="employment_type"
                name="employment_type"
                value={form.employment_type}
                onChange={handleChange}
                className={`input-field appearance-none cursor-pointer ${errors.employment_type ? 'border-red-400 focus:ring-red-400' : ''}`}
              >
                <option value="">Select type…</option>
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              {errors.employment_type && <p className="mt-1.5 text-sm text-red-500">{errors.employment_type}</p>}
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="label">
              Job Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={6}
              placeholder="Describe the role, responsibilities, requirements, and any other relevant details…"
              value={form.description}
              onChange={handleChange}
              maxLength={5000}
              className={`input-field resize-none ${errors.description ? 'border-red-400 focus:ring-red-400' : ''}`}
            />
            <div className="flex items-center justify-between mt-1">
              {errors.description
                ? <p className="text-sm text-red-500">{errors.description}</p>
                : <span className="text-xs text-gray-400">Minimum 50 characters</span>
              }
              <span className="text-xs text-gray-400">{form.description.length}/5000</span>
            </div>
          </div>

          {/* Application URL */}
          <div>
            <label htmlFor="application_url" className="label">Application URL</label>
            <input
              id="application_url"
              name="application_url"
              type="url"
              placeholder="https://yourcompany.com/careers/apply"
              value={form.application_url}
              onChange={handleChange}
              className={`input-field ${errors.application_url ? 'border-red-400 focus:ring-red-400' : ''}`}
            />
            {errors.application_url
              ? <p className="mt-1.5 text-sm text-red-500">{errors.application_url}</p>
              : <p className="mt-1.5 text-xs text-gray-400">Optional — link where candidates can apply</p>
            }
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full text-base py-3.5">
            {submitting ? 'Publishing…' : 'Publish Listing'}
          </button>
        </form>
      </main>
    </div>
  );
}
