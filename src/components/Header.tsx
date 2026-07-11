import { useState, useEffect } from 'react';
import { Search, ShoppingCart, Heart, Menu, X, BookOpen } from 'lucide-react';
import { useRouter } from '../lib/router';
import { useCart } from '../lib/cart-context';
import { useWishlist } from '../lib/wishlist-context';

export default function Header() {
  const { path, navigate } = useRouter();
  const { totalItems } = useCart();
  const { count: wishlistCount } = useWishlist();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search/${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Books', path: '/books' },
    { label: 'Bestsellers', path: '/books?filter=bestseller' },
    { label: 'New Arrivals', path: '/books?filter=new' },
    { label: 'Categories', path: '/categories' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-md py-2'
          : 'bg-white/80 backdrop-blur-sm py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 shrink-0 group"
          >
            <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center group-hover:bg-brand-700 transition-colors">
              <BookOpen size={22} className="text-white" />
            </div>
            <span className="font-serif text-xl font-bold text-stone-900 hidden sm:block">
              Page<span className="text-brand-600">Turner</span>
            </span>
          </button>

          {/* Search bar - desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md">
            <div className="relative w-full">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search books, authors..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent focus:bg-white transition-all"
              />
            </div>
          </form>

          {/* Nav links - desktop */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = path === link.path.split('?')[0];
              return (
                <button
                  key={link.label}
                  onClick={() => navigate(link.path)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-brand-700 bg-brand-50'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Action icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              onClick={() => navigate('/wishlist')}
              className="relative p-2 rounded-lg hover:bg-stone-100 transition-all"
              aria-label="Wishlist"
            >
              <Heart size={22} className="text-stone-700" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 animate-scale-in">
                  {wishlistCount}
                </span>
              )}
            </button>
            <button
              onClick={() => navigate('/cart')}
              className="relative p-2 rounded-lg hover:bg-stone-100 transition-all"
              aria-label="Cart"
            >
              <ShoppingCart size={22} className="text-stone-700" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-brand-600 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 animate-scale-in">
                  {totalItems}
                </span>
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-stone-100 transition-all"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pb-3 animate-slide-down">
            <form onSubmit={handleSearch} className="mb-3">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search books, authors..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full border border-stone-200 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                />
              </div>
            </form>
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <button
                  key={link.label}
                  onClick={() => {
                    navigate(link.path);
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100 text-left"
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
