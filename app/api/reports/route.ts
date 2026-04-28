import { NextResponse } from "next/server";
import { createReport } from "@/lib/report-store";
import { buildSpotifyAnalyticsFromJsonTexts } from "@/lib/spotify-data";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("files").filter((file) => file instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Upload at least one Spotify JSON file." },
        { status: 400 },
      );
    }

    const jsonTexts = await Promise.all(files.map((file) => file.text()));
    const analytics = buildSpotifyAnalyticsFromJsonTexts(jsonTexts);

    if (analytics.totalStreams === 0) {
      return NextResponse.json(
        { error: "No Spotify music streams were found in those files." },
        { status: 400 },
      );
    }

    const report = await createReport(analytics);

    return NextResponse.json({
      id: report.id,
      url: `/reports/${report.id}`,
      expiresAt: report.expiresAt,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof SyntaxError
            ? "One or more uploaded files are not valid JSON."
            : "Could not create the report.",
      },
      { status: 400 },
    );
  }
}
