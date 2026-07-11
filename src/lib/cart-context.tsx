import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { supabase, type Book, type CartItem } from './supabase';
import { getSessionId } from './session';

type CartContextType = {
  items: CartItem[];
  loading: boolean;
  addToCart: (book: Book, quantity?: number) => Promise<void>;
  removeFromCart: (bookId: string) => Promise<void>;
  updateQuantity: (bookId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
  totalPrice: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const sessionId = getSessionId();

  const fetchCart = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('cart_items')
      .select('*, book:books(*)')
      .eq('session_id', sessionId);
    if (!error && data) {
      setItems(data as unknown as CartItem[]);
    }
    setLoading(false);
  }, [sessionId]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = useCallback(async (book: Book, quantity = 1) => {
    const existing = items.find((item) => item.book_id === book.id);
    if (existing) {
      const newQty = existing.quantity + quantity;
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: newQty })
        .eq('id', existing.id);
      if (!error) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === existing.id ? { ...item, quantity: newQty } : item
          )
        );
      }
    } else {
      const { data, error } = await supabase
        .from('cart_items')
        .insert({ session_id: sessionId, book_id: book.id, quantity })
        .select('*, book:books(*)')
        .single();
      if (!error && data) {
        setItems((prev) => [...prev, data as unknown as CartItem]);
      }
    }
  }, [items, sessionId]);

  const removeFromCart = useCallback(async (bookId: string) => {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('session_id', sessionId)
      .eq('book_id', bookId);
    if (!error) {
      setItems((prev) => prev.filter((item) => item.book_id !== bookId));
    }
  }, [sessionId]);

  const updateQuantity = useCallback(async (bookId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(bookId);
      return;
    }
    const { error } = await supabase
      .from('cart_items')
      .update({ quantity })
      .eq('session_id', sessionId)
      .eq('book_id', bookId);
    if (!error) {
      setItems((prev) =>
        prev.map((item) =>
          item.book_id === bookId ? { ...item, quantity } : item
        )
      );
    }
  }, [sessionId, removeFromCart]);

  const clearCart = useCallback(async () => {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('session_id', sessionId);
    if (!error) {
      setItems([]);
    }
  }, [sessionId]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + (item.book?.price || 0) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
