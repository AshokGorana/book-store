import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useRouter } from '../lib/router';
import { useCart } from '../lib/cart-context';
import { useState } from 'react';

export default function CartPage() {
  const { navigate } = useRouter();
  const { items, loading, updateQuantity, removeFromCart, totalPrice, totalItems } = useCart();
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  const shipping = totalPrice > 35 || totalPrice === 0 ? 0 : 4.99;
  const discount = promoApplied ? totalPrice * 0.1 : 0;
  const tax = (totalPrice - discount) * 0.08;
  const grandTotal = totalPrice - discount + shipping + tax;

  const applyPromo = () => {
    if (promoCode.toUpperCase() === 'READ10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoError('Invalid promo code. Try "READ10" for 10% off!');
      setPromoApplied(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-stone-200 rounded w-1/4"></div>
          <div className="h-32 bg-stone-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={40} className="text-stone-400" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">Your cart is empty</h1>
          <p className="text-stone-500 mt-2">Looks like you haven't added any books yet.</p>
          <button onClick={() => navigate('/books')} className="btn-primary mt-6 inline-flex items-center gap-2">
            Start Shopping <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-serif text-3xl font-bold text-stone-900 mb-2">Shopping Cart</h1>
        <p className="text-stone-500 mb-8">{totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart</p>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.id} className="card p-4 flex gap-4 animate-fade-in">
                {/* Cover */}
                <button
                  onClick={() => navigate(`/book/${item.book_id}`)}
                  className="w-20 h-28 rounded-lg overflow-hidden bg-stone-100 shrink-0"
                >
                  {item.book?.cover_url ? (
                    <img src={item.book.cover_url} alt={item.book.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-400 text-2xl font-serif">
                      {item.book?.title.charAt(0)}
                    </div>
                  )}
                </button>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <button
                    onClick={() => navigate(`/book/${item.book_id}`)}
                    className="font-serif font-semibold text-stone-900 hover:text-brand-700 transition-colors text-left line-clamp-2"
                  >
                    {item.book?.title}
                  </button>
                  <p className="text-sm text-stone-500">{item.book?.author}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {item.book?.original_price && (
                      <span className="text-sm text-stone-400 line-through">${item.book.original_price.toFixed(2)}</span>
                    )}
                    <span className="text-lg font-bold text-stone-900">${item.book?.price.toFixed(2)}</span>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-stone-200 rounded-lg">
                      <button
                        onClick={() => updateQuantity(item.book_id, item.quantity - 1)}
                        className="p-2 hover:bg-stone-100 transition-colors"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="px-3 py-2 text-sm font-medium min-w-[2.5rem] text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.book_id, item.quantity + 1)}
                        className="p-2 hover:bg-stone-100 transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.book_id)}
                      className="p-2 text-stone-400 hover:text-red-500 transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                {/* Subtotal */}
                <div className="text-right shrink-0">
                  <p className="text-xs text-stone-400">Subtotal</p>
                  <p className="text-lg font-bold text-stone-900">${((item.book?.price || 0) * item.quantity).toFixed(2)}</p>
                </div>
              </div>
            ))}

            <button onClick={() => navigate('/books')} className="text-brand-600 hover:text-brand-700 font-medium text-sm flex items-center gap-1">
              <ArrowRight size={16} className="rotate-180" /> Continue Shopping
            </button>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 card p-6">
              <h2 className="font-serif text-xl font-bold text-stone-900 mb-4">Order Summary</h2>

              {/* Promo code */}
              <div className="mb-4">
                <label className="text-sm font-medium text-stone-700 mb-1.5 block flex items-center gap-1">
                  <Tag size={14} /> Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter code"
                    className="input-field flex-1"
                    disabled={promoApplied}
                  />
                  <button
                    onClick={applyPromo}
                    disabled={promoApplied || !promoCode}
                    className="px-4 py-2.5 rounded-lg bg-stone-800 text-white text-sm font-medium hover:bg-stone-900 transition-colors disabled:opacity-50"
                  >
                    {promoApplied ? 'Applied' : 'Apply'}
                  </button>
                </div>
                {promoError && <p className="text-xs text-red-500 mt-1">{promoError}</p>}
                {promoApplied && <p className="text-xs text-green-600 mt-1">10% discount applied!</p>}
              </div>

              {/* Summary */}
              <div className="space-y-2 text-sm border-t border-stone-100 pt-4">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-stone-900">${totalPrice.toFixed(2)}</span>
                </div>
                {promoApplied && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount (10%)</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span className="font-medium text-stone-900">
                    {shipping === 0 ? <span className="text-green-600">FREE</span> : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Tax (8%)</span>
                  <span className="font-medium text-stone-900">${tax.toFixed(2)}</span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-stone-400">
                    Add ${(35 - totalPrice).toFixed(2)} more for free shipping!
                  </p>
                )}
              </div>

              <div className="flex justify-between items-center border-t border-stone-100 pt-4 mt-4">
                <span className="font-semibold text-stone-900">Total</span>
                <span className="text-2xl font-bold text-stone-900">${grandTotal.toFixed(2)}</span>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="btn-primary w-full mt-6 flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
