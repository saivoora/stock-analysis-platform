import { NextRequest, NextResponse } from 'next/server';
import { yahooFinance } from '@/lib/yahoo';

export async function GET(
  req: NextRequest,
  { params }: { params: { ticker: string } }
) {
  try {
    const symbol = params.ticker ? params.ticker.toUpperCase() : null;

    if (!symbol || symbol === 'UNDEFINED') {
      return NextResponse.json({ error: 'Ticker symbol is required' }, { status: 400 });
    }

    // Fetch modules: price, summaryProfile, financialData, defaultKeyStatistics
    const quoteSummary = await yahooFinance.quoteSummary(symbol, {
      modules: ['price', 'summaryProfile', 'financialData', 'defaultKeyStatistics']
    });

    const price = quoteSummary.price;
    const profile = quoteSummary.summaryProfile;
    const financial = quoteSummary.financialData;
    const stats = quoteSummary.defaultKeyStatistics;

    // Use typecast as any to bypass strict irregular yahoo-finance2 module definition differences
    const statsAny = stats as any;
    const financialAny = financial as any;

    return NextResponse.json({
      symbol,
      name: price?.shortName || price?.longName || symbol,
      price: price?.regularMarketPrice || 0,
      change: price?.regularMarketChange || 0,
      changePercent: price?.regularMarketChangePercent || 0,
      open: price?.regularMarketOpen || 0,
      high: price?.regularMarketDayHigh || 0,
      low: price?.regularMarketDayLow || 0,
      volume: price?.regularMarketVolume || 0,
      avgVolume: price?.averageDailyVolume3Month || 0,
      marketCap: price?.marketCap || 0,
      peRatio: statsAny?.trailingPE || statsAny?.forwardPE || null,
      dividendYield: financialAny?.dividendYield || null,
      fiftyTwoWeekHigh: statsAny?.fiftyTwoWeekHigh || null,
      fiftyTwoWeekLow: statsAny?.fiftyTwoWeekLow || null,
      longBusinessSummary: profile?.longBusinessSummary || 'No summary available.',
      sector: profile?.sector || 'Unknown',
      industry: profile?.industry || 'Unknown',
      website: profile?.website || null,
      recommendationKey: financialAny?.recommendationKey || null,
    });
  } catch (error: any) {
    console.error('Failed to fetch stock options:', error);
    return NextResponse.json({ error: 'Failed to fetch stock data: ' + error.message }, { status: 500 });
  }
}
