"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SpotifyAnalytics } from "@/lib/spotify-data";

type AnalyticsChartsProps = {
  analytics: SpotifyAnalytics;
};

export function AnalyticsCharts({ analytics }: AnalyticsChartsProps) {
  const topArtists = analytics.rankings.artists.slice(0, 8).map((artist) => ({
    name: artist.name,
    streams: artist.streams,
  }));

  const yearlyStreams = analytics.years
    .slice()
    .reverse()
    .map((year) => ({
      year: String(year.year),
      streams: year.streams,
    }));

  return (
    <section className="chart-grid">
      <ChartPanel title="Top artists all time">
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={topArtists} layout="vertical" margin={{ left: 12, right: 20 }}>
            <CartesianGrid stroke="rgba(148, 163, 184, 0.14)" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: "#cbd5e1", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={120}
              tick={{ fill: "#cbd5e1", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(16, 185, 129, 0.08)" }} />
            <Bar dataKey="streams" fill="#34d399" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel title="Streams by year">
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={yearlyStreams} margin={{ left: 0, right: 20 }}>
            <CartesianGrid stroke="rgba(148, 163, 184, 0.14)" vertical={false} />
            <XAxis
              dataKey="year"
              tick={{ fill: "#cbd5e1", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#cbd5e1", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(59, 130, 246, 0.08)" }} />
            <Bar dataKey="streams" fill="#60a5fa" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>
    </section>
  );
}

function ChartPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="chart-panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value?: number }>;
  label?: string;
}) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="chart-tooltip">
      <p className="primary-text">{label}</p>
      <p>
        {(payload[0].value ?? 0).toLocaleString()} streams
      </p>
    </div>
  );
}
