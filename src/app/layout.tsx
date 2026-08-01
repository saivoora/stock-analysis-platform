import type { Metadata } from 'next';
import './globals.css';
import MarketBanner from '@/components/layout/MarketBanner';
import Navbar from '@/components/layout/Navbar';

export const metadata: Metadata = {
  title: 'Antigravity Stock Analysis',
  description: 'Real-time US Stocks Insights & Chat Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans select-none antialiased">
        <MarketBanner />
        <Navbar />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
