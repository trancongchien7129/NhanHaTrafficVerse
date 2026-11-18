import { BookMarked, Database, ShieldCheck, Workflow } from "lucide-react";

import { DATA_TIERS, type DataTierId } from "@/data/nhanha";
import { cn } from "@/lib/utils";

export const TIER_STYLE: Record<DataTierId, { icon: typeof Database; colorVar: string }> = {
  base: { icon: Database, colorVar: "--cat-road" },
  reference: { icon: BookMarked, colorVar: "--cat-school" },
  derived: { icon: Workflow, colorVar: "--cat-junction" },
  verified: { icon: ShieldCheck, colorVar: "--success" },
};

export function TierTag({ tier, className }: { tier: DataTierId; className?: string }) {
  const t = DATA_TIERS.find((x) => x.id === tier)!;
  const { icon: Icon, colorVar } = TIER_STYLE[tier];
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider", className)}
      style={{ color: `var(${colorVar})`, borderColor: `color-mix(in oklab, var(${colorVar}) 35%, transparent)` }}
    >
      <Icon className="h-3 w-3" /> {t.label}
    </span>
  );
}

/** Explains where each kind of data comes from. `compact` is for narrow sidebars. */
export function DataTiers({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <ul className="space-y-2">
        {DATA_TIERS.map((t) => (
          <li key={t.id} className="text-[0.7rem] leading-snug text-muted-foreground">
            <TierTag tier={t.id} /> <span className="ml-1">{t.source}</span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {DATA_TIERS.map((t, i) => {
        const { icon: Icon, colorVar } = TIER_STYLE[t.id];
        return (
          <div key={t.id} className="panel relative p-5">
            <div className="flex items-center justify-between">
              <span
                className="grid h-9 w-9 place-items-center rounded-md border"
                style={{ color: `var(${colorVar})`, borderColor: `color-mix(in oklab, var(${colorVar}) 35%, transparent)` }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
            </div>
            <h3 className="mt-4 text-lg font-semibold">{t.label}</h3>
            <p className="label-mono mt-1" style={{ color: `var(${colorVar})` }}>{t.source}</p>
            <p className="mt-3 text-sm text-muted-foreground">{t.description}</p>
          </div>
        );
      })}
    </div>
  );
}
