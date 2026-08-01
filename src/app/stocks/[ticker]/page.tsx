'use client';
import { useEffect, useState } from 'react';

export default function StockDetail({ params }: { params?: { ticker?: string } }) {
  // Gracefully handle undefined ticker params if dynamic routing hasn't bound it yet.
  const ticker = params?.ticker ? params.ticker.toUpperCase() : null;

  if (!ticker) {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-white flex items-center justify-center p-10">
        <p className="text-red-400 font-bold">Error: Invalid Ticker (ticker is undefined).</p>
        <p className="ml-2 text-sm text-slate-400">Please provide a ticker in the URL like /stocks/AAPL.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 p-8">
      <h1 className="text-3xl font-black">{ticker} Stock Details</h1>
      <p className="mt-4 text-slate-400">Basic landing page for dynamic route test.</p>
      <div className="mt-8 border border-slate-800 rounded-lg p-6 bg-[#0f172a]">
        Chart and details place holders. We will restore full content once routing works.
      </div>
    </div>
  );
}
