import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  created_at: string;
};

export type Book = {
  id: string;
  title: string;
  author: string;
  price: number;
  original_price: number | null;
  description: string | null;
  cover_url: string | null;
  rating: number;
  review_count: number;
  stock: number;
  pages: number | null;
  publisher: string | null;
  published_date: string | null;
  isbn: string | null;
  language: string;
  category_id: string | null;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new: boolean;
  created_at: string;
};

export type Review = {
  id: string;
  book_id: string;
  user_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
};

export type CartItem = {
  id: string;
  session_id: string;
  book_id: string;
  quantity: number;
  created_at: string;
  book?: Book;
};

export type WishlistItem = {
  id: string;
  session_id: string;
  book_id: string;
  created_at: string;
  book?: Book;
};

export type Order = {
  id: string;
  customer_email: string;
  customer_name: string;
  shipping_address: string;
  city: string | null;
  zip_code: string | null;
  country: string;
  total: number;
  status: string;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  book_id: string | null;
  title: string;
  author: string;
  price: number;
  quantity: number;
};
