import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { supabase, type Book, type Category } from '../lib/supabase';
import { useRouter } from '../lib/router';
import BookCard from '../components/BookCard';

export default function CategoryPage({ slug }: { slug: string }) {
  const { navigate } = useRouter();
  const [category, setCategory] = useState<Category | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data: cat } = await supabase
        .from('categories')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();
      setCategory(cat);

      if (cat) {
        const { data: bookData } = await supabase
          .from('books')
          .select('*')
          .eq('category_id', cat.id)
          .order('rating', { ascending: false });
        setBooks(bookData || []);
      }
      setLoading(false);
    })();
  }, [slug]);

  if (loading) {
    return (
      <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-stone-200 rounded w-1/3"></div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card">
                <div className="aspect-[3/4] bg-stone-200"></div>
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-stone-200 rounded w-3/4"></div>
                  <div className="h-3 bg-stone-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl text-stone-600">Category not found</p>
          <button onClick={() => navigate('/categories')} className="mt-4 text-brand-600 hover:text-brand-700 font-medium">
            View all categories
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/categories')}
          className="flex items-center gap-2 text-sm text-stone-500 hover:text-stone-700 mb-6"
        >
          <ArrowLeft size={16} /> All Categories
        </button>

        {/* Category header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-100 to-brand-50 flex items-center justify-center">
            <BookOpen size={30} className="text-brand-600" />
          </div>
          <div>
            <h1 className="font-serif text-3xl lg:text-4xl font-bold text-stone-900">{category.name}</h1>
            <p className="text-stone-500 mt-1">{category.description}</p>
          </div>
        </div>

        <p className="text-stone-500 mb-6">{books.length} {books.length === 1 ? 'book' : 'books'} in this category</p>

        {books.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-stone-400 text-lg">No books in this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
