'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Briefcase, MapPin, Clock, Search, Filter, X, PlusCircle, Building2, ExternalLink } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';
import type { JobListing } from '@/types';

const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Remote'];

function JobCard({ job }: { job: JobListing }) {
  const typeColors: Record<string, string> = {
    'Full-time': 'bg-green-100 text-green-700',
    'Part-time': 'bg-blue-100 text-blue-700',
    'Contract': 'bg-orange-100 text-orange-700',
    'Freelance': 'bg-purple-100 text-purple-700',
    'Internship': 'bg-pink-100 text-pink-700',
    'Remote': 'bg-teal-100 text-teal-700',
  };
  const colorClass = typeColors[job.employment_type] || 'bg-gray-100 text-gray-700';

  return (
    <div className="card p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-gray-900 truncate">{job.title}</h3>
          <div className="flex items-center gap-1.5 mt-1 text-gray-600">
            <Building2 className="w-4 h-4 shrink-0" />
            <span className="font-medium text-sm truncate">{job.company}</span>
          </div>
        </div>
        <span className={`shrink-0 text-xs font-semibold px-3 py-1 rounded-full ${colorClass}`}>
          {job.employment_type}
        </span>
      </div>

      {job.location && (
        <div className="flex items-center gap-1.5 text-gray-500 text-sm">
          <MapPin className="w-4 h-4 shrink-0" />
          <span>{job.location}</span>
        </div>
      )}

      {job.description && (
        <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed">{job.description}</p>
      )}

      <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100">
        <div className="flex items-center gap-1.5 text-gray-400 text-xs">
          <Clock className="w-3.5 h-3.5" />
          <span>{new Date(job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
        {job.application_url && (
          <a
            href={job.application_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 transition-colors"
          >
            Apply Now
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  useEffect(() => {
    async function fetchJobs() {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setError('Database connection not configured. Please set up your Supabase environment variables.');
        setLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('job_listings')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) {
        setError('Failed to load job listings. Please try again.');
      } else {
        setJobs(data as JobListing[] || []);
      }
      setLoading(false);
    }

    fetchJobs();
  }, []);

  const locations = Array.from(new Set(jobs.map((j) => j.location).filter(Boolean))) as string[];

  const filtered = jobs.filter((job) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      job.title.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      (job.description && job.description.toLowerCase().includes(q));
    const matchesLocation = !locationFilter || job.location === locationFilter;
    const matchesType = !typeFilter || job.employment_type === typeFilter;
    return matchesSearch && matchesLocation && matchesType;
  });

  const clearFilters = () => {
    setSearch('');
    setLocationFilter('');
    setTypeFilter('');
  };

  const hasFilters = search || locationFilter || typeFilter;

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
            <Link href="/post" className="btn-primary text-sm py-2 px-4">
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Post a Job
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-1">Browse Jobs</h1>
          <p className="text-gray-500">
            {loading ? 'Loading listings…' : `${filtered.length} listing${filtered.length !== 1 ? 's' : ''} found`}
          </p>
        </div>

        {/* Search & Filters */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 mb-8 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title, company, or keyword…"
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
              className="input-field pl-10 py-2.5"
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={locationFilter}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setLocationFilter(e.target.value)}
                className="input-field pl-9 py-2.5 pr-8 appearance-none cursor-pointer min-w-[150px]"
              >
                <option value="">All Locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            <select
              value={typeFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTypeFilter(e.target.value)}
              className="input-field py-2.5 pr-8 appearance-none cursor-pointer min-w-[150px]"
            >
              <option value="">All Types</option>
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition-colors whitespace-nowrap"
              >
                <X className="w-4 h-4" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-4" />
                <div className="h-16 bg-gray-200 rounded mb-4" />
                <div className="h-4 bg-gray-200 rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <X className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Something went wrong</h3>
            <p className="text-gray-500 max-w-md mx-auto">{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {jobs.length === 0 ? 'No listings yet' : 'No results found'}
            </h3>
            <p className="text-gray-500 mb-6">
              {jobs.length === 0
                ? 'Be the first to post a job!'
                : 'Try adjusting your search or filters.'}
            </p>
            {jobs.length === 0 && (
              <Link href="/post" className="btn-primary">
                <PlusCircle className="w-4 h-4 mr-2" />
                Post a Job
              </Link>
            )}
            {jobs.length > 0 && hasFilters && (
              <button onClick={clearFilters} className="btn-secondary">
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
