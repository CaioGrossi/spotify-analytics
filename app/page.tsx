import { UploadForm } from "@/components/upload-form";

export default function Home() {
  return (
    <main className="page-shell">
      <div className="home-shell">
        <header className="home-hero">
          <p className="eyebrow">Spotify Analytics</p>
          <h1>Upload your Spotify history and get a private report.</h1>
          <p className="hero-description">
            Drop in your Spotify streaming history JSON files. The server parses
            the data, creates a report URL, and keeps only the aggregated result
            for 10 days.
          </p>
        </header>

        <UploadForm />

        <section className="home-details">
          <div>
            <span>01</span>
            Select the JSON files from your Spotify export.
          </div>
          <div>
            <span>02</span>
            We count music rows and ignore podcasts, videos, and missing metadata.
          </div>
          <div>
            <span>03</span>
            Open the generated report URL before it expires in 10 days.
          </div>
        </section>
      </div>
    </main>
  );
}
