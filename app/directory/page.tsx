'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Users, Search, X, PlusCircle, Mail, Phone, Edit2, Trash2, Globe } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase';
import type { PersonListing } from '@/types';
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog';

export default function DirectoryPage() {
  const [people, setPeople] = useState<PersonListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<PersonListing | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchPeople = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setError('Database connection not configured. Please set up your Supabase environment variables.');
      setLoading(false);
      return;
    }
    const { data, error: fetchError } = await supabase
      .from('people_listings')
      .select('*')
      .order('created_at', { ascending: false });
    if (fetchError) {
      setError('Failed to load listings. Please try again.');
    } else {
      setPeople((data as PersonListing[]) || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchPeople();
  }, [fetchPeople]);

  const filtered = people.filter((p) => {
    const q = search.toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.title && p.title.toLowerCase().includes(q)) ||
      (p.bio && p.bio.toLowerCase().includes(q))
    );
  });

  async function handleDelete(person: PersonListing) {
    setDeleting(true);
    const supabase = getSupabaseClient();
    if (!supabase) {
      setDeleting(false);
      return;
    }
    const { error: delError } = await supabase
      .from('people_listings')
      .delete()
      .eq('id', person.id);
    if (!delError) {
      setPeople((prev) => prev.filter((p) => p.id !== person.id));
    }
    setDeleting(false);
    setDeleteTarget(null);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <Users className="w-7 h-7 text-brand-600" />
              <span className="text-xl font-bold text-gray-900">PeopleDirectory</span>
            </Link>
            <Link href="/directory/new" className="btn-primary text-sm py-2 px-4">
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Add Person
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-1">People Directory</h1>
          <p className="text-gray-500">
            {loading ? 'Loading listings…' : `${filtered.length} person${filtered.length !== 1 ? 's' : ''} found`}
          </p>
        </div>

        {/* Search */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, title, or bio…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10 py-2.5"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Name', 'Title', 'Contact', 'Actions'].map((h) => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 4 }).map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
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
              {people.length === 0 ? 'No listings yet' : 'No results found'}
            </h3>
            <p className="text-gray-500 mb-6">
              {people.length === 0 ? 'Be the first to add a person!' : 'Try adjusting your search.'}
            </p>
            {people.length === 0 && (
              <Link href="/directory/new" className="btn-primary">
                <PlusCircle className="w-4 h-4 mr-2" />
                Add a Person
              </Link>
            )}
            {people.length > 0 && search && (
              <button onClick={() => setSearch('')} className="btn-secondary">Clear Search</button>
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Person</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Bio</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((person) => (
                    <tr key={person.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {person.photo_url ? (
                            <img
                              src={person.photo_url}
                              alt={person.name}
                              className="w-10 h-10 rounded-full object-cover shrink-0 border border-gray-200"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
                              <span className="text-brand-600 font-bold text-sm">
                                {person.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                          <span className="font-semibold text-gray-900 whitespace-nowrap">{person.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm whitespace-nowrap">
                        {person.title || <span className="text-gray-400">—</span>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          {person.email && (
                            <a href={`mailto:${person.email}`} className="flex items-center gap-1.5 text-sm text-brand-600 hover:underline">
                              <Mail className="w-3.5 h-3.5" />
                              {person.email}
                            </a>
                          )}
                          {person.phone && (
                            <a href={`tel:${person.phone}`} className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-brand-600">
                              <Phone className="w-3.5 h-3.5" />
                              {person.phone}
                            </a>
                          )}
                          {person.website && (
                            <a href={person.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-brand-600">
                              <Globe className="w-3.5 h-3.5" />
                              Website
                            </a>
                          )}
                          {!person.email && !person.phone && !person.website && (
                            <span className="text-gray-400 text-sm">—</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm max-w-xs">
                        {person.bio ? (
                          <p className="line-clamp-2">{person.bio}</p>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/directory/${person.id}/edit`}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-brand-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-brand-50"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            Edit
                          </Link>
                          <button
                            onClick={() => setDeleteTarget(person)}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-red-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {deleteTarget && (
        <DeleteConfirmDialog
          name={deleteTarget.name}
          onConfirm={() => handleDelete(deleteTarget)}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
