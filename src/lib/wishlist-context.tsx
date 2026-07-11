import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { supabase, type Book, type WishlistItem } from './supabase';
import { getSessionId } from './session';

type WishlistContextType = {
  items: WishlistItem[];
  loading: boolean;
  toggleWishlist: (book: Book) => Promise<void>;
  isInWishlist: (bookId: string) => boolean;
  count: number;
};

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const sessionId = getSessionId();

  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('wishlist')
      .select('*, book:books(*)')
      .eq('session_id', sessionId);
    if (!error && data) {
      setItems(data as unknown as WishlistItem[]);
    }
    setLoading(false);
  }, [sessionId]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const toggleWishlist = useCallback(async (book: Book) => {
    const existing = items.find((item) => item.book_id === book.id);
    if (existing) {
      const { error } = await supabase
        .from('wishlist')
        .delete()
        .eq('id', existing.id);
      if (!error) {
        setItems((prev) => prev.filter((item) => item.book_id !== book.id));
      }
    } else {
      const { data, error } = await supabase
        .from('wishlist')
        .insert({ session_id: sessionId, book_id: book.id })
        .select('*, book:books(*)')
        .single();
      if (!error && data) {
        setItems((prev) => [...prev, data as unknown as WishlistItem]);
      }
    }
  }, [items, sessionId]);

  const isInWishlist = useCallback(
    (bookId: string) => items.some((item) => item.book_id === bookId),
    [items]
  );

  return (
    <WishlistContext.Provider
      value={{ items, loading, toggleWishlist, isInWishlist, count: items.length }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
