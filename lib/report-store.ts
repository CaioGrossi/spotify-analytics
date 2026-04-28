import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { SpotifyAnalytics } from "@/lib/spotify-data";

export type StoredReport = {
  id: string;
  createdAt: string;
  expiresAt: string;
  analytics: SpotifyAnalytics;
};

const REPORT_DIR = path.join(process.cwd(), ".generated", "reports");
const REPORT_TTL_DAYS = 10;

export async function createReport(analytics: SpotifyAnalytics): Promise<StoredReport> {
  await cleanupExpiredReports();
  await mkdir(REPORT_DIR, { recursive: true });

  const now = new Date();
  const expiresAt = new Date(now);
  expiresAt.setDate(expiresAt.getDate() + REPORT_TTL_DAYS);

  const report: StoredReport = {
    id: randomUUID(),
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    analytics,
  };

  await writeFile(reportPath(report.id), JSON.stringify(report), "utf8");
  return report;
}

export async function getReport(id: string): Promise<StoredReport | null> {
  if (!isValidReportId(id)) {
    return null;
  }

  try {
    const report = JSON.parse(await readFile(reportPath(id), "utf8")) as StoredReport;

    if (new Date(report.expiresAt).getTime() <= Date.now()) {
      await deleteReport(id);
      return null;
    }

    return report;
  } catch {
    return null;
  }
}

async function cleanupExpiredReports() {
  try {
    const { readdir } = await import("node:fs/promises");
    const files = await readdir(REPORT_DIR);

    await Promise.all(
      files
        .filter((file) => file.endsWith(".json"))
        .map(async (file) => {
          const id = file.replace(/\.json$/, "");
          const report = await getReport(id);
          if (!report) {
            await deleteReport(id);
          }
        }),
    );
  } catch {
    // The reports folder may not exist yet.
  }
}

async function deleteReport(id: string) {
  await rm(reportPath(id), { force: true });
}

function reportPath(id: string) {
  return path.join(REPORT_DIR, `${id}.json`);
}

function isValidReportId(id: string) {
  return /^[a-f0-9-]{36}$/i.test(id);
}
