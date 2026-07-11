import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Truck, Shield, Headphones, Sparkles, TrendingUp, Star } from 'lucide-react';
import { supabase, type Book, type Category } from '../lib/supabase';
import { useRouter } from '../lib/router';
import BookCard from '../components/BookCard';

export default function HomePage() {
  const { navigate } = useRouter();
  const [featuredBooks, setFeaturedBooks] = useState<Book[]>([]);
  const [bestsellers, setBestsellers] = useState<Book[]>([]);
  const [newArrivals, setNewArrivals] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [feat, best, newArr, cats] = await Promise.all([
        supabase.from('books').select('*').eq('is_featured', true).limit(8),
        supabase.from('books').select('*').eq('is_bestseller', true).limit(4),
        supabase.from('books').select('*').eq('is_new', true).limit(4),
        supabase.from('categories').select('*'),
      ]);
      setFeaturedBooks(feat.data || []);
      setBestsellers(best.data || []);
      setNewArrivals(newArr.data || []);
      setCategories(cats.data || []);
      setLoading(false);
    })();
  }, []);

  const features = [
    { icon: Truck, title: 'Free Shipping', desc: 'On orders over $35' },
    { icon: Shield, title: 'Secure Payment', desc: '100% protected payments' },
    { icon: Headphones, title: '24/7 Support', desc: 'Dedicated support team' },
    { icon: BookOpen, title: 'Wide Selection', desc: 'Over 10,000 books' },
  ];

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-stone-50 to-amber-50">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-brand-200 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-amber-200 rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-slide-up">
              <span className="badge bg-brand-100 text-brand-700 mb-4">
                <Sparkles size={14} /> Welcome to PageTurner
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-stone-900 leading-tight">
                Discover Your Next
                <span className="block text-brand-600">Great Adventure</span>
              </h1>
              <p className="mt-6 text-lg text-stone-600 max-w-md leading-relaxed">
                Explore thousands of books across every genre. From bestsellers to hidden gems,
                find the perfect story waiting for you.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button onClick={() => navigate('/books')} className="btn-primary flex items-center gap-2">
                  Browse Books <ArrowRight size={18} />
                </button>
                <button onClick={() => navigate('/categories')} className="btn-secondary">
                  Explore Categories
                </button>
              </div>
              <div className="mt-10 flex items-center gap-6">
                <div>
                  <p className="text-3xl font-bold text-stone-900">10K+</p>
                  <p className="text-sm text-stone-500">Books Available</p>
                </div>
                <div className="w-px h-12 bg-stone-200"></div>
                <div>
                  <p className="text-3xl font-bold text-stone-900">50K+</p>
                  <p className="text-sm text-stone-500">Happy Readers</p>
                </div>
                <div className="w-px h-12 bg-stone-200"></div>
                <div>
                  <p className="text-3xl font-bold text-stone-900">4.8</p>
                  <p className="text-sm text-stone-500">Average Rating</p>
                </div>
              </div>
            </div>

            {/* Hero visual - stacked books */}
            <div className="hidden lg:flex justify-center items-center relative">
              <div className="relative w-80 h-96">
                {featuredBooks.slice(0, 4).map((book, i) => (
                  <div
                    key={book.id}
                    className="absolute rounded-lg shadow-2xl overflow-hidden border-4 border-white"
                    style={{
                      width: '200px',
                      height: '280px',
                      left: `${i * 50}px`,
                      top: `${i * 20}px`,
                      transform: `rotate(${(i - 1.5) * 6}deg)`,
                      zIndex: i,
                    }}
                  >
                    {book.cover_url && (
                      <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features bar */}
      <section className="bg-white border-y border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3 animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center shrink-0">
                  <f.icon size={24} className="text-brand-600" />
                </div>
                <div>
                  <p className="font-semibold text-stone-900 text-sm">{f.title}</p>
                  <p className="text-xs text-stone-500">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-serif text-3xl font-bold text-stone-900">Browse by Category</h2>
            <p className="text-stone-500 mt-2">Find books in your favorite genre</p>
          </div>
          <button onClick={() => navigate('/categories')} className="text-brand-600 hover:text-brand-700 font-medium text-sm flex items-center gap-1">
            View All <ArrowRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat, i) => (
            <button
              key={cat.id}
              onClick={() => navigate(`/category/${cat.slug}`)}
              className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-50 to-stone-100 p-6 text-left hover:from-brand-100 hover:to-brand-50 transition-all duration-300 hover:shadow-md animate-fade-in"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="w-10 h-10 rounded-lg bg-white/60 flex items-center justify-center mb-3 group-hover:bg-white transition-colors">
                <BookOpen size={20} className="text-brand-600" />
              </div>
              <h3 className="font-serif font-semibold text-stone-900">{cat.name}</h3>
              <p className="text-xs text-stone-500 mt-1 line-clamp-2">{cat.description}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Books */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="badge bg-amber-100 text-amber-700 mb-2">
              <Star size={14} /> Featured
            </span>
            <h2 className="font-serif text-3xl font-bold text-stone-900">Featured Books</h2>
            <p className="text-stone-500 mt-2">Handpicked recommendations just for you</p>
          </div>
          <button onClick={() => navigate('/books')} className="text-brand-600 hover:text-brand-700 font-medium text-sm flex items-center gap-1">
            View All <ArrowRight size={16} />
          </button>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="aspect-[3/4] bg-stone-200"></div>
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-stone-200 rounded w-3/4"></div>
                  <div className="h-3 bg-stone-200 rounded w-1/2"></div>
                  <div className="h-6 bg-stone-200 rounded w-1/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* Bestsellers banner */}
      <section className="bg-stone-900 py-16 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="badge bg-brand-600 text-white mb-2">
                <TrendingUp size={14} /> Trending
              </span>
              <h2 className="font-serif text-3xl font-bold text-white">Bestsellers</h2>
              <p className="text-stone-400 mt-2">The most-loved books by our readers</p>
            </div>
            <button onClick={() => navigate('/books?filter=bestseller')} className="text-brand-400 hover:text-brand-300 font-medium text-sm flex items-center gap-1">
              View All <ArrowRight size={16} />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {bestsellers.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="badge bg-accent-100 text-accent-700 mb-2">
              <Sparkles size={14} /> Just Arrived
            </span>
            <h2 className="font-serif text-3xl font-bold text-stone-900">New Arrivals</h2>
            <p className="text-stone-500 mt-2">Fresh titles hot off the press</p>
          </div>
          <button onClick={() => navigate('/books?filter=new')} className="text-brand-600 hover:text-brand-700 font-medium text-sm flex items-center gap-1">
            View All <ArrowRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {newArrivals.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 to-brand-800 p-12 lg:p-16 text-center">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>
          <div className="relative">
            <h2 className="font-serif text-3xl lg:text-4xl font-bold text-white mb-4">
              Start Your Reading Journey Today
            </h2>
            <p className="text-brand-100 max-w-xl mx-auto mb-8">
              Join thousands of readers who have found their next favorite book with PageTurner.
            </p>
            <button onClick={() => navigate('/books')} className="bg-white text-brand-700 px-8 py-3.5 rounded-lg font-semibold hover:bg-stone-100 transition-all duration-200 hover:scale-105 inline-flex items-center gap-2">
              Browse All Books <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
