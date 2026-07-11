import { useEffect, useState } from 'react';
import { Heart, ShoppingCart, Minus, Plus, ArrowLeft, Truck, RotateCcw, Shield, BookOpen, Calendar, User, Building2, Globe, Hash, Star } from 'lucide-react';
import { supabase, type Book, type Review, type Category } from '../lib/supabase';
import { useRouter } from '../lib/router';
import { useCart } from '../lib/cart-context';
import { useWishlist } from '../lib/wishlist-context';
import StarRating from '../components/StarRating';
import BookCard from '../components/BookCard';

export default function BookDetailPage({ bookId }: { bookId: string }) {
  const { navigate } = useRouter();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [book, setBook] = useState<Book | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'details' | 'reviews'>('description');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data: bookData } = await supabase
        .from('books')
        .select('*')
        .eq('id', bookId)
        .maybeSingle();
      if (!bookData) {
        setLoading(false);
        return;
      }
      setBook(bookData);

      if (bookData.category_id) {
        const { data: cat } = await supabase
          .from('categories')
          .select('*')
          .eq('id', bookData.category_id)
          .maybeSingle();
        setCategory(cat);
      }

      const [revRes, relRes] = await Promise.all([
        supabase.from('reviews').select('*').eq('book_id', bookId).order('created_at', { ascending: false }),
        supabase.from('books').select('*').eq('category_id', bookData.category_id).neq('id', bookId).limit(4),
      ]);
      setReviews(revRes.data || []);
      setRelated(relRes.data || []);
      setLoading(false);
    })();
  }, [bookId]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;
    setSubmitting(true);
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        book_id: bookId,
        user_name: reviewName.trim(),
        rating: reviewRating,
        comment: reviewComment.trim(),
      })
      .select('*')
      .single();
    if (!error && data) {
      setReviews((prev) => [data as Review, ...prev]);
      setShowReviewForm(false);
      setReviewName('');
      setReviewComment('');
      setReviewRating(5);
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-12 animate-pulse">
          <div className="aspect-[3/4] bg-stone-200 rounded-xl"></div>
          <div className="space-y-4">
            <div className="h-8 bg-stone-200 rounded w-3/4"></div>
            <div className="h-4 bg-stone-200 rounded w-1/2"></div>
            <div className="h-6 bg-stone-200 rounded w-1/4"></div>
            <div className="h-32 bg-stone-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl text-stone-600">Book not found</p>
          <button onClick={() => navigate('/books')} className="mt-4 text-brand-600 hover:text-brand-700 font-medium">
            Browse all books
          </button>
        </div>
      </div>
    );
  }

  const inWishlist = isInWishlist(book.id);
  const discount = book.original_price
    ? Math.round(((book.original_price - book.price) / book.original_price) * 100)
    : 0;

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <button
          onClick={() => navigate('/books')}
          className="flex items-center gap-2 text-sm text-stone-500 hover:text-stone-700 mb-6 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Books
        </button>

        {/* Book main section */}
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          {/* Cover */}
          <div className="relative">
            <div className="sticky top-24">
              <div className="relative rounded-2xl overflow-hidden shadow-xl bg-stone-100 aspect-[3/4] max-w-md mx-auto">
                {book.cover_url ? (
                  <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-400">
                    <BookOpen size={64} />
                  </div>
                )}
                {discount > 0 && (
                  <span className="absolute top-4 left-4 badge bg-red-500 text-white text-sm px-3 py-1">
                    -{discount}% OFF
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="animate-fade-in">
            {category && (
              <button
                onClick={() => navigate(`/category/${category.slug}`)}
                className="text-sm text-brand-600 hover:text-brand-700 font-medium mb-2"
              >
                {category.name}
              </button>
            )}
            <h1 className="font-serif text-3xl lg:text-4xl font-bold text-stone-900 leading-tight">
              {book.title}
            </h1>
            <p className="text-lg text-stone-500 mt-2">by {book.author}</p>

            <div className="flex items-center gap-4 mt-4">
              <StarRating rating={book.rating} size={20} showNumber reviewCount={book.review_count} />
              {book.is_bestseller && (
                <span className="badge bg-brand-100 text-brand-700">Bestseller</span>
              )}
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mt-6">
              <span className="text-4xl font-bold text-stone-900">${book.price.toFixed(2)}</span>
              {book.original_price && (
                <span className="text-xl text-stone-400 line-through">${book.original_price.toFixed(2)}</span>
              )}
              {discount > 0 && (
                <span className="text-lg font-semibold text-red-500">Save ${(book.original_price! - book.price).toFixed(2)}</span>
              )}
            </div>

            <p className="text-sm text-stone-500 mt-2">
              {book.stock > 0 ? (
                <span className="text-green-600 font-medium">In Stock ({book.stock} copies available)</span>
              ) : (
                <span className="text-red-500 font-medium">Out of Stock</span>
              )}
            </p>

            {/* Quantity + Add to cart */}
            <div className="flex items-center gap-4 mt-6">
              <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3 hover:bg-stone-100 transition-colors"
                >
                  <Minus size={18} />
                </button>
                <span className="px-4 py-3 font-medium min-w-[3rem] text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-3 hover:bg-stone-100 transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
              <button
                onClick={() => addToCart(book, quantity)}
                disabled={book.stock === 0}
                className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingCart size={20} /> Add to Cart
              </button>
              <button
                onClick={() => toggleWishlist(book)}
                className="p-3.5 rounded-lg border border-stone-200 hover:bg-stone-50 transition-all"
                aria-label="Add to wishlist"
              >
                <Heart size={20} className={inWishlist ? 'text-red-500 fill-red-500' : 'text-stone-600'} />
              </button>
            </div>

            <button
              onClick={() => {
                addToCart(book, quantity);
                navigate('/cart');
              }}
              disabled={book.stock === 0}
              className="w-full mt-3 py-3 rounded-lg border-2 border-brand-600 text-brand-600 font-medium hover:bg-brand-50 transition-all disabled:opacity-50"
            >
              Buy Now
            </button>

            {/* Quick info */}
            <div className="grid grid-cols-2 gap-4 mt-8 p-4 bg-stone-50 rounded-xl">
              <div className="flex items-center gap-2 text-sm">
                <Truck size={18} className="text-brand-600" />
                <span className="text-stone-600">Free shipping over $35</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <RotateCcw size={18} className="text-brand-600" />
                <span className="text-stone-600">30-day returns</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Shield size={18} className="text-brand-600" />
                <span className="text-stone-600">Secure payment</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <BookOpen size={18} className="text-brand-600" />
                <span className="text-stone-600">Digital preview available</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-12">
          <div className="flex gap-1 border-b border-stone-200 mb-6 overflow-x-auto">
            {([
              { key: 'description', label: 'Description' },
              { key: 'details', label: 'Details' },
              { key: 'reviews', label: `Reviews (${reviews.length})` },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-3 font-medium text-sm whitespace-nowrap border-b-2 transition-all ${
                  activeTab === tab.key
                    ? 'border-brand-600 text-brand-600'
                    : 'border-transparent text-stone-500 hover:text-stone-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Description */}
          {activeTab === 'description' && (
            <div className="prose max-w-none animate-fade-in">
              <p className="text-stone-600 leading-relaxed text-lg">{book.description}</p>
            </div>
          )}

          {/* Details */}
          {activeTab === 'details' && (
            <div className="grid sm:grid-cols-2 gap-4 animate-fade-in max-w-2xl">
              {[
                { icon: User, label: 'Author', value: book.author },
                { icon: Building2, label: 'Publisher', value: book.publisher || 'N/A' },
                { icon: Calendar, label: 'Published', value: book.published_date ? new Date(book.published_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A' },
                { icon: BookOpen, label: 'Pages', value: book.pages?.toString() || 'N/A' },
                { icon: Globe, label: 'Language', value: book.language },
                { icon: Hash, label: 'ISBN', value: book.isbn || 'N/A' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-stone-50 rounded-lg">
                  <item.icon size={20} className="text-brand-600 shrink-0" />
                  <div>
                    <p className="text-xs text-stone-400 uppercase tracking-wider">{item.label}</p>
                    <p className="text-sm text-stone-800 font-medium">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Reviews */}
          {activeTab === 'reviews' && (
            <div className="animate-fade-in max-w-3xl">
              {/* Review summary */}
              <div className="flex items-center gap-8 mb-8 p-6 bg-stone-50 rounded-xl">
                <div className="text-center">
                  <p className="text-5xl font-bold text-stone-900">{book.rating.toFixed(1)}</p>
                  <StarRating rating={book.rating} size={18} />
                  <p className="text-sm text-stone-500 mt-1">{book.review_count} reviews</p>
                </div>
                <div className="flex-1 space-y-1">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = reviews.filter((r) => r.rating === star).length;
                    const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                    return (
                      <div key={star} className="flex items-center gap-2 text-sm">
                        <span className="w-8 text-stone-500">{star}★</span>
                        <div className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-400 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-8 text-stone-500 text-right">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Write review button */}
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="btn-secondary mb-6"
              >
                {showReviewForm ? 'Cancel' : 'Write a Review'}
              </button>

              {/* Review form */}
              {showReviewForm && (
                <form onSubmit={handleSubmitReview} className="mb-8 p-6 bg-white border border-stone-200 rounded-xl space-y-4 animate-slide-down">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Your Name</label>
                    <input
                      type="text"
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      required
                      className="input-field"
                      placeholder="Enter your name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Rating</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1"
                        >
                          <Star
                            size={28}
                            className={star <= reviewRating ? 'text-amber-400 fill-amber-400' : 'text-stone-300 fill-stone-300'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Your Review</label>
                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      required
                      rows={4}
                      className="input-field resize-none"
                      placeholder="Share your thoughts about this book..."
                    />
                  </div>
                  <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-50">
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}

              {/* Reviews list */}
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-stone-500 text-center py-8">No reviews yet. Be the first to review!</p>
                ) : (
                  reviews.map((review) => (
                    <div key={review.id} className="p-5 bg-white border border-stone-200 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center font-semibold text-brand-700">
                            {review.user_name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-stone-900">{review.user_name}</p>
                            <p className="text-xs text-stone-400">
                              {new Date(review.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        <StarRating rating={review.rating} size={16} />
                      </div>
                      <p className="text-stone-600 mt-3 leading-relaxed">{review.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Related books */}
        {related.length > 0 && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900 mb-6">You May Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {related.map((b) => (
                <BookCard key={b.id} book={b} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
