'use client';
import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface Stock {
  symbol: string;
  regularMarketPrice: number;
  regularMarketChangePercent: number;
}

export default function MarketBanner() {
  const [data, setData] = useState<{ gainers: Stock[], losers: Stock[] }>({ gainers: [], losers: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovers = async () => {
      try {
        const res = await fetch('/api/market-movers');
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error('Movers fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovers();
    const interval = setInterval(fetchMovers, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const stocks = [...data.gainers, ...data.losers];

  if (loading && stocks.length === 0) {
    return (
      <div className="w-full bg-[#0f172a] border-b border-slate-800 py-2.5 text-xs text-slate-400 flex items-center justify-center font-mono">
        <span className="animate-pulse">Loading live market movers...</span>
      </div>
    );
  }

  // Fallback static data if both API and state are blank
  const listToRender = stocks.length > 0 ? stocks : [
    { symbol: 'AAPL', regularMarketPrice: 220.50, regularMarketChangePercent: 2.1 },
    { symbol: 'NVDA', regularMarketPrice: 115.80, regularMarketChangePercent: 4.8 },
    { symbol: 'TSLA', regularMarketPrice: 205.10, regularMarketChangePercent: 3.5 },
    { symbol: 'MSFT', regularMarketPrice: 410.20, regularMarketChangePercent: -1.2 },
    { symbol: 'AMZN', regularMarketPrice: 180.40, regularMarketChangePercent: -2.3 },
  ];

  return (
    <div className="relative w-full overflow-hidden bg-[#0f172a] border-b border-slate-800 py-2.5 text-xs font-mono select-none">
      {/* Container for double-length content slider */}
      <div className="flex w-max min-w-full">
        {/* Track 1 */}
        <div className="flex animate-marquee shrink-0 items-center justify-around gap-8 pr-8">
          {listToRender.map((stock, i) => {
            const isUp = stock.regularMarketChangePercent >= 0;
            return (
              <div key={`t1-${i}`} className="flex items-center gap-2 hover:text-[#00e676] cursor-pointer transition-colors">
                <span className="font-extrabold text-slate-200">{stock.symbol}</span>
                <span className="text-slate-350">${stock.regularMarketPrice.toFixed(2)}</span>
                <span className={`flex items-center gap-0.5 font-bold ${isUp ? 'text-emerald-450 text-[#00e676]' : 'text-red-500'}`}>
                  {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {isUp ? '+' : ''}{stock.regularMarketChangePercent.toFixed(2)}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Track 2 - Duplicated for infinite continuous scrolling loop */}
        <div className="flex animate-marquee shrink-0 items-center justify-around gap-8 pr-8">
          {listToRender.map((stock, i) => {
            const isUp = stock.regularMarketChangePercent >= 0;
            return (
              <div key={`t2-${i}`} className="flex items-center gap-2 hover:text-[#00e676] cursor-pointer transition-colors">
                <span className="font-extrabold text-slate-200">{stock.symbol}</span>
                <span className="text-slate-350">${stock.regularMarketPrice.toFixed(2)}</span>
                <span className={`flex items-center gap-0.5 font-bold ${isUp ? 'text-emerald-450 text-[#00e676]' : 'text-red-500'}`}>
                  {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {isUp ? '+' : ''}{stock.regularMarketChangePercent.toFixed(2)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
