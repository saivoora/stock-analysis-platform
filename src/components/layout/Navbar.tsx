'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, TrendingUp, MessageSquare, BookOpen, LogIn, LogOut, Loader2 } from 'lucide-react';

interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
}

export default function Navbar() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch search results on query change
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/stocks/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const json = await res.json();
          setResults(json);
          setOpen(true);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const handleSelect = (symbol: string) => {
    router.push(`/stocks/${symbol}`);
    setQuery('');
    setOpen(false);
  };

  return (
    <nav className="border-b border-slate-800 bg-[#0f172a] text-slate-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 font-black tracking-wider text-xl hover:opacity-90">
          <TrendingUp className="text-emerald-400" size={24} />
          <span>ANTIGRAVITY<span className="text-emerald-400">STOCK</span></span>
        </Link>

        {/* Global Search Bar */}
        <div ref={dropdownRef} className="relative flex-1 max-w-md mx-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search ticker or name (e.g. AAPL, Tesla)..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              onFocus={() => query.trim().length >= 2 && setOpen(true)}
              className="w-full bg-slate-900 border border-slate-850 hover:border-slate-700 focus:border-emerald-500 rounded-lg py-2 pl-10 pr-4 text-sm font-medium text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-colors border-slate-800"
            />
            <div className="absolute left-3.5 top-2.5 text-slate-400">
              {loading ? <Loader2 size={16} className="animate-spin text-emerald-400" /> : <Search size={16} />}
            </div>
          </div>

          {/* Autocomplete Dropdown List */}
          {open && results.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-lg shadow-xl overflow-hidden z-50 divide-y divide-slate-800/60 max-h-80 overflow-y-auto">
              {results.map((item) => (
                <button
                  key={item.symbol}
                  onClick={() => handleSelect(item.symbol)}
                  className="w-full text-left px-5 py-3 hover:bg-slate-800 flex justify-between items-center transition-colors group"
                >
                  <div className="flex flex-col min-w-0 pr-3">
                    <span className="font-extrabold text-[#00e676] group-hover:text-white font-mono">{item.symbol}</span>
                    <span className="text-xs text-slate-400 truncate max-w-[280px]">{item.name}</span>
                  </div>
                  <span className="text-[10px] bg-slate-850 text-slate-400 font-semibold px-2 py-0.5 rounded font-mono border border-slate-800 uppercase">
                    {item.exchange}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Global Navigation Links */}
        <div className="flex items-center gap-6">
          <Link href="/chat" className="flex items-center gap-1.5 text-sm font-semibold text-slate-350 hover:text-emerald-400 transition-colors text-slate-300">
            <MessageSquare size={16} />
            <span className="hidden md:inline">Global Chat</span>
          </Link>
          <Link href="/insights" className="flex items-center gap-1.5 text-sm font-semibold text-slate-350 hover:text-emerald-400 transition-colors text-slate-300">
            <BookOpen size={16} />
            <span className="hidden md:inline">Analyst Insights</span>
          </Link>

          <span className="h-4 w-px bg-slate-800 hidden sm:inline" />

          {/* Auth Button */}
          <Link
            href="/login"
            className="flex items-center gap-1.5 text-xs text-slate-900 bg-emerald-400 hover:bg-emerald-500 font-bold px-4.5 py-2 rounded-lg transition-colors px-3 py-1.5"
          >
            <LogIn size={14} />
            <span>Login</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
