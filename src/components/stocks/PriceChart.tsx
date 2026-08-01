'use client';
import { useEffect, useRef } from 'react';
import { createChart, IChartApi, ISeriesApi, Time } from 'lightweight-charts';

interface ChartDataPoint {
  time: string | number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

interface PriceChartProps {
  data: ChartDataPoint[];
  type: 'line' | 'candlestick';
}

export default function PriceChart({ data, type }: PriceChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<any> | null>(null);
  const volumeRef = useRef<ISeriesApi<'Histogram'> | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Create Chart instance
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: 'transparent' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#1e293b' },
        horzLines: { color: '#1e293b' },
      },
      crosshair: {
        mode: 1, // Magnet mode
      },
      rightPriceScale: {
        borderColor: '#334155',
      },
      timeScale: {
        borderColor: '#334155',
        timeVisible: true,
        secondsVisible: false,
      },
      width: chartContainerRef.current.clientWidth,
      height: 400,
    });

    chartRef.current = chart;

    // Handle Resize
    const handleResize = () => {
      if (chartRef.current && chartContainerRef.current) {
        chartRef.current.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  // Update Series when Type or Data changes
  useEffect(() => {
    if (!chartRef.current || !data.length) return;

    // Remove existing series to refresh cleanly
    if (seriesRef.current) {
      chartRef.current.removeSeries(seriesRef.current);
      seriesRef.current = null;
    }
    if (volumeRef.current) {
      chartRef.current.removeSeries(volumeRef.current);
      volumeRef.current = null;
    }

    if (type === 'line') {
      const lineSeries = chartRef.current.addAreaSeries({
        lineColor: '#10b981',
        topColor: 'rgba(16, 185, 129, 0.4)',
        bottomColor: 'rgba(16, 185, 129, 0.05)',
        lineWidth: 2,
      });
      lineSeries.setData(
        data.map(d => ({
          time: d.time as Time,
          value: d.close,
        }))
      );
      seriesRef.current = lineSeries;
    } else {
      const candlestickSeries = chartRef.current.addCandlestickSeries({
        upColor: '#10b981',
        downColor: '#ef4444',
        borderUpColor: '#10b981',
        borderDownColor: '#ef4444',
        wickUpColor: '#10b981',
        wickDownColor: '#ef4444',
      });
      candlestickSeries.setData(
        data.map(d => ({
          time: d.time as Time,
          open: d.open,
          high: d.high,
          low: d.low,
          close: d.close,
        }))
      );
      seriesRef.current = candlestickSeries;
    }

    // Add Volume series
    const volumeSeries = chartRef.current.addHistogramSeries({
      color: '#2563eb',
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: '', // Overlay scale
    });

    volumeSeries.priceScale().applyOptions({
      scaleMargins: {
        top: 0.8, // volume sits in bottom 20%
        bottom: 0,
      },
    });

    const isUp = (d: ChartDataPoint) => d.close >= d.open;

    volumeSeries.setData(
      data.map(d => ({
        time: d.time as Time,
        value: d.volume || 0,
        color: isUp(d) ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)',
      }))
    );
    volumeRef.current = volumeSeries;

    chartRef.current.timeScale().fitContent();
  }, [data, type]);

  return <div ref={chartContainerRef} className="w-full relative h-[400px] border border-slate-800 rounded bg-[#0f172a]" />;
}
