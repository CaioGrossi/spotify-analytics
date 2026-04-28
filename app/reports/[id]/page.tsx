import { notFound } from "next/navigation";
import { ReportDashboard } from "@/components/report-dashboard";
import { getReport } from "@/lib/report-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ReportPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ReportPage({ params }: ReportPageProps) {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) {
    notFound();
  }

  return (
    <ReportDashboard
      analytics={report.analytics}
      title="Your uploaded Spotify report."
      expiresAt={report.expiresAt}
    />
  );
}
