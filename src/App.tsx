import { RouterProvider, useRouter } from './lib/router';
import { CartProvider } from './lib/cart-context';
import { WishlistProvider } from './lib/wishlist-context';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import BooksPage from './pages/BooksPage';
import BookDetailPage from './pages/BookDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import WishlistPage from './pages/WishlistPage';
import CategoriesPage from './pages/CategoriesPage';
import CategoryPage from './pages/CategoryPage';

function Routes() {
  const { path, params } = useRouter();
  const route = path.split('?')[0];

  if (route === '/' || route === '') return <HomePage />;
  if (route === '/books' || route === '/search') return <BooksPage />;
  if (route.startsWith('/book/') && params.id) return <BookDetailPage bookId={params.id} />;
  if (route === '/cart') return <CartPage />;
  if (route === '/checkout') return <CheckoutPage />;
  if (route === '/wishlist') return <WishlistPage />;
  if (route === '/categories') return <CategoriesPage />;
  if (route.startsWith('/category/') && params.slug) return <CategoryPage slug={params.slug} />;

  return (
    <div className="pt-20 min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="font-serif text-6xl font-bold text-stone-300">404</p>
        <p className="text-stone-500 mt-2">Page not found</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <RouterProvider>
      <CartProvider>
        <WishlistProvider>
          <div className="min-h-screen flex flex-col bg-stone-50">
            <Header />
            <main className="flex-1">
              <Routes />
            </main>
            <Footer />
          </div>
        </WishlistProvider>
      </CartProvider>
    </RouterProvider>
  );
}

export default App;
