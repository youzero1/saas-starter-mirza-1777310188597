'use client';

import { useState } from 'react';
import type { PersonFormData } from '@/types';

function validateForm(data: PersonFormData): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!data.name.trim()) errors.name = 'Name is required.';
  else if (data.name.trim().length > 100) errors.name = 'Name must be 100 characters or fewer.';

  if (data.title && data.title.trim().length > 120)
    errors.title = 'Title must be 120 characters or fewer.';

  if (data.bio && data.bio.trim().length > 2000)
    errors.bio = 'Bio must be 2,000 characters or fewer.';

  if (data.email && data.email.trim()) {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(data.email.trim())) errors.email = 'Please enter a valid email address.';
  }

  if (data.phone && data.phone.trim().length > 30)
    errors.phone = 'Phone must be 30 characters or fewer.';

  if (data.website && data.website.trim()) {
    try { new URL(data.website.trim()); } catch {
      errors.website = 'Please enter a valid URL (include https://).';
    }
  }

  if (data.photo_url && data.photo_url.trim()) {
    try { new URL(data.photo_url.trim()); } catch {
      errors.photo_url = 'Please enter a valid photo URL (include https://).';
    }
  }

  return errors;
}

interface PersonFormProps {
  initialData: PersonFormData;
  onSubmit: (data: PersonFormData) => Promise<void>;
  submitting: boolean;
  submitLabel: string;
}

export default function PersonForm({ initialData, onSubmit, submitting, submitLabel }: PersonFormProps) {
  const [form, setForm] = useState<PersonFormData>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => { const next = { ...prev }; delete next[name]; return next; });
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    await onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-6">
      {/* Name */}
      <div>
        <label htmlFor="name" className="label">Full Name <span className="text-red-500">*</span></label>
        <input
          id="name" name="name" type="text"
          placeholder="e.g. Jane Smith"
          value={form.name} onChange={handleChange}
          maxLength={100}
          className={`input-field ${errors.name ? 'border-red-400 focus:ring-red-400' : ''}`}
        />
        {errors.name && <p className="mt-1.5 text-sm text-red-500">{errors.name}</p>}
      </div>

      {/* Title */}
      <div>
        <label htmlFor="title" className="label">Title / Role</label>
        <input
          id="title" name="title" type="text"
          placeholder="e.g. Software Engineer"
          value={form.title} onChange={handleChange}
          maxLength={120}
          className={`input-field ${errors.title ? 'border-red-400 focus:ring-red-400' : ''}`}
        />
        {errors.title && <p className="mt-1.5 text-sm text-red-500">{errors.title}</p>}
      </div>

      {/* Bio */}
      <div>
        <label htmlFor="bio" className="label">Bio</label>
        <textarea
          id="bio" name="bio" rows={4}
          placeholder="A short bio or description…"
          value={form.bio} onChange={handleChange}
          maxLength={2000}
          className={`input-field resize-none ${errors.bio ? 'border-red-400 focus:ring-red-400' : ''}`}
        />
        <div className="flex items-center justify-between mt-1">
          {errors.bio
            ? <p className="text-sm text-red-500">{errors.bio}</p>
            : <span />}
          <span className="text-xs text-gray-400 ml-auto">{form.bio.length}/2000</span>
        </div>
      </div>

      {/* Email & Phone */}
      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email" name="email" type="email"
            placeholder="jane@example.com"
            value={form.email} onChange={handleChange}
            className={`input-field ${errors.email ? 'border-red-400 focus:ring-red-400' : ''}`}
          />
          {errors.email && <p className="mt-1.5 text-sm text-red-500">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="phone" className="label">Phone</label>
          <input
            id="phone" name="phone" type="tel"
            placeholder="+1 555 000 0000"
            value={form.phone} onChange={handleChange}
            maxLength={30}
            className={`input-field ${errors.phone ? 'border-red-400 focus:ring-red-400' : ''}`}
          />
          {errors.phone && <p className="mt-1.5 text-sm text-red-500">{errors.phone}</p>}
        </div>
      </div>

      {/* Website */}
      <div>
        <label htmlFor="website" className="label">Website</label>
        <input
          id="website" name="website" type="url"
          placeholder="https://yoursite.com"
          value={form.website} onChange={handleChange}
          className={`input-field ${errors.website ? 'border-red-400 focus:ring-red-400' : ''}`}
        />
        {errors.website
          ? <p className="mt-1.5 text-sm text-red-500">{errors.website}</p>
          : <p className="mt-1.5 text-xs text-gray-400">Optional personal or professional website</p>}
      </div>

      {/* Photo URL */}
      <div>
        <label htmlFor="photo_url" className="label">Photo URL</label>
        <input
          id="photo_url" name="photo_url" type="url"
          placeholder="https://example.com/photo.jpg"
          value={form.photo_url} onChange={handleChange}
          className={`input-field ${errors.photo_url ? 'border-red-400 focus:ring-red-400' : ''}`}
        />
        {errors.photo_url
          ? <p className="mt-1.5 text-sm text-red-500">{errors.photo_url}</p>
          : <p className="mt-1.5 text-xs text-gray-400">Optional link to a profile photo</p>}
      </div>

      <button type="submit" disabled={submitting} className="btn-primary w-full text-base py-3.5">
        {submitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
