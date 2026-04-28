# Spotify Analytics

A Next.js dashboard that turns Spotify streaming history JSON exports into a
shareable listening report. (Generated with CODEX and GPT 5.5)

Users upload one or more valid JSON files, the app parses Spotify music stream
records, and it generates a report URL with yearly and all-time rankings for:

- Artists
- Songs
- Albums

Reports currently expire after 10 days.

## Features

- Upload multiple Spotify export JSON files from the home page.
- File names do not matter; each file only needs to be valid JSON.
- Supports JSON arrays and single JSON objects.
- Ignores objects that are not Spotify music stream records.
- Counts every valid music row as one stream.
- Excludes podcasts, audiobooks, videos, and rows without music metadata.
- Shows all-time top 20 artists, songs, and albums.
- Shows yearly leaders for artist, song, and album.
- Responsive dashboard with tables and charts.

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Turbopack
- Recharts
- Lucide icons
- Plain CSS

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Scripts

```bash
npm run dev
```

Starts Next.js with Turbopack.

```bash
npm run build
```

Builds the production app with Turbopack.

```bash
npm run start
```

Starts the production server after a build.

```bash
npm run lint
```

Runs ESLint.

## How Reports Work

1. A user uploads JSON files on `/`.
2. The files are sent to `/api/reports`.
3. The server parses the JSON and keeps only aggregated analytics data.
4. The aggregated report is stored in `.generated/reports`.
5. The user is redirected to `/reports/[id]`.
6. Reports expire after 10 days and are removed when accessed or during report creation cleanup.

Raw uploaded files are not stored.

## Spotify Data Format

The parser looks for Spotify stream objects with these fields:

```ts
{
  ts: string;
  master_metadata_track_name: string;
  master_metadata_album_artist_name: string;
  master_metadata_album_album_name: string;
  spotify_track_uri?: string;
}
```

Objects missing the music metadata fields are skipped.

How to impor it [HERE](https://support.stats.fm/docs/import/spotify-import/)

## Production Notes

The current storage approach is suitable for local development or a single
server with persistent disk.

For Vercel or other serverless platforms, this app should use external storage
for production reports because:

- Vercel Function request bodies are limited to 4.5 MB.
- Local filesystem writes are not durable in serverless environments.
- Multiple instances will not share `.generated/reports`.

A production-ready hosted version should use object storage or a database, such
as Vercel Blob, S3, Cloudflare R2, Supabase Storage, or Postgres.

## Current Limitations

- No authentication or ownership model for reports.
- No rate limiting or abuse protection.
- No direct-to-storage upload flow for large files.
- Report cleanup is opportunistic, not scheduled.

## Project Structure

```text
app/
  api/reports/route.ts       Upload endpoint
  reports/[id]/page.tsx      Generated report route
  page.tsx                   Upload home page
components/
  report-dashboard.tsx       Dashboard composition
  upload-form.tsx            Upload UI
  analytics-charts.tsx       Charts
  ranking-table.tsx          Top 20 tables
  yearly-table.tsx           Yearly leaders table
lib/
  spotify-data.ts            Spotify JSON parser and aggregator
  report-store.ts            Temporary report storage
```
