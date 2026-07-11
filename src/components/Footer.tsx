import { BookOpen, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Youtube } from 'lucide-react';
import { useRouter } from '../lib/router';

export default function Footer() {
  const { navigate } = useRouter();

  return (
    <footer className="bg-stone-900 text-stone-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center">
                <BookOpen size={22} className="text-white" />
              </div>
              <span className="font-serif text-xl font-bold text-white">
                Page<span className="text-brand-400">Turner</span>
              </span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              Your destination for the best books. Discover new worlds, one page at a time.
            </p>
            <div className="flex gap-3 mt-4">
              {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-lg bg-stone-800 flex items-center justify-center hover:bg-brand-600 transition-colors"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Explore</h3>
            <ul className="space-y-2 text-sm">
              <li><button onClick={() => navigate('/books')} className="hover:text-brand-400 transition-colors">All Books</button></li>
              <li><button onClick={() => navigate('/books?filter=bestseller')} className="hover:text-brand-400 transition-colors">Bestsellers</button></li>
              <li><button onClick={() => navigate('/books?filter=new')} className="hover:text-brand-400 transition-colors">New Arrivals</button></li>
              <li><button onClick={() => navigate('/categories')} className="hover:text-brand-400 transition-colors">Categories</button></li>
              <li><button onClick={() => navigate('/wishlist')} className="hover:text-brand-400 transition-colors">Wishlist</button></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Categories</h3>
            <ul className="space-y-2 text-sm">
              <li><button onClick={() => navigate('/category/fiction')} className="hover:text-brand-400 transition-colors">Fiction</button></li>
              <li><button onClick={() => navigate('/category/science-fiction')} className="hover:text-brand-400 transition-colors">Science Fiction</button></li>
              <li><button onClick={() => navigate('/category/fantasy')} className="hover:text-brand-400 transition-colors">Fantasy</button></li>
              <li><button onClick={() => navigate('/category/mystery-thriller')} className="hover:text-brand-400 transition-colors">Mystery & Thriller</button></li>
              <li><button onClick={() => navigate('/category/biography')} className="hover:text-brand-400 transition-colors">Biography</button></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin size={18} className="text-brand-400 shrink-0 mt-0.5" />
                <span>123 Book Street, Reading City, RC 12345</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={18} className="text-brand-400 shrink-0" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={18} className="text-brand-400 shrink-0" />
                <span>hello@pageturner.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-stone-800 mt-12 pt-6 text-center text-sm text-stone-500 flex flex-col gap-4">
          <p>&copy; {new Date().getFullYear()} PageTurner Bookstore. All rights reserved.</p>
          <p className='text-white'>Made By 💜 Pratik Jangid</p>
        </div>
      </div>
    </footer>
  );
}
