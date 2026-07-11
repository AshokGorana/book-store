import { useEffect, useState } from 'react';
import { BookOpen, ArrowRight } from 'lucide-react';
import { supabase, type Category } from '../lib/supabase';
import { useRouter } from '../lib/router';

export default function CategoriesPage() {
  const { navigate } = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: cats } = await supabase.from('categories').select('*');
      if (cats) {
        setCategories(cats);
        const countMap: Record<string, number> = {};
        for (const cat of cats) {
          const { count } = await supabase
            .from('books')
            .select('*', { count: 'exact', head: true })
            .eq('category_id', cat.id);
          countMap[cat.id] = count || 0;
        }
        setCounts(countMap);
      }
      setLoading(false);
    })();
  }, []);

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-serif text-3xl lg:text-4xl font-bold text-stone-900 mb-2">All Categories</h1>
        <p className="text-stone-500 mb-8">Explore books by genre</p>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="w-12 h-12 bg-stone-200 rounded-lg"></div>
                <div className="h-5 bg-stone-200 rounded w-1/2 mt-4"></div>
                <div className="h-3 bg-stone-200 rounded w-3/4 mt-2"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, i) => (
              <button
                key={cat.id}
                onClick={() => navigate(`/category/${cat.slug}`)}
                className="group card p-6 text-left animate-fade-in"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-brand-100 to-brand-50 flex items-center justify-center group-hover:from-brand-200 group-hover:to-brand-100 transition-all">
                    <BookOpen size={26} className="text-brand-600" />
                  </div>
                  <ArrowRight size={20} className="text-stone-300 group-hover:text-brand-600 group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="font-serif text-xl font-bold text-stone-900 mt-4 group-hover:text-brand-700 transition-colors">{cat.name}</h3>
                <p className="text-sm text-stone-500 mt-1 line-clamp-2">{cat.description}</p>
                <p className="text-xs text-stone-400 mt-3">{counts[cat.id] || 0} books available</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
