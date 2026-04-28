import type { YearSummary } from "@/lib/spotify-data";

type YearlyTableProps = {
  years: YearSummary[];
};

export function YearlyTable({ years }: YearlyTableProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Yearly leaders</h2>
      </div>
      <div className="table-scroll">
        <table className="yearly-table">
          <thead>
            <tr>
              <th>Year</th>
              <th>Artist</th>
              <th>Song</th>
              <th>Album</th>
              <th className="number-column">Total</th>
            </tr>
          </thead>
          <tbody>
            {years.map((year) => (
              <tr key={year.year}>
                <td className="year-cell" data-label="Year">
                  {year.year}
                </td>
                <td data-label="Artist">
                  <Leader name={year.artist.name} count={year.artist.streams} />
                </td>
                <td data-label="Song">
                  <Leader
                    name={year.track.name}
                    detail={year.track.artist}
                    count={year.track.streams}
                  />
                </td>
                <td data-label="Album">
                  <Leader
                    name={year.album.name}
                    detail={year.album.artist}
                    count={year.album.streams}
                  />
                </td>
                <td className="number-cell" data-label="Total">
                  {year.streams.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Leader({
  name,
  detail,
  count,
}: {
  name: string;
  detail?: string;
  count: number;
}) {
  return (
    <div>
      <p className="leader-name">{name}</p>
      {detail ? <p className="secondary-text">{detail}</p> : null}
      <p className="leader-count">
        {count.toLocaleString()} streams
      </p>
    </div>
  );
}
