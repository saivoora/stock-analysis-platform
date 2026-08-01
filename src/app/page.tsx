import Link from 'next/link';
import { TrendingUp, TrendingDown, ArrowRight, BarChart3, MessageSquare, BookOpen, Sparkles } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-100px)] bg-[#0b0f19]">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-[#0b0f19] to-[#0b0f19] z-0"></div>
        <div className="relative max-w-7xl mx-auto px-8 py-24 z-10">
          <div className="inline-flex items-center gap-2 bg-slate-900/50 border border-slate-800 rounded-full px-3 py-1 text-xs font-semibold text-emerald-400 mb-8">
            <Sparkles size={14} /> Real-time Market Intelligence Engine
          </div>
          <h1 className="text-6xl md:text-7xl font-black tracking-tight text-white leading-none">
            Analyze the <span className="text-emerald-500">Markets.</span><br />
            Trade with <span className="text-indigo-500">Conviction.</span>
          </h1>
          <p className="mt-8 text-xl text-slate-400 max-w-2xl">
            Dive into real-time US stock data, interactive charts, and join a thriving community of analysts and traders all in one platform.
          </p>
          <div className="mt-12 flex flex-wrap gap-4">
            <Link
              href="/chat"
              className="group flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-6 py-3 rounded-lg font-bold transition-all"
            >
              <MessageSquare size={18} /> Enter Trading Chat
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/insights"
              className="group flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-emerald-500/50 text-white px-6 py-3 rounded-lg font-bold transition-all"
            >
              <BookOpen size={18} /> Read Analyst Insights
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-8 py-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        <FeatureCard
          icon={<BarChart3 size={24} />}
          title="Professional Charts"
          desc="Powered by TradingView LightWeight Charts, offering intraday and historical analysis for all US tickers."
          accent="emerald"
        />
        <FeatureCard
          icon={<MessageSquare size={24} />}
          title="Live Trader Chat"
          desc="Realtime WebSocket global chatroom and per-stock discussions. Connect with thousands of retail investors."
          accent="indigo"
        />
        <FeatureCard
          icon={<BookOpen size={24} />}
          title="Verified Analyst Feed"
          desc="Curated insights, recommendations, and research reports published by verified market analysts."
          accent="amber"
        />
      </section>

      {/* Quick Access Popular Tickers */}
      <section className="max-w-7xl mx-auto px-8 pb-24">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <TrendingUp className="text-emerald-400" /> Trending Tickers
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {['AAPL', 'NVDA', 'TSLA', 'MSFT', 'GOOGL'].map((ticker) => (
            <Link
              key={ticker}
              href={`/stocks/${ticker}`}
              className="group bg-slate-900 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-850 rounded-xl p-5 text-center transition-all cursor-pointer"
            >
              <div className="text-2xl font-black font-mono text-slate-200 group-hover:text-emerald-400 transition-colors">
                {ticker}
              </div>
              <div className="mt-2 flex items-center justify-center gap-1 text-xs text-slate-500 group-hover:text-slate-300">
                Analyze Stock <ArrowRight size={12} />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  desc: string;
  accent: 'emerald' | 'indigo' | 'amber';
}

function FeatureCard({ icon, title, desc, accent }: FeatureCardProps) {
  const accentMap = {
    emerald: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    indigo: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
    amber: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-colors">
      <div className={`inline-flex p-3 rounded-lg border ${accentMap[accent]}`}>
        {icon}
      </div>
      <h3 className="mt-4 text-xl font-bold text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-400 leading-relaxed">{desc}</p>
    </div>
  );
}
