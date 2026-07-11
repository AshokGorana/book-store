import { Heart } from 'lucide-react';
import { useRouter } from '../lib/router';
import { useWishlist } from '../lib/wishlist-context';
import BookCard from '../components/BookCard';

export default function WishlistPage() {
  const { navigate } = useRouter();
  const { items, loading } = useWishlist();

  if (loading) {
    return (
      <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-stone-200 rounded w-1/4"></div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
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

  if (items.length === 0) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-6">
            <Heart size={40} className="text-stone-400" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">Your wishlist is empty</h1>
          <p className="text-stone-500 mt-2">Save books you'd like to read later.</p>
          <button onClick={() => navigate('/books')} className="btn-primary mt-6">
            Browse Books
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-serif text-3xl font-bold text-stone-900 mb-2">My Wishlist</h1>
        <p className="text-stone-500 mb-8">{items.length} {items.length === 1 ? 'book' : 'books'} saved</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => item.book && <BookCard key={item.id} book={item.book} />)}
        </div>
      </div>
    </div>
  );
}
