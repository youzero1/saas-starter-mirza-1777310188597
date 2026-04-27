import Link from 'next/link';
import { Briefcase, PlusCircle, Search, Users, Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-indigo-50">
      {/* Navbar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Briefcase className="w-7 h-7 text-brand-600" />
              <span className="text-xl font-bold text-gray-900">JobBoard</span>
            </div>
            <nav className="hidden sm:flex items-center gap-6">
              <Link href="/jobs" className="text-gray-600 hover:text-brand-600 font-medium transition-colors">
                Browse Jobs
              </Link>
              <Link href="/post" className="btn-primary text-sm py-2 px-4">
                Post a Job
              </Link>
            </nav>
            <div className="sm:hidden flex items-center gap-3">
              <Link href="/jobs" className="text-gray-600 hover:text-brand-600 font-medium text-sm">
                Browse
              </Link>
              <Link href="/post" className="btn-primary text-sm py-2 px-3">
                Post
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-brand-100 text-brand-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            <Zap className="w-4 h-4" />
            Free to post. Free to browse.
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 mb-6 leading-tight">
            Find your next{' '}
            <span className="text-brand-600">great opportunity</span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            A simple, open job board. Browse hundreds of listings or post your own job in minutes — no account required.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/jobs" className="btn-primary text-lg py-4 px-8">
              <Search className="w-5 h-5 mr-2" />
              Browse Jobs
            </Link>
            <Link href="/post" className="btn-secondary text-lg py-4 px-8">
              <PlusCircle className="w-5 h-5 mr-2" />
              Post a Job
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="w-14 h-14 bg-brand-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Search className="w-7 h-7 text-brand-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Easy Discovery</h3>
            <p className="text-gray-600 text-sm">Search and filter by role, location, or employment type to find the right fit fast.</p>
          </div>
          <div className="text-center p-6">
            <div className="w-14 h-14 bg-brand-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <PlusCircle className="w-7 h-7 text-brand-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Instant Posting</h3>
            <p className="text-gray-600 text-sm">Fill out a simple form and your job listing goes live immediately — no approval wait.</p>
          </div>
          <div className="text-center p-6">
            <div className="w-14 h-14 bg-brand-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-7 h-7 text-brand-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Open & Free</h3>
            <p className="text-gray-600 text-sm">No account, no fees. Anyone can post a job or apply — keeping the barrier to entry zero.</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto bg-brand-600 rounded-2xl p-10 text-center text-white">
          <h2 className="text-3xl font-bold mb-3">Ready to hire?</h2>
          <p className="text-brand-200 mb-6 text-lg">Post your job listing for free and start receiving applications today.</p>
          <Link href="/post" className="inline-flex items-center gap-2 bg-white text-brand-700 font-bold py-3 px-8 rounded-lg hover:bg-brand-50 transition-colors">
            <PlusCircle className="w-5 h-5" />
            Post a Job — It's Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-600">
            <Briefcase className="w-5 h-5 text-brand-600" />
            <span className="font-semibold">JobBoard</span>
            <span className="text-sm text-gray-400">© {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <Link href="/jobs" className="hover:text-brand-600 transition-colors">Browse Jobs</Link>
            <Link href="/post" className="hover:text-brand-600 transition-colors">Post a Job</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
