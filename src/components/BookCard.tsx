import { Heart, ShoppingCart, Eye } from 'lucide-react';
import type { Book } from '../lib/supabase';
import { useRouter } from '../lib/router';
import { useCart } from '../lib/cart-context';
import { useWishlist } from '../lib/wishlist-context';
import StarRating from './StarRating';

type Props = {
  book: Book;
};

export default function BookCard({ book }: Props) {
  const { navigate } = useRouter();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const inWishlist = isInWishlist(book.id);
  const discount = book.original_price
    ? Math.round(((book.original_price - book.price) / book.original_price) * 100)
    : 0;

  return (
    <div className="card group flex flex-col overflow-hidden cursor-pointer relative animate-fade-in">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {book.is_new && (
          <span className="badge bg-accent-500 text-white">New</span>
        )}
        {book.is_bestseller && (
          <span className="badge bg-brand-600 text-white">Bestseller</span>
        )}
        {discount > 0 && (
          <span className="badge bg-red-500 text-white">-{discount}%</span>
        )}
      </div>

      {/* Wishlist button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleWishlist(book);
        }}
        className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition-all duration-200 hover:scale-110"
        aria-label="Toggle wishlist"
      >
        <Heart
          size={18}
          className={inWishlist ? 'text-red-500 fill-red-500' : 'text-stone-400'}
        />
      </button>

      {/* Cover */}
      <div
        className="relative overflow-hidden bg-stone-100 aspect-[3/4]"
        onClick={() => navigate(`/book/${book.id}`)}
      >
        {book.cover_url ? (
          <img
            src={book.cover_url}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-400">
            <span className="font-serif text-4xl">{book.title.charAt(0)}</span>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100">
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/book/${book.id}`);
            }}
            className="bg-white text-stone-800 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-md hover:bg-stone-100 transition-all"
          >
            <Eye size={16} /> Quick View
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1" onClick={() => navigate(`/book/${book.id}`)}>
        <h3 className="font-serif font-semibold text-stone-900 text-base leading-snug line-clamp-2 group-hover:text-brand-700 transition-colors">
          {book.title}
        </h3>
        <p className="text-sm text-stone-500 mt-1">{book.author}</p>

        <div className="mt-2">
          <StarRating rating={book.rating} size={14} showNumber reviewCount={book.review_count} />
        </div>

        <div className="mt-auto pt-3 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-stone-900">${book.price.toFixed(2)}</span>
            {book.original_price && (
              <span className="text-sm text-stone-400 line-through">
                ${book.original_price.toFixed(2)}
              </span>
            )}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              addToCart(book);
            }}
            className="w-9 h-9 rounded-lg bg-brand-600 text-white flex items-center justify-center hover:bg-brand-700 transition-all duration-200 hover:scale-110 active:scale-95"
            aria-label="Add to cart"
          >
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
