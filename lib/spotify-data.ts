import "server-only";

type SpotifyStreamRow = {
  ts?: string | null;
  ms_played?: number | null;
  master_metadata_track_name?: string | null;
  master_metadata_album_artist_name?: string | null;
  master_metadata_album_album_name?: string | null;
  spotify_track_uri?: string | null;
};

export type RankedArtist = {
  name: string;
  streams: number;
};

export type RankedTrack = {
  name: string;
  artist: string;
  album: string;
  streams: number;
};

export type RankedAlbum = {
  name: string;
  artist: string;
  streams: number;
};

export type YearSummary = {
  year: number;
  artist: RankedArtist;
  track: RankedTrack;
  album: RankedAlbum;
  streams: number;
};

export type SpotifyAnalytics = {
  totalStreams: number;
  yearCount: number;
  lastUpdatedYear: number;
  allTime: {
    artist: RankedArtist;
    track: RankedTrack;
    album: RankedAlbum;
  };
  rankings: {
    artists: RankedArtist[];
    tracks: RankedTrack[];
    albums: RankedAlbum[];
  };
  years: YearSummary[];
};

type TrackAggregate = {
  name: string;
  artist: string;
  album: string;
  streams: number;
};

type AlbumAggregate = {
  name: string;
  artist: string;
  streams: number;
};

type YearBuckets = {
  streams: number;
  artists: Map<string, number>;
  tracks: Map<string, TrackAggregate>;
  albums: Map<string, AlbumAggregate>;
};

const TOP_LIMIT = 20;

export function buildSpotifyAnalyticsFromJsonTexts(jsonTexts: string[]): SpotifyAnalytics {
  const buckets = createAggregationBuckets();

  for (const text of jsonTexts) {
    const value = JSON.parse(text) as unknown;
    const rows = Array.isArray(value) ? value : [value];

    for (const row of rows) {
      if (!isSpotifyStreamRow(row)) {
        continue;
      }

      const trackName = clean(row.master_metadata_track_name);
      const artistName = clean(row.master_metadata_album_artist_name);
      const albumName = clean(row.master_metadata_album_album_name);
      const year = getYear(row.ts);

      if (!trackName || !artistName || !albumName || !year) {
        continue;
      }

      addStream(buckets, {
        year,
        trackName,
        artistName,
        albumName,
        trackUri: row.spotify_track_uri,
      });
    }
  }

  return buildAnalytics(buckets);
}

function isSpotifyStreamRow(value: unknown): value is SpotifyStreamRow {
  return value !== null && typeof value === "object";
}

function createAggregationBuckets() {
  return {
    totalStreams: 0,
    allArtists: new Map<string, number>(),
    allTracks: new Map<string, TrackAggregate>(),
    allAlbums: new Map<string, AlbumAggregate>(),
    yearly: new Map<number, YearBuckets>(),
  };
}

function addStream(
  buckets: ReturnType<typeof createAggregationBuckets>,
  stream: {
    year: number;
    trackName: string;
    artistName: string;
    albumName: string;
    trackUri: string | null | undefined;
  },
) {
  buckets.totalStreams += 1;

  increment(buckets.allArtists, stream.artistName);
  incrementTrack(
    buckets.allTracks,
    trackKey(stream.trackUri, stream.trackName, stream.artistName, stream.albumName),
    {
      name: stream.trackName,
      artist: stream.artistName,
      album: stream.albumName,
    },
  );
  incrementAlbum(buckets.allAlbums, albumKey(stream.albumName, stream.artistName), {
    name: stream.albumName,
    artist: stream.artistName,
  });

  const yearBucket = getYearBucket(buckets.yearly, stream.year);
  yearBucket.streams += 1;
  increment(yearBucket.artists, stream.artistName);
  incrementTrack(
    yearBucket.tracks,
    trackKey(stream.trackUri, stream.trackName, stream.artistName, stream.albumName),
    {
      name: stream.trackName,
      artist: stream.artistName,
      album: stream.albumName,
    },
  );
  incrementAlbum(yearBucket.albums, albumKey(stream.albumName, stream.artistName), {
    name: stream.albumName,
    artist: stream.artistName,
  });
}

function buildAnalytics(buckets: ReturnType<typeof createAggregationBuckets>): SpotifyAnalytics {
  const years = Array.from(buckets.yearly.entries())
    .map(([year, buckets]) => ({
      year,
      streams: buckets.streams,
      artist: topArtists(buckets.artists, 1)[0] ?? emptyArtist(),
      track: topTracks(buckets.tracks, 1)[0] ?? emptyTrack(),
      album: topAlbums(buckets.albums, 1)[0] ?? emptyAlbum(),
    }))
    .sort((a, b) => b.year - a.year);

  return {
    totalStreams: buckets.totalStreams,
    yearCount: years.length,
    lastUpdatedYear: years[0]?.year ?? new Date().getUTCFullYear(),
    allTime: {
      artist: topArtists(buckets.allArtists, 1)[0] ?? emptyArtist(),
      track: topTracks(buckets.allTracks, 1)[0] ?? emptyTrack(),
      album: topAlbums(buckets.allAlbums, 1)[0] ?? emptyAlbum(),
    },
    rankings: {
      artists: topArtists(buckets.allArtists, TOP_LIMIT),
      tracks: topTracks(buckets.allTracks, TOP_LIMIT),
      albums: topAlbums(buckets.allAlbums, TOP_LIMIT),
    },
    years,
  };
}

function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function getYear(value: string | null | undefined): number | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  const year = date.getUTCFullYear();
  return Number.isFinite(year) ? year : null;
}

function getYearBucket(map: Map<number, YearBuckets>, year: number): YearBuckets {
  const existing = map.get(year);
  if (existing) {
    return existing;
  }

  const created = {
    streams: 0,
    artists: new Map<string, number>(),
    tracks: new Map<string, TrackAggregate>(),
    albums: new Map<string, AlbumAggregate>(),
  };
  map.set(year, created);
  return created;
}

function increment(map: Map<string, number>, key: string) {
  map.set(key, (map.get(key) ?? 0) + 1);
}

function incrementTrack(
  map: Map<string, TrackAggregate>,
  key: string,
  track: Omit<TrackAggregate, "streams">,
) {
  const existing = map.get(key);
  if (existing) {
    existing.streams += 1;
    return;
  }

  map.set(key, { ...track, streams: 1 });
}

function incrementAlbum(
  map: Map<string, AlbumAggregate>,
  key: string,
  album: Omit<AlbumAggregate, "streams">,
) {
  const existing = map.get(key);
  if (existing) {
    existing.streams += 1;
    return;
  }

  map.set(key, { ...album, streams: 1 });
}

function trackKey(
  uri: string | null | undefined,
  track: string,
  artist: string,
  album: string,
) {
  return uri || `${track.toLowerCase()}::${artist.toLowerCase()}::${album.toLowerCase()}`;
}

function albumKey(album: string, artist: string) {
  return `${album.toLowerCase()}::${artist.toLowerCase()}`;
}

function topArtists(map: Map<string, number>, limit: number): RankedArtist[] {
  return Array.from(map.entries())
    .map(([name, streams]) => ({ name, streams }))
    .sort(rankByStreamsThenName)
    .slice(0, limit);
}

function topTracks(map: Map<string, TrackAggregate>, limit: number): RankedTrack[] {
  return Array.from(map.values()).sort(rankByStreamsThenName).slice(0, limit);
}

function topAlbums(map: Map<string, AlbumAggregate>, limit: number): RankedAlbum[] {
  return Array.from(map.values()).sort(rankByStreamsThenName).slice(0, limit);
}

function rankByStreamsThenName<T extends { name: string; streams: number }>(
  a: T,
  b: T,
) {
  return b.streams - a.streams || a.name.localeCompare(b.name);
}

function emptyArtist(): RankedArtist {
  return { name: "No data", streams: 0 };
}

function emptyTrack(): RankedTrack {
  return { name: "No data", artist: "", album: "", streams: 0 };
}

function emptyAlbum(): RankedAlbum {
  return { name: "No data", artist: "", streams: 0 };
}
