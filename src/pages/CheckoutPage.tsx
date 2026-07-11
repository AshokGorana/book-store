import { useState } from 'react';
import { CheckCircle2, ArrowLeft, CreditCard, Lock } from 'lucide-react';
import { useRouter } from '../lib/router';
import { useCart } from '../lib/cart-context';
import { supabase } from '../lib/supabase';

export default function CheckoutPage() {
  const { navigate } = useRouter();
  const { items, totalPrice, clearCart } = useCart();
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    zip: '',
    country: 'United States',
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvv: '',
  });

  const shipping = totalPrice > 35 ? 0 : 4.99;
  const tax = totalPrice * 0.08;
  const grandTotal = totalPrice + shipping + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          customer_email: form.email,
          customer_name: form.name,
          shipping_address: form.address,
          city: form.city,
          zip_code: form.zip,
          country: form.country,
          total: grandTotal,
          status: 'confirmed',
        })
        .select('*')
        .single();

      if (orderError) throw orderError;

      const orderItems = items.map((item) => ({
        order_id: orderData.id,
        book_id: item.book_id,
        title: item.book?.title || '',
        author: item.book?.author || '',
        price: item.book?.price || 0,
        quantity: item.quantity,
      }));

      await supabase.from('order_items').insert(orderItems);
      await clearCart();
      setOrderId(orderData.id);
      setStep('success');
    } catch (err) {
      console.error('Checkout error:', err);
    }
    setSubmitting(false);
  };

  if (items.length === 0 && step === 'form') {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl text-stone-600">Your cart is empty</p>
          <button onClick={() => navigate('/books')} className="btn-primary mt-4">Browse Books</button>
        </div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md animate-scale-in">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={48} className="text-green-600" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-stone-900">Order Confirmed!</h1>
          <p className="text-stone-500 mt-2">Thank you for your purchase. A confirmation email has been sent.</p>
          <div className="mt-6 p-4 bg-stone-50 rounded-xl">
            <p className="text-sm text-stone-500">Order Number</p>
            <p className="font-mono text-lg font-bold text-stone-900">{orderId.slice(0, 8).toUpperCase()}</p>
          </div>
          <button onClick={() => navigate('/books')} className="btn-primary mt-6">Continue Shopping</button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/cart')}
          className="flex items-center gap-2 text-sm text-stone-500 hover:text-stone-700 mb-6"
        >
          <ArrowLeft size={16} /> Back to Cart
        </button>

        <h1 className="font-serif text-3xl font-bold text-stone-900 mb-8">Checkout</h1>

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
          {/* Form fields */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping info */}
            <div className="card p-6">
              <h2 className="font-serif text-xl font-bold text-stone-900 mb-4">Shipping Information</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-stone-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field"
                    placeholder="John Doe"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-stone-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="input-field"
                    placeholder="john@example.com"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-stone-700 mb-1">Street Address</label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="input-field"
                    placeholder="123 Main St"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="input-field"
                    placeholder="New York"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">ZIP Code</label>
                  <input
                    type="text"
                    required
                    value={form.zip}
                    onChange={(e) => setForm({ ...form, zip: e.target.value })}
                    className="input-field"
                    placeholder="10001"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-stone-700 mb-1">Country</label>
                  <select
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="input-field"
                  >
                    <option>United States</option>
                    <option>Canada</option>
                    <option>United Kingdom</option>
                    <option>Australia</option>
                    <option>Germany</option>
                    <option>France</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Payment info */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-xl font-bold text-stone-900">Payment Details</h2>
                <span className="flex items-center gap-1 text-xs text-stone-500">
                  <Lock size={14} /> Secure Payment
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-stone-700 mb-1">Card Number</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={form.cardNumber}
                      onChange={(e) => setForm({ ...form, cardNumber: e.target.value.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim().slice(0, 19) })}
                      className="input-field pl-10"
                      placeholder="1234 5678 9012 3456"
                    />
                    <CreditCard size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-stone-700 mb-1">Name on Card</label>
                  <input
                    type="text"
                    required
                    value={form.cardName}
                    onChange={(e) => setForm({ ...form, cardName: e.target.value })}
                    className="input-field"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Expiry Date</label>
                  <input
                    type="text"
                    required
                    value={form.expiry}
                    onChange={(e) => {
                      let val = e.target.value.replace(/\D/g, '');
                      if (val.length >= 2) val = val.slice(0, 2) + '/' + val.slice(2, 4);
                      setForm({ ...form, expiry: val });
                    }}
                    className="input-field"
                    placeholder="MM/YY"
                    maxLength={5}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">CVV</label>
                  <input
                    type="text"
                    required
                    value={form.cvv}
                    onChange={(e) => setForm({ ...form, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                    className="input-field"
                    placeholder="123"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 card p-6">
              <h2 className="font-serif text-xl font-bold text-stone-900 mb-4">Your Order</h2>
              <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-12 h-16 rounded bg-stone-100 overflow-hidden shrink-0">
                      {item.book?.cover_url && (
                        <img src={item.book.cover_url} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-stone-900 line-clamp-1">{item.book?.title}</p>
                      <p className="text-xs text-stone-500">Qty: {item.quantity}</p>
                      <p className="text-sm font-bold text-stone-900">${((item.book?.price || 0) * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-2 text-sm border-t border-stone-100 pt-4">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? <span className="text-green-600">FREE</span> : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>
              <div className="flex justify-between border-t border-stone-100 pt-4 mt-4">
                <span className="font-semibold text-stone-900">Total</span>
                <span className="text-2xl font-bold text-stone-900">${grandTotal.toFixed(2)}</span>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full mt-6 disabled:opacity-50"
              >
                {submitting ? 'Processing...' : `Pay $${grandTotal.toFixed(2)}`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
