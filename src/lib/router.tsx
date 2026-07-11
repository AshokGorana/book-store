import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type RouterContextType = {
  path: string;
  navigate: (to: string) => void;
  params: Record<string, string>;
};

const RouterContext = createContext<RouterContextType | undefined>(undefined);

function parsePath(): string {
  const hash = window.location.hash.replace(/^#/, '');
  return hash || '/';
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(parsePath());

  useEffect(() => {
    const handler = () => {
      setPath(parsePath());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  const navigate = (to: string) => {
    window.location.hash = to;
  };

  const params: Record<string, string> = {};
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'book' && parts[1]) params.id = parts[1];
  if (parts[0] === 'category' && parts[1]) params.slug = parts[1];
  if (parts[0] === 'search' && parts[1]) params.query = decodeURIComponent(parts[1]);

  return (
    <RouterContext.Provider value={{ path, navigate, params }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used within RouterProvider');
  return ctx;
}
