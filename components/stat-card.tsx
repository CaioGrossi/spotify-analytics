import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  icon: LucideIcon;
  label: string;
  title: string;
  subtitle?: string;
  count: number;
};

export function StatCard({
  icon: Icon,
  label,
  title,
  subtitle,
  count,
}: StatCardProps) {
  return (
    <article className="stat-card">
      <div className="stat-card-header">
        <div>
          <p className="section-label">
            {label}
          </p>
          <h2>
            {title}
          </h2>
          {subtitle ? (
            <p className="muted-text">{subtitle}</p>
          ) : null}
        </div>
        <span className="icon-badge">
          <Icon size={22} aria-hidden="true" />
        </span>
      </div>
      <p className="stream-line">
        <span>
          {count.toLocaleString()}
        </span>{" "}
        streams
      </p>
    </article>
  );
}
