import { Album, Music2, UserRound } from "lucide-react";
import { AnalyticsCharts } from "@/components/analytics-charts";
import { RankingTable } from "@/components/ranking-table";
import { StatCard } from "@/components/stat-card";
import { YearlyTable } from "@/components/yearly-table";
import type { SpotifyAnalytics } from "@/lib/spotify-data";

type ReportDashboardProps = {
  analytics: SpotifyAnalytics;
  title?: string;
  description?: string;
  expiresAt?: string;
};

export function ReportDashboard({
  analytics,
  title = "Your listening history, ranked by streams.",
  description = "Every music row in your Spotify export counts as one stream. The dashboard excludes video, podcasts, audiobooks, and records without track metadata.",
  expiresAt,
}: ReportDashboardProps) {
  return (
    <main className="page-shell">
      <div className="dashboard">
        <header className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Spotify Analytics</p>
            <h1>{title}</h1>
            <p className="hero-description">{description}</p>
            {expiresAt ? (
              <p className="expiry-note">
                This report expires on{" "}
                {new Intl.DateTimeFormat("en", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(expiresAt))}
                .
              </p>
            ) : null}
          </div>
          <div className="summary-grid">
            <div className="summary-tile">
              <span>{analytics.totalStreams.toLocaleString()}</span>
              streams
            </div>
            <div className="summary-tile">
              <span>{analytics.yearCount}</span>
              years
            </div>
            <div className="summary-tile summary-tile-wide">
              <span>{analytics.lastUpdatedYear}</span>
              latest year
            </div>
          </div>
        </header>

        <section className="stat-grid">
          <StatCard
            icon={UserRound}
            label="Most streamed artist"
            title={analytics.allTime.artist.name}
            count={analytics.allTime.artist.streams}
          />
          <StatCard
            icon={Music2}
            label="Most streamed song"
            title={analytics.allTime.track.name}
            subtitle={analytics.allTime.track.artist}
            count={analytics.allTime.track.streams}
          />
          <StatCard
            icon={Album}
            label="Most streamed album"
            title={analytics.allTime.album.name}
            subtitle={analytics.allTime.album.artist}
            count={analytics.allTime.album.streams}
          />
        </section>

        <AnalyticsCharts analytics={analytics} />

        <section className="yearly-section">
          <YearlyTable years={analytics.years} />
        </section>

        <section className="ranking-grid">
          <RankingTable title="Top artists" rows={analytics.rankings.artists} />
          <RankingTable title="Top songs" rows={analytics.rankings.tracks} />
          <RankingTable title="Top albums" rows={analytics.rankings.albums} />
        </section>
      </div>
    </main>
  );
}
