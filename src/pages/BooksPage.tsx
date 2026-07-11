import { useEffect, useState, useCallback } from 'react';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { supabase, type Book, type Category } from '../lib/supabase';
import { useRouter } from '../lib/router';
import BookCard from '../components/BookCard';

type SortOption = 'featured' | 'price-low' | 'price-high' | 'rating' | 'newest';

export default function BooksPage() {
  const { path } = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [priceRange, setPriceRange] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Parse query params from path
  useEffect(() => {
    const queryStr = path.split('?')[1] || '';
    const params = new URLSearchParams(queryStr);
    const filter = params.get('filter');
    if (filter === 'new') {
      setSortBy('newest');
    } else if (filter === 'bestseller') {
      setSortBy('featured');
    }
  }, [path]);

  // Parse search query from path
  useEffect(() => {
    const parts = path.split('/');
    if (parts[1] === 'search' && parts[2]) {
      setSearchQuery(decodeURIComponent(parts[2]));
    } else {
      setSearchQuery('');
    }
  }, [path]);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('books').select('*');

    if (selectedCategory) {
      const { data: cat } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', selectedCategory)
        .maybeSingle();
      if (cat) query = query.eq('category_id', cat.id);
    }

    if (searchQuery) {
      query = query.or(`title.ilike.%${searchQuery}%,author.ilike.%${searchQuery}%`);
    }

    if (priceRange) {
      const [min, max] = priceRange.split('-').map(Number);
      if (max) {
        query = query.gte('price', min).lte('price', max);
      } else {
        query = query.gte('price', min);
      }
    }

    switch (sortBy) {
      case 'price-low':
        query = query.order('price', { ascending: true });
        break;
      case 'price-high':
        query = query.order('price', { ascending: false });
        break;
      case 'rating':
        query = query.order('rating', { ascending: false });
        break;
      case 'newest':
        query = query.order('created_at', { ascending: false });
        break;
      default:
        query = query.order('is_featured', { ascending: false }).order('rating', { ascending: false });
    }

    const { data, error } = await query.limit(60);
    if (!error && data) {
      setBooks(data);
    }
    setLoading(false);
  }, [selectedCategory, sortBy, priceRange, searchQuery]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  useEffect(() => {
    supabase.from('categories').select('*').then(({ data }) => {
      if (data) setCategories(data);
    });
  }, []);

  const clearFilters = () => {
    setSelectedCategory('');
    setPriceRange('');
    setSortBy('featured');
  };

  const hasActiveFilters = selectedCategory || priceRange;

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl lg:text-4xl font-bold text-stone-900">
            {searchQuery ? `Search: "${searchQuery}"` : 'All Books'}
          </h1>
          <p className="text-stone-500 mt-2">
            {loading ? 'Loading...' : `${books.length} ${books.length === 1 ? 'book' : 'books'} found`}
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-lg border border-stone-200 bg-white text-sm font-medium hover:bg-stone-50"
          >
            <SlidersHorizontal size={18} /> Filters
          </button>

          <div className="flex items-center gap-3 ml-auto">
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-sm text-stone-500 hover:text-stone-700 flex items-center gap-1"
              >
                <X size={16} /> Clear
              </button>
            )}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="appearance-none pl-4 pr-10 py-2.5 rounded-lg border border-stone-200 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-400 cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
              <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar filters - desktop */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-24 space-y-6">
              <FilterSection title="Categories">
                <div className="space-y-1">
                  <button
                    onClick={() => setSelectedCategory('')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      !selectedCategory ? 'bg-brand-50 text-brand-700 font-medium' : 'text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.slug)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        selectedCategory === cat.slug ? 'bg-brand-50 text-brand-700 font-medium' : 'text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </FilterSection>

              <FilterSection title="Price Range">
                <div className="space-y-1">
                  {[
                    { label: 'All Prices', value: '' },
                    { label: 'Under $10', value: '0-10' },
                    { label: '$10 - $15', value: '10-15' },
                    { label: '$15 - $20', value: '15-20' },
                    { label: 'Over $20', value: '20-' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setPriceRange(opt.value)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        priceRange === opt.value ? 'bg-brand-50 text-brand-700 font-medium' : 'text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </FilterSection>
            </div>
          </aside>

          {/* Mobile filter drawer */}
          {showFilters && (
            <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowFilters(false)}>
              <div className="absolute left-0 top-0 bottom-0 w-80 max-w-[85%] bg-white p-6 overflow-y-auto animate-slide-down" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-serif text-xl font-bold">Filters</h3>
                  <button onClick={() => setShowFilters(false)} className="p-2 hover:bg-stone-100 rounded-lg">
                    <X size={20} />
                  </button>
                </div>
                <FilterSection title="Categories">
                  <div className="space-y-1">
                    <button
                      onClick={() => setSelectedCategory('')}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm ${!selectedCategory ? 'bg-brand-50 text-brand-700 font-medium' : 'text-stone-600'}`}
                    >
                      All Categories
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.slug)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm ${selectedCategory === cat.slug ? 'bg-brand-50 text-brand-700 font-medium' : 'text-stone-600'}`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </FilterSection>
                <FilterSection title="Price Range">
                  <div className="space-y-1">
                    {[
                      { label: 'All Prices', value: '' },
                      { label: 'Under $10', value: '0-10' },
                      { label: '$10 - $15', value: '10-15' },
                      { label: '$15 - $20', value: '15-20' },
                      { label: 'Over $20', value: '20-' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setPriceRange(opt.value)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm ${priceRange === opt.value ? 'bg-brand-50 text-brand-700 font-medium' : 'text-stone-600'}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </FilterSection>
              </div>
            </div>
          )}

          {/* Books grid */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6">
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
            ) : books.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-stone-400 text-lg">No books found matching your criteria.</p>
                <button onClick={clearFilters} className="mt-4 text-brand-600 hover:text-brand-700 font-medium">
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6">
                {books.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-semibold text-stone-900 text-sm uppercase tracking-wider mb-3">{title}</h3>
      {children}
    </div>
  );
}
