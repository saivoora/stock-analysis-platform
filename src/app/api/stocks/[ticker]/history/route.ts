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

    const { searchParams } = new URL(req.url);
    const range = searchParams.get('range') || '1mo'; // 1d, 5d, 1mo, 3mo, 6mo, 1y, 5y, max
    const interval = searchParams.get('interval') || '1d'; // 1m, 2m, 5m, 15m, 30m, 60m, 90m, 1h, 1d, 5d, 1wk, 1mo, 3mo

    // Calculate timestamps
    const period2 = new Date();
    let period1 = new Date();

    switch (range) {
      case '1d':
        period1.setDate(period1.getDate() - 1);
        break;
      case '1w':
        period1.setDate(period1.getDate() - 7);
        break;
      case '1m':
        period1.setMonth(period1.getMonth() - 1);
        break;
      case '3m':
        period1.setMonth(period1.getMonth() - 3);
        break;
      case '1y':
        period1.setFullYear(period1.getFullYear() - 1);
        break;
      case '5y':
        period1.setFullYear(period1.getFullYear() - 5);
        break;
      case 'max':
        period1 = new Date(0); // Epoch start
        break;
      default:
        period1.setMonth(period1.getMonth() - 1);
    }

    const queryOptions = {
        period1,
        period2,
        interval: interval as any,
      };

      const result = await yahooFinance.historical(symbol, queryOptions);

      const chartData = result
        .map((item) => {
          let time: number | string;

          if (interval.endsWith('d') || interval.endsWith('wk') || interval.endsWith('mo')) {
            // Keep as string date YYYY-MM-DD
            time = item.date.toISOString().split('T')[0];
          } else {
            // Convert to Unix Timestamp in seconds for intraday
            time = Math.floor(item.date.getTime() / 1000);
          }

          return {
            time,
            open: item.open || item.close,
            high: item.high || item.close,
            low: item.low || item.close,
            close: item.close,
            volume: item.volume,
          };
        })
        .filter((item) => item.close !== null && item.close !== undefined);

      return NextResponse.json(chartData);
    } catch (error: any) {
      console.error('Failed to fetch historical options:', error);
      return NextResponse.json({ error: 'Failed to fetch historical data: ' + error.message }, { status: 500 });
    }
}
