import { Building2, PenLine } from "lucide-react";

interface AuthorBoxProps {
  name: string;
  affiliation: string;
}

export function AuthorBox({ name, affiliation }: AuthorBoxProps) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <aside
      aria-label="Informasi penulis"
      className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-card"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground">
        {initials || "MJ"}
      </div>
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
          <PenLine className="h-3.5 w-3.5 text-primary" />
          <span>Penulis</span>
        </div>
        <p className="text-base font-bold text-ink">{name}</p>
        <p className="flex items-center gap-1.5 text-sm text-ink-muted">
          <Building2 className="h-3.5 w-3.5 shrink-0 text-accent" />
          <span>{affiliation}</span>
        </p>
      </div>
    </aside>
  );
}
