"use client";

import { useState } from "react";
import { Upload } from "lucide-react";

type UploadState = "idle" | "uploading" | "error";

export function UploadForm() {
  const [state, setState] = useState<UploadState>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const files = formData.getAll("files").filter((file) => file instanceof File);

    if (files.length === 0) {
      setError("Choose at least one Spotify JSON file.");
      return;
    }

    setState("uploading");

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !payload.url) {
        throw new Error(payload.error ?? "Could not create the report.");
      }

      window.location.assign(payload.url);
    } catch (caught) {
      setState("error");
      setError(caught instanceof Error ? caught.message : "Could not create the report.");
    }
  }

  return (
    <form className="upload-panel" onSubmit={handleSubmit}>
      <label className="upload-dropzone">
        <Upload size={28} aria-hidden="true" />
        <span>Upload Spotify JSON files</span>
        <small>
          Select any valid Spotify export JSON files. File names do not matter;
          objects without music stream metadata are ignored.
        </small>
        <input
          name="files"
          type="file"
          accept="application/json,.json"
          multiple
          disabled={state === "uploading"}
        />
      </label>

      {error ? <p className="form-error">{error}</p> : null}

      <button className="primary-button" type="submit" disabled={state === "uploading"}>
        {state === "uploading" ? "Creating report..." : "Create report"}
      </button>
    </form>
  );
}
