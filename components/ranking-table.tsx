import type { RankedAlbum, RankedArtist, RankedTrack } from "@/lib/spotify-data";

type RankingRow = RankedArtist | RankedTrack | RankedAlbum;

type RankingTableProps = {
  title: string;
  rows: RankingRow[];
};

export function RankingTable({ title, rows }: RankingTableProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>{title}</h2>
      </div>
      <div className="table-scroll">
        <table className="ranking-table">
          <thead>
            <tr>
              <th className="rank-column">#</th>
              <th>Name</th>
              <th className="number-column">Streams</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${row.name}-${index}`}>
                <td className="rank-cell">{index + 1}</td>
                <td>
                  <span className="primary-text">{row.name}</span>
                  {"artist" in row && row.artist ? (
                    <span className="secondary-text">
                      {row.artist}
                    </span>
                  ) : null}
                </td>
                <td className="number-cell">
                  {row.streams.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
