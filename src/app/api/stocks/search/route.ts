import { NextRequest, NextResponse } from 'next/server';
import { yahooFinance } from '@/lib/yahoo';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';

    if (!query || query.length < 2) {
      return NextResponse.json([]);
    }

    // Query yahoo search
    const results = await yahooFinance.search(query, {
      newsCount: 0,
      quotesCount: 7,
    });

    // Filter down to US Equities / ETFs
    const filtered = results.quotes
      .filter((q: any) => q.isYahooEquity || q.quoteType === 'EQUITY' || q.quoteType === 'ETF')
      .map((q: any) => ({
        symbol: q.symbol,
        name: q.shortname || q.longname || q.name || '',
        exchange: q.exchange,
        type: q.quoteType,
      }));

    return NextResponse.json(filtered);
  } catch (error: any) {
    console.error('Failed to query stocks:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
